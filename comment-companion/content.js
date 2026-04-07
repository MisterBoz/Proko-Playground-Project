(() => {
  "use strict";

  // ── Feature flags ──
  const ENABLE_ZEN_SUBTITLE = true; // Set to false to disable art affirmations

  // ── State ──
  const CACHE_KEY = "cc-context-cache";
  const STATE_KEY = "cc-panel-open";
  let contextCache = loadCache();
  let activeLessonUrl = null;
  let panelOpen = false;
  let panel, contextEl, launchBtn;

  // ── Cache: sessionStorage for persistence across SPA navigation ──

  function loadCache() {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      return raw ? new Map(JSON.parse(raw)) : new Map();
    } catch (e) {
      return new Map();
    }
  }

  function saveCache() {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify([...contextCache]));
    } catch (e) { /* storage full, no-op */ }
  }

  // ── Build the launch button (always visible) ──

  function createLaunchButton() {
    launchBtn = document.createElement("button");
    launchBtn.id = "cc-launch-btn";
    launchBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
      <span class="cc-tooltip">Comment Companion</span>
    `;
    launchBtn.addEventListener("click", togglePanel);
    document.body.appendChild(launchBtn);
  }

  // ── Build the panel (starts hidden unless previously open) ──

  function createPanel() {
    panel = document.createElement("div");
    panel.id = "proko-companion-panel";
    panel.classList.add("cc-hidden");

    panel.innerHTML = `
      <div id="proko-companion-header">
        <div id="proko-companion-close">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </div>
        <h2>Comment Companion</h2>
        <div class="subtitle">Lesson context for your feed</div>
        <div class="cc-post-counter" id="cc-post-counter"></div>
      </div>
      <div id="proko-companion-context">
        <div class="companion-empty">Scroll your feed to see lesson details.</div>
      </div>
    `;

    document.body.appendChild(panel);
    contextEl = panel.querySelector("#proko-companion-context");
    panel.querySelector("#proko-companion-close").addEventListener("click", togglePanel);

    // Keyboard hint — shows once, remembers dismissal
    if (!localStorage.getItem("cc-hint-seen")) {
      const hint = document.createElement("div");
      hint.id = "cc-keyboard-hint";
      hint.innerHTML = `<span class="cc-key">J</span> next post &nbsp;&nbsp; <span class="cc-key">K</span> previous post`;
      panel.appendChild(hint);
      setTimeout(() => hint.classList.add("cc-hint-visible"), 500);
      setTimeout(() => {
        hint.classList.remove("cc-hint-visible");
        setTimeout(() => hint.remove(), 300);
        localStorage.setItem("cc-hint-seen", "1");
      }, 5000);
    }

    // Set initial zen subtitle
    updateSubtitle();

    // Always start collapsed — click to open
  }

  function togglePanel() {
    panelOpen = !panelOpen;
    panel.classList.toggle("cc-hidden", !panelOpen);
    launchBtn.classList.toggle("cc-active", panelOpen);
    document.body.classList.toggle("proko-companion-active", panelOpen);

    // Persist state
    localStorage.setItem(STATE_KEY, panelOpen ? "open" : "closed");

    // Clear highlight when closing
    if (!panelOpen && activeEl) {
      activeEl.classList.remove("cc-active-post");
      activeEl = null;
      activeItemId = null;
    }

    if (panelOpen) {
      userHasScrolled = true;
      onScroll();
    }
  }

  // ── Excluded containers (not part of the feed) ──
  const EXCLUDE_SELECTOR =
    '.sidebar-content, .sidebar-container, [class*="resume"], [class*="suggested"], ' +
    '[class*="promo"], [class*="gift-card"], [class*="about-instructor"], ' +
    '[prokoStickySidebar], [prokoStickySidebarInner], ' +
    '.proko-lessons-player-list, .video-player-list, ' +
    'footer, [class*="footer"], #proko-companion-panel';

  // ── Feed container selectors ──
  const FEED_CONTAINER_SELECTOR =
    '.proko-comments-list-item, [class*="feed-item"], [class*="activity-item"], ' +
    '[class*="notification-item"], [class*="topic-item"], ' +
    '.proko-virtual-item, [class*="card-item"]';

  // ── Find all feed items in the viewport ──

  function findFeedItems() {
    const containers = document.querySelectorAll(FEED_CONTAINER_SELECTOR);
    const results = [];
    const seen = new Set();

    for (const container of containers) {
      if (container.closest(EXCLUDE_SELECTOR)) continue;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;

      // Dedupe by element
      if (seen.has(container)) continue;
      // Skip if a parent is already in the list (nested containers)
      let isDuplicate = false;
      for (const s of seen) {
        if (s.contains(container) || container.contains(s)) { isDuplicate = true; break; }
      }
      if (isDuplicate) continue;
      seen.add(container);

      // Check if this feed item has a lesson link
      const lessonLink = findLessonLinkIn(container);

      // Extract who posted this (for unique ID per post)
      const userLink = container.querySelector('.proko-comments-item-name-link, a[href*="/@"]');
      const poster = userLink ? userLink.textContent.trim() : "";

      if (lessonLink) {
        // Extract the student's actual post content
        const postContent = extractPostContent(container);

        results.push({
          el: container,
          type: "lesson",
          slug: lessonLink.slug,
          url: lessonLink.url,
          title: lessonLink.title,
          poster,
          postContent,
          uid: lessonLink.slug + "|" + poster + "|" + results.length,
        });
      } else {
        results.push({
          el: container,
          type: "general",
          uid: "general-" + results.length,
          summary: extractFeedSummary(container),
        });
      }
    }

    results.sort((a, b) => {
      const ra = a.el.getBoundingClientRect();
      const rb = b.el.getBoundingClientRect();
      return ra.top - rb.top;
    });

    return results;
  }

  function findLessonLinkIn(container) {
    const links = container.querySelectorAll("a[href]");
    for (const link of links) {
      if (isLessonUrl(link.href)) {
        return {
          slug: extractSlug(link.href),
          url: link.href,
          title: link.textContent.trim(),
        };
      }
    }
    return null;
  }

  function extractFeedSummary(container) {
    // Pull out the key info: who did what
    const userLink = container.querySelector(
      '.proko-comments-item-name-link, a[href*="/@"]'
    );
    const user = userLink ? userLink.textContent.trim() : null;

    // Get the main text, excluding deeply nested children
    const textEl = container.querySelector(
      '.proko-comments-item-text, [class*="comment-text"], p'
    );
    const text = textEl ? textEl.textContent.trim().slice(0, 300) : null;

    // Get the full container text as fallback (trimmed)
    const fullText = container.textContent.trim().slice(0, 400);

    // Look for images
    const img = container.querySelector('img:not([class*="avatar"])');
    const imgSrc = img ? img.src : null;

    // Look for any timestamp
    const timeEl = container.querySelector(
      '.proko-topic-item-create-date, [class*="date"], [class*="time"], time'
    );
    const time = timeEl ? timeEl.textContent.trim() : null;

    return { user, text, fullText, imgSrc, time };
  }

  // Extract the student's post text from a feed container
  function extractPostContent(container) {
    const textEl = container.querySelector(
      '.proko-comments-item-text, [class*="comment-text"], [class*="topic-text"]'
    );
    return textEl ? textEl.textContent.trim().slice(0, 600) : "";
  }

  function isLessonUrl(href) {
    if (!href) return false;
    return /proko\.com\/(lesson|course-lesson)\/[a-z0-9-]+/i.test(href);
  }

  function extractSlug(href) {
    const m = href.match(/\/(lesson|course-lesson)\/([a-z0-9-]+)/i);
    return m ? m[2] : null;
  }

  // ── Scroll tracking ──
  let userHasScrolled = false;
  let activeItemId = null;
  let activeEl = null;

  function onScroll() {
    if (!userHasScrolled || !panelOpen) return;

    const items = findFeedItems();
    if (items.length === 0) return;

    const viewMid = window.innerHeight / 2;
    let closest = items[0];
    let closestDist = Infinity;

    for (const entry of items) {
      const rect = entry.el.getBoundingClientRect();
      const elMid = rect.top + rect.height / 2;
      const dist = Math.abs(elMid - viewMid);
      if (dist < closestDist) {
        closestDist = dist;
        closest = entry;
      }
    }

    // Find current index for counter
    const currentIdx = items.indexOf(closest);

    // Update post counter
    const counter = document.getElementById("cc-post-counter");
    if (counter) {
      counter.textContent = `${currentIdx + 1} / ${items.length}`;
    }

    if (closest.uid !== activeItemId) {
      activeItemId = closest.uid;

      // Highlight the active post
      if (activeEl) activeEl.classList.remove("cc-active-post");
      activeEl =
        closest.el.closest(".feeds-list-card") ||
        closest.el.querySelector(".comment-list-card") ||
        closest.el.closest(".comment-list-card") ||
        closest.el.closest("proko-product-lesson-feed-item") ||
        closest.el.closest("proko-comment-feed-item") ||
        closest.el;
      activeEl.classList.add("cc-active-post");

      // Smooth content transition
      contextEl.classList.add("cc-fade-out");
      setTimeout(() => {
        if (closest.type === "lesson") {
          loadContext(closest.slug, closest.url, closest.title, closest.poster, closest.postContent);
        } else {
          renderGeneralItem(closest.summary);
        }
        contextEl.classList.remove("cc-fade-out");
      }, 150);
    }
  }

  // ── Keyboard navigation ──

  function setupKeyboard() {
    document.addEventListener("keydown", (e) => {
      if (!panelOpen) return;
      // Don't capture if user is typing in an input
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable) return;

      if (e.key === "j" || e.key === "J") {
        e.preventDefault();
        navigateFeed(1);
      } else if (e.key === "k" || e.key === "K") {
        e.preventDefault();
        navigateFeed(-1);
      }
    });
  }

  function navigateFeed(direction) {
    const items = findFeedItems();
    if (items.length === 0) return;

    // Find current index
    let currentIdx = -1;
    if (activeEl) {
      currentIdx = items.findIndex((item) => item.el === activeEl);
    }

    // Move to next/prev
    let nextIdx = currentIdx + direction;
    if (nextIdx < 0) nextIdx = 0;
    if (nextIdx >= items.length) nextIdx = items.length - 1;

    const next = items[nextIdx];
    next.el.scrollIntoView({ block: "center", behavior: "smooth" });

    // Force update after scroll
    userHasScrolled = true;
    setTimeout(onScroll, 100);
  }

  // ── Load lesson context via Proko API ──

  async function loadContext(slug, url, fallbackTitle, poster, postContent) {
    if (contextCache.has(slug)) {
      renderContext(contextCache.get(slug), poster, postContent);
      return;
    }

    showSkeleton();

    try {
      const ctx = await fetchLessonData(slug, url, fallbackTitle);
      contextCache.set(slug, ctx);
      saveCache();
      renderContext(ctx, poster, postContent);
    } catch (err) {
      console.error("[Comment Companion]", err);
      renderError(slug, url, fallbackTitle);
    }
  }

  async function fetchLessonData(slug, url, fallbackTitle) {
    const lessonResp = await fetch(`/api/lessons/${slug}`, { credentials: "include" });
    if (!lessonResp.ok) throw new Error(`Lesson API ${lessonResp.status}`);
    const lesson = (await lessonResp.json()).data;

    const ctx = {
      title: lesson.title || fallbackTitle,
      url,
      slug,
      youtubeId: null,
      vimeoId: null,
      assignment: null,
      lessonNotes: null,
    };

    // Assignment (preserve HTML)
    const assignHtml = lesson.premium_assignments_description || lesson.assignments_description;
    if (assignHtml) ctx.assignment = sanitizeHtml(assignHtml);

    // Lesson notes (preserve HTML)
    const notesHtml = lesson.premium_description || lesson.description;
    if (notesHtml) ctx.lessonNotes = sanitizeHtml(notesHtml);

    // Video: try premium (Vimeo) then free (YouTube)
    const videoIds = [lesson.premium_video_id, lesson.free_video_id].filter(Boolean);
    for (const videoUuid of videoIds) {
      try {
        const videoResp = await fetch(`/api/videos/${videoUuid}`, { credentials: "include" });
        if (!videoResp.ok) continue;
        const video = (await videoResp.json()).data;
        if (video && video.video_id) {
          if (video.video_type === "vimeo") {
            ctx.vimeoId = video.video_id;
            break;
          } else if (video.video_type === "youtube") {
            ctx.youtubeId = video.video_id;
          }
        }
      } catch (e) {
        console.warn("[Comment Companion] Video API failed for", videoUuid);
      }
    }

    return ctx;
  }

  // ── Sanitize HTML for safe rendering ──

  function sanitizeHtml(html) {
    if (!html) return null;

    const tmp = document.createElement("div");
    tmp.innerHTML = html;

    // Remove dangerous elements
    tmp.querySelectorAll("script, style, iframe, object, embed, form, input, textarea, button").forEach((el) => el.remove());

    // Remove event handlers
    tmp.querySelectorAll("*").forEach((el) => {
      for (const attr of [...el.attributes]) {
        if (attr.name.startsWith("on")) el.removeAttribute(attr.name);
      }
    });

    // Fix links
    tmp.querySelectorAll("a").forEach((a) => {
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
      const href = a.getAttribute("href");
      if (href && href.startsWith("/")) {
        a.setAttribute("href", "https://www.proko.com" + href);
      }
    });

    // Images: responsive + lazy load
    tmp.querySelectorAll("img").forEach((img) => {
      img.setAttribute("loading", "lazy");
      img.removeAttribute("width");
      img.removeAttribute("data-width");
    });

    return tmp.innerHTML.trim() || null;
  }

  // ── Render non-lesson feed item (announcements, livestreams, etc.) ──

  function renderGeneralItem(summary) {
    let html = `<div class="context-card cc-general">`;
    html += `<div class="card-label">Feed</div>`;

    if (summary.user) {
      html += `<div class="card-title">${escH(summary.user)}</div>`;
    }

    if (summary.text) {
      html += `<div class="section-body cc-rich" style="margin-top:8px;"><p>${escH(summary.text)}</p></div>`;
    } else if (summary.fullText) {
      html += `<div class="section-body cc-rich" style="margin-top:8px;"><p>${escH(summary.fullText)}</p></div>`;
    }

    if (summary.imgSrc) {
      html += `<img src="${esc(summary.imgSrc)}" style="max-width:100%;border-radius:8px;margin-top:8px;" loading="lazy">`;
    }

    if (summary.time) {
      html += `<div style="margin-top:8px;font-size:11px;color:var(--pc-text-muted);font-family:'Rubik',sans-serif;">${escH(summary.time)}</div>`;
    }

    html += `</div>`;
    contextEl.innerHTML = html;
    updateSubtitle();
  }

  // ── Loading skeleton ──

  function showSkeleton() {
    contextEl.innerHTML = `
      <div class="context-card">
        <div class="cc-skeleton cc-skel-label"></div>
        <div class="cc-skeleton cc-skel-title"></div>
        <div class="cc-skeleton cc-skel-divider"></div>
        <div class="cc-skeleton cc-skel-heading"></div>
        <div class="cc-skeleton cc-skel-text"></div>
        <div class="cc-skeleton cc-skel-text cc-skel-short"></div>
        <div class="cc-skeleton cc-skel-divider"></div>
        <div class="cc-skeleton cc-skel-heading"></div>
        <div class="cc-skeleton cc-skel-video"></div>
        <div class="cc-skeleton cc-skel-divider"></div>
        <div class="cc-skeleton cc-skel-heading"></div>
        <div class="cc-skeleton cc-skel-text"></div>
        <div class="cc-skeleton cc-skel-text"></div>
        <div class="cc-skeleton cc-skel-text cc-skel-short"></div>
      </div>`;
  }

  // ── Error state with retry ──

  function renderError(slug, url, fallbackTitle) {
    contextEl.innerHTML = `
      <div class="context-card">
        <div class="card-label">Lesson</div>
        <div class="card-title">${escH(fallbackTitle || "Could not load")}</div>
        <div class="context-section">
          <div class="section-body cc-error-state">
            <p>Failed to load lesson context.</p>
            <button class="cc-retry-btn" id="cc-retry">Retry</button>
            <a href="${esc(url)}" target="_blank" class="cc-open-link">Open lesson page</a>
          </div>
        </div>
      </div>`;

    document.getElementById("cc-retry")?.addEventListener("click", () => {
      contextCache.delete(slug);
      loadContext(slug, url, fallbackTitle);
    });
  }

  // ── Render context card ──

  function renderContext(ctx, poster, postContent) {
    let html = `<div class="context-card">`;

    // Title + poster
    html += `<div class="card-label">Lesson</div>`;
    if (poster) {
      html += `<div class="cc-poster">Reviewing: <strong>${escH(poster)}</strong></div>`;
    }
    html += `<div class="card-title">`;
    if (ctx.url) {
      html += `<a href="${esc(ctx.url)}" target="_blank">${escH(ctx.title)}</a>`;
    } else {
      html += escH(ctx.title);
    }
    html += `</div>`;

    // 0. "They need help with" — shows inline if the post has a detectable concern
    if (postContent && postContent.length > 10) {
      const concerns = extractConcerns(postContent);
      if (concerns.length > 0) {
        html += `<div class="cc-help-with">`;
        html += `<div class="cc-ref-label">They need help with</div>`;
        html += `<div class="cc-ref-tags">`;
        for (const c of concerns) {
          html += `<span class="cc-ref-tag">${escH(c)}</span>`;
        }
        html += `</div></div>`;
      }
    }

    // 0b. Demo/critique flag — only if they indicate they haven't watched
    if (postContent && /\b(haven'?t watched|didn'?t watch|still need to watch|will watch|going to watch|need to see|haven'?t seen|didn'?t see|before watching|without watching|skip(?:ped)? the|yet to watch|plan to watch|gonna watch|gotta watch)\b/i.test(postContent) && /\b(demo|critique|video|lesson)\b/i.test(postContent)) {
      html += `<div class="cc-demo-hint">They haven't watched the demo/critique yet</div>`;
    }

    // 1. Assignment — always full
    if (ctx.assignment) {
      html += `
        <div class="context-section">
          <div class="section-heading">Assignment</div>
          <div class="section-body cc-rich">${ctx.assignment}</div>
        </div>`;
    }

    // 2. Video — playable embed
    if (ctx.vimeoId) {
      html += `
        <div class="context-video">
          <div class="section-heading">Video</div>
          <div class="video-wrapper">
            <iframe
              src="https://player.vimeo.com/video/${esc(ctx.vimeoId)}?byline=0&portrait=0&title=0"
              frameborder="0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowfullscreen
              loading="lazy">
            </iframe>
          </div>
        </div>`;
    } else if (ctx.youtubeId) {
      html += `
        <div class="context-video">
          <div class="section-heading">Video</div>
          <div class="video-wrapper">
            <iframe
              src="https://www.youtube.com/embed/${esc(ctx.youtubeId)}?rel=0&modestbranding=1"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              loading="lazy">
            </iframe>
          </div>
        </div>`;
    }

    // 3. Lesson Notes — collapsible
    if (ctx.lessonNotes) {
      const id = "cc-notes-" + Math.random().toString(36).slice(2, 8);
      html += `
        <div class="context-section">
          <div class="section-heading">Lesson Notes</div>
          <div class="section-body cc-rich">
            <div class="cc-collapsible">
              <div class="cc-collapsed" id="${id}">${ctx.lessonNotes}</div>
              <button class="cc-expand-btn" onclick="
                var el = document.getElementById('${id}');
                var isOpen = el.classList.toggle('cc-expanded');
                this.textContent = isOpen ? 'Show less' : 'Show more';
              ">Show more</button>
            </div>
          </div>
        </div>`;
    }

    // Nothing found
    if (!ctx.vimeoId && !ctx.youtubeId && !ctx.assignment && !ctx.lessonNotes) {
      html += `
        <div class="context-section">
          <div class="section-body" style="color: var(--pc-text-muted);">
            No details available. <a href="${esc(ctx.url)}" target="_blank">Open lesson page</a>
          </div>
        </div>`;
    }

    html += `</div>`;
    contextEl.innerHTML = html;
    updateSubtitle();
  }

  // ── Build feedback reference by cross-referencing student post with lesson content ──

  // ── Extract core concerns from a student's post ──
  // Returns array of short strings: ["rushing", "proportions", "shadows — flat"]

  function extractConcerns(postText) {
    const concerns = [];
    const clauses = postText.split(/[.!?\n]+/)
      .flatMap((s) => s.split(/,\s+(?=I |i |my |the |but )/))
      .map((s) => s.trim())
      .filter((s) => s.length > 5);

    // Broad concern detection — catches natural language about struggles
    const concernWords = /\b(rushed|rush|struggle[ds]?|difficult|trouble|hard|tough|challeng|confus|lost|stuck|unsure|uncertain|wrong|flat|stiff|muddy|messy|rough|awkward|weak|sloppy|overthink|overwork|forgot|missed|fail|mess|improve|better|learn|master|practice|work on|figure out|understand|wish|hope|need to|want to|trying to|should have|could have|next time|not sure|can't|couldn't|won't|bogged|distract|control|correct|tricky|annoying|frustrat|overwhelm|intimidat|daunting|boring|tedious|slow|lazy|scare|nervous|afraid|worried|iffy|ugh|argh|yikes|oops|ouch|oof)\b/i;

    // Also detect emotional/evaluative phrasing
    const feelWords = /\b(feel like|felt like|feels like|think I|thought I|know I|knew I|realize[ds]?|notic|aware|sens[ei]|see that|saw that|could.?ve|should.?ve|would.?ve|gotta|gott?a|hafta)\b/i;

    for (const clause of clauses) {
      // Questions stay as-is
      if (postText.includes(clause.trim() + "?")) {
        concerns.push({ text: clause.trim() + "?", weight: 3 });
        continue;
      }

      // Must have concern language OR feel/evaluative language
      if (!concernWords.test(clause) && !feelWords.test(clause)) continue;

      // Extract the SUBJECT — strip preamble, keep the core concern
      const extractions = [
        // "struggled/difficulty/trouble with X"
        /(?:struggle[ds]?|difficult[y]?|trouble|hard time|problem|bogged down)\s+(?:a\s+)?(?:bit\s+)?(?:with|by|on)\s+(.*)/i,
        // "can't/couldn't/don't know X"
        /(?:can'?t|couldn'?t|don'?t know (?:how to|about)|unable to)\s+(.*)/i,
        // "want to/need to/trying to improve/master/learn/get better at X"
        /(?:want to|trying to|need to|hoping to|got to|gotta)\s+(?:improve|master|learn|practice|work on|get better at|understand|figure out|nail|get the hang of|control)\s+(.*)/i,
        // "need to get better at X" / "need to get X right"
        /(?:need to|want to|got to)\s+get (?:better|good) at\s+(.*)/i,
        // "not happy/satisfied/sure with/about X"
        /(?:not (?:happy|satisfied|sure|great|good|confident|thrilled)|unsure|uncertain)\s+(?:with|about)\s+(.*)/i,
        // "any tips/advice/feedback on X"
        /(?:any |some )?(?:tips|advice|feedback|suggestions?|thoughts|critique|help)\s+(?:on|for|about|with)\s+(.*)/i,
        // "my X looks/feels wrong/off/flat"
        /(?:my |the )([\w\s]+?)(?:look|feel|seem|came out|turned out)s?\s+(wrong|off|flat|stiff|muddy|messy|rough|weird|bad|awkward|strange)/i,
        // "distract/distracting me from X"
        /(?:distract(?:s|ed|ing)?)\s+(?:me\s+)?(?:from)\s+(.*)/i,
        // "it's challenging/hard/tough/tricky to X"
        /(?:it'?s|that'?s|was)\s+(?:challenging|hard|tough|tricky|difficult)\s+(?:to\s+)?(.*)/i,
        // "challenging to get the correct X"
        /(?:challenging|hard|tough|tricky|difficult)\s+(?:to\s+)?(?:get|find|nail|achieve|do|control)\s+(?:the\s+)?(?:correct|right|proper|good)?\s*(.*)/i,
        // "feel like I need/should/could X"
        /feel (?:like )?(?:I |i )?(?:need to|should|could|have to)\s+(.*)/i,
        // "I realize/noticed I X" — self-awareness
        /(?:realize[ds]?|notic(?:e[ds]?|ing)|aware|see that|saw that)\s+(?:I |i |my |that )?(.*)/i,
      ];

      let extracted = false;
      for (const pat of extractions) {
        const m = clause.match(pat);
        if (m && m[1] && m[1].trim().length > 2) {
          let subject = m[1].trim().replace(/^(the|a|an|some|my|that I |that i )\s*/i, "");
          if (m[2]) subject += " — " + m[2];
          subject = subject.replace(/\s+(and|but|so|because|which|that)\s*$/i, "").trim();
          if (subject.length > 2 && subject.length < 60) {
            concerns.push({ text: subject, weight: 5 });
            extracted = true;
            break;
          }
        }
      }

      // "feel like I [verb]" → gerund
      if (!extracted) {
        const feelMatch = clause.match(/feel (?:like )?(?:I |i )?(rushed|overworked|lost|confused|stuck|lazy|sloppy|slow|fast|unsure|overwhelmed|intimidated|frustrated|scared|nervous|behind)/i);
        if (feelMatch) {
          const verb = feelMatch[1].toLowerCase();
          const gerund = verb.endsWith("ed") ? verb.replace(/ed$/, "ing").replace(/shh/, "sh") : verb;
          concerns.push({ text: gerund, weight: 5 });
          extracted = true;
        }
      }

      // "kept distracting me" / "kept getting bogged down"
      if (!extracted) {
        const keptMatch = clause.match(/(?:kept|keep|keeps)\s+(distract|bogg|confus|overthink|overwork|rush|mess|frustrat|slow)\w*/i);
        if (keptMatch) {
          concerns.push({ text: keptMatch[1].toLowerCase() + "ing", weight: 4 });
          extracted = true;
        }
      }

      // Broader fallback: if we detected concern language but couldn't extract a subject,
      // take the clause, strip "I/my/it's" prefix, trim to something reasonable
      if (!extracted) {
        let short = clause.trim()
          .replace(/^(I |i |my |it'?s |that'?s |was |still |really |honestly |definitely |but |and |also )+/gi, "")
          .replace(/\s+(and|but|so|because|which|that)\s*$/i, "")
          .trim();
        if (short.length > 3 && short.length < 50) {
          concerns.push({ text: short, weight: 2 });
        }
      }
    }

    // Dedupe, return strings only
    const seen = new Set();
    const result = [];
    for (const c of concerns.sort((a, b) => b.weight - a.weight)) {
      const key = c.text.toLowerCase().slice(0, 20);
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(c.text);
      if (result.length >= 3) break;
    }
    return result;
  }

  // ── Scroll listener ──

  function setupScrollSync() {
    let ticking = false;
    window.addEventListener("scroll", () => {
      userHasScrolled = true;
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        onScroll();
      });
    });
  }

  // ── Watch for Angular dynamic content ──

  function observeDom() {
    let timer;
    const observer = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(onScroll, 400);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ── Intercept fetch to re-scan when API data loads ──

  function interceptFetch() {
    const orig = window.fetch;
    window.fetch = async function (...args) {
      const resp = await orig.apply(this, args);
      try {
        const url = typeof args[0] === "string" ? args[0] : args[0]?.url || "";
        if (/\/api\/(comments|activity|notifications|lessons|feed|community)/.test(url)) {
          setTimeout(onScroll, 400);
        }
      } catch (e) { /* ignore */ }
      return resp;
    };
  }

  // ── Zen Affirmations System ──
  // Stuart Smalley meets Bob Ross meets Mr. Miyagi

  const ZEN_DEFAULTS = [
    "You're good enough, you're smart enough, and doggone it, your lines have confidence.",
    "There are no mistakes, only happy little critiques.",
    "Every comment you leave plants a seed in someone's artistic journey.",
    "The darkest lights should be lighter than the lightest darks.",
    "To truly see, you must squint.",
    "Wax on the highlights, wax off the cast shadows.",
    "Your feedback today is someone's breakthrough tomorrow.",
    "First, learn the rules. Then, break the pencil. Wait — don't break the pencil.",
    "The secret to good critique is the same as good shading: sensitivity to subtle shifts.",
    "A drawing is never finished, only abandoned. But your comments? Chef's kiss.",
    "Gesture before structure. Empathy before critique.",
    "You don't draw what you see. You draw what you understand. Comment accordingly.",
    "The student who asks 'why' learns more than the one who asks 'how.'",
    "Every master was once a disaster. Your encouragement matters.",
    "Squint at the big picture. Save the details for the critique.",
    "Trust the process. And the process trusts your feedback.",
    "Value is relative. So is progress. Celebrate both.",
    "If you can see the form, you can teach the form.",
    "The best critique is specific, kind, and actionable — just like the best art.",
    "Your eye is more trained than you think. Trust it.",
    "Remember: even Michelangelo had someone telling him the nose was off.",
    "The pencil is mightier than the… also pencil. Use it wisely.",
    "Draw the shapes you see, not the symbols you know.",
    "Slow is smooth, smooth is fast. Especially with cross-hatching.",
    "Be the Bob Ross of the comment section.",
    "Art is not what you see, but what you make others see.",
    "A kind word about someone's effort goes further than a perfect redline.",
    "Your comments are little masterclasses. Treat them that way.",
    "The page is not blank. It's full of potential. So is this student.",
    "Comparison is the thief of joy — unless you're comparing values. Then squint harder.",
    "Draw with your shoulder, critique with your heart.",
    "The eraser is not a sign of failure. It's a sign of seeing.",
  ];

  // Track shown quotes to avoid repeats
  let shownQuotes = new Set();
  let lastSubtitle = "";

  // ── Extract key concepts from lesson content ──
  // Pulls specific nouns, techniques, and instructions from the actual lesson text

  // ── Build critique helper from lesson content + student's actual post ──

  // ── Zen subtitle (affirmations only) ──

  function getZenSubtitle() {
    if (!ENABLE_ZEN_SUBTITLE) return "Lesson context for your feed";

    let fresh = ZEN_DEFAULTS.filter((q) => !shownQuotes.has(q) && q !== lastSubtitle);
    if (fresh.length === 0) {
      shownQuotes.clear();
      fresh = ZEN_DEFAULTS.filter((q) => q !== lastSubtitle);
      if (fresh.length === 0) fresh = [...ZEN_DEFAULTS];
    }

    const pick = fresh[Math.floor(Math.random() * fresh.length)];
    shownQuotes.add(pick);
    lastSubtitle = pick;
    return pick;
  }

  function updateSubtitle() {
    if (!ENABLE_ZEN_SUBTITLE) return;
    const el = panel.querySelector("#proko-companion-header .subtitle");
    if (!el) return;

    el.style.opacity = "0";
    setTimeout(() => {
      el.textContent = getZenSubtitle();
      el.style.opacity = "1";
    }, 150);
  }

  // ── Helpers ──

  function escH(s) {
    return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function esc(s) {
    return (s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // ── Init ──

  function init() {
    createLaunchButton();
    createPanel();
    interceptFetch();
    setupScrollSync();
    setupKeyboard();
    observeDom();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
