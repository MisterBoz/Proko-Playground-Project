/* ============================================
   Art Prompt Generator — App Logic
   ============================================ */

// ============================================
// Prompt Data — 204+ unique prompts
// ============================================

const PROMPT_DATA = {
  builtin: {
    figure_drawing: [
      { text: "Draw a figure from imagination in a dynamic contrapposto pose, twisting at the waist with one arm reaching overhead.", difficulty: "intermediate" },
      { text: "Sketch a seated figure viewed from a three-quarter back angle. Focus on the rhythm of the spine and the weight distribution through the pelvis.", difficulty: "intermediate" },
      { text: "Draw a standing figure holding a heavy object. Show how the weight shifts the center of gravity and compresses one side of the torso.", difficulty: "advanced" },
      { text: "Gesture draw a figure mid-stride. Capture the tilt of the shoulders opposing the tilt of the hips.", difficulty: "beginner" },
      { text: "Draw a reclining figure on an angled surface. Pay attention to how gravity affects the soft tissue differently than when standing.", difficulty: "advanced" },
      { text: "Sketch a figure crouching down to pick something up. Emphasize the compression of the torso and the stretch of the back.", difficulty: "intermediate" },
      { text: "Draw two figures interacting — one pushing the other. Show the opposing forces through their body language and weight distribution.", difficulty: "advanced" },
      { text: "Create a figure drawing using only simple geometric forms: cylinders for limbs, a box for the ribcage, a sphere for the head.", difficulty: "beginner" },
      { text: "Draw a figure from a bird's-eye view looking straight down. Pay attention to foreshortening of the entire body.", difficulty: "advanced" },
      { text: "Sketch a figure leaning against a wall with crossed arms. Capture how the wall supports the weight and shifts the pose.", difficulty: "beginner" },
      { text: "Draw a figure in a wide athletic stance — like a basketball player on defense. Show the lowered center of gravity.", difficulty: "intermediate" },
      { text: "Create a figure study where the model is wrapped in fabric. Draw the figure beneath by reading the cloth's folds.", difficulty: "advanced" }
    ],
    anatomy: [
      { text: "Study the deltoid muscle group. Draw the arm in three positions that show the anterior, lateral, and posterior heads.", difficulty: "intermediate" },
      { text: "Draw a hand in five different grips: power grip, precision grip, hook grip, pinch grip, and open palm.", difficulty: "intermediate" },
      { text: "Sketch the ribcage from front, side, and back views. Show how it connects to the spine and how the floating ribs differ.", difficulty: "beginner" },
      { text: "Draw the muscles of the forearm in supination and pronation. Focus on the brachioradialis and the pronator teres.", difficulty: "advanced" },
      { text: "Study the knee joint. Draw it in full extension, slight bend, and deep flexion, showing how the patella tracks.", difficulty: "intermediate" },
      { text: "Draw the foot from five angles: top, bottom, medial, lateral, and three-quarter. Note the arch structure.", difficulty: "intermediate" },
      { text: "Sketch the major muscles of the back: trapezius, latissimus dorsi, and the erector spinae group. Show them in a twisting pose.", difficulty: "advanced" },
      { text: "Draw the skull from three angles. Map out the major bony landmarks: brow ridge, zygomatic arch, mastoid process, mental protuberance.", difficulty: "beginner" },
      { text: "Study the muscles that create facial expressions. Draw the same face showing: surprise, anger, sadness, and joy.", difficulty: "advanced" },
      { text: "Draw the pelvis from front and side views. Show how it tilts in a standing pose versus a seated pose.", difficulty: "intermediate" },
      { text: "Sketch the neck muscles: sternocleidomastoid, trapezius insertion, and the platysma. Show the head turned to one side.", difficulty: "intermediate" },
      { text: "Draw the shoulder girdle — clavicle, scapula, and humerus — from above. Show how the scapula glides during arm raising.", difficulty: "advanced" }
    ],
    portraits: [
      { text: "Draw a self-portrait using only three values: a light, a mid-tone, and a dark. No outlines allowed.", difficulty: "intermediate" },
      { text: "Sketch a portrait focusing entirely on the planes of the face. Use straight lines to construct the forehead, cheeks, nose bridge, and chin.", difficulty: "beginner" },
      { text: "Draw a portrait lit from directly below. Study how unusual lighting changes the perceived mood and reveals under-plane anatomy.", difficulty: "advanced" },
      { text: "Draw an elderly face from imagination, emphasizing the structural landmarks: brow ridge, cheekbones, jawline, and how skin drapes over them.", difficulty: "advanced" },
      { text: "Sketch a three-quarter view portrait. Focus on getting the center line of the face to curve correctly around the head's form.", difficulty: "beginner" },
      { text: "Draw a portrait where the subject is looking directly at the viewer. Capture the subtle asymmetry of a real face.", difficulty: "intermediate" },
      { text: "Create a portrait study focusing only on the eyes and brow area. Draw five variations showing different emotions.", difficulty: "intermediate" },
      { text: "Draw a profile portrait. Pay special attention to the angle of the forehead, the projection of the nose, and the recession of the chin.", difficulty: "beginner" },
      { text: "Sketch a portrait with the head tilted at a 45-degree angle. Maintain correct proportions despite the tilt.", difficulty: "intermediate" },
      { text: "Draw a portrait from imagination of a face with strong cheekbones and deep-set eyes. Use value to carve out the forms.", difficulty: "advanced" },
      { text: "Create a portrait using a limited palette of only two colors plus white. Focus on temperature shifts between light and shadow.", difficulty: "advanced" },
      { text: "Draw a child's portrait from reference. Note the proportional differences: larger forehead, lower-set features, softer forms.", difficulty: "intermediate" }
    ],
    still_life: [
      { text: "Arrange three objects of different materials — glass, metal, and fabric — and draw them focusing on how each reflects light differently.", difficulty: "intermediate" },
      { text: "Draw a single piece of crumpled paper. Focus on the complexity of the folds, the subtle value shifts, and the cast shadows.", difficulty: "beginner" },
      { text: "Set up a still life with overlapping transparent objects. Draw the distortion you see through the glass.", difficulty: "advanced" },
      { text: "Draw your breakfast. Focus on texture: the sheen of a wet surface, the matte of bread, the translucency of a slice of fruit.", difficulty: "beginner" },
      { text: "Arrange objects to create a strong triangular composition. Draw with attention to the negative shapes between objects.", difficulty: "intermediate" },
      { text: "Draw a still life using only household tools: a wrench, scissors, and tape roll. Focus on the precision of mechanical forms.", difficulty: "beginner" },
      { text: "Set up a still life with a single strong light source and draw only the shadows — cast shadows and form shadows. No outlines.", difficulty: "intermediate" },
      { text: "Draw a potted plant. Focus on the organic rhythm of the leaves and how they overlap and create depth.", difficulty: "beginner" },
      { text: "Arrange fabric with intentional folds: a drape, a crush, and a spiral. Draw all three fold types in one composition.", difficulty: "advanced" },
      { text: "Draw a reflective object — a spoon, a chrome kettle, or a glass ornament. Map the distorted reflections of the surroundings.", difficulty: "advanced" },
      { text: "Create a still life with objects at varying distances. Use atmospheric perspective to show depth even in a small scene.", difficulty: "intermediate" },
      { text: "Draw a stack of old books with worn covers. Capture the subtle variations in edge wear, page yellowing, and spine creases.", difficulty: "intermediate" }
    ],
    landscapes: [
      { text: "Draw a landscape using only three ground planes: foreground, middle ground, and background. Use atmospheric perspective to separate them.", difficulty: "beginner" },
      { text: "Sketch an urban scene focusing on one-point perspective. Let all receding lines converge to a single vanishing point on the horizon.", difficulty: "intermediate" },
      { text: "Draw a landscape at golden hour. Focus on the long shadows, warm highlights, and cool reflected light in the shadows.", difficulty: "intermediate" },
      { text: "Draw a dense forest interior. Show depth through overlapping forms, value gradation, and detail reduction as trees recede.", difficulty: "advanced" },
      { text: "Sketch a seascape with waves. Study the transparency of water at the crest versus the opacity in the trough.", difficulty: "advanced" },
      { text: "Draw a mountain range with fog in the valleys. Use value to push the far mountains back and pull the near ones forward.", difficulty: "beginner" },
      { text: "Sketch a quiet alley between old buildings. Focus on the textures: brick, plaster, weathered wood, and cobblestone.", difficulty: "intermediate" },
      { text: "Draw a landscape reflected in still water. Pay attention to how the reflection is slightly darker and vertically compressed.", difficulty: "intermediate" },
      { text: "Create a panoramic thumbnail sketch: a wide, short rectangle showing a sweeping landscape. Prioritize composition over detail.", difficulty: "beginner" },
      { text: "Draw a dramatic sky with cumulus clouds. Build the clouds as three-dimensional forms with light sides and shadow sides.", difficulty: "intermediate" },
      { text: "Sketch a bridge over a river. Use the bridge's structure to practice perspective and the water to practice value control.", difficulty: "advanced" },
      { text: "Draw a landscape from a high vantage point looking down into a valley. Show the change in scale from near to far.", difficulty: "advanced" }
    ],
    gestures: [
      { text: "Do five 30-second gesture drawings of people in motion. Capture the line of action first, then build the forms around it.", difficulty: "beginner" },
      { text: "Draw a gesture of someone throwing a ball. Exaggerate the arc of the spine and the extension of the limbs.", difficulty: "beginner" },
      { text: "Capture the gesture of a dancer mid-leap. Use flowing, continuous lines that never leave the paper.", difficulty: "intermediate" },
      { text: "Draw a gesture of someone carrying groceries. Show the asymmetrical weight distribution and compensating lean.", difficulty: "intermediate" },
      { text: "Do a 2-minute gesture of a figure in a complex yoga pose. Find the longest line of action and the counter-curve.", difficulty: "advanced" },
      { text: "Gesture draw someone sitting and looking at their phone. Capture the characteristic C-curve of modern posture.", difficulty: "beginner" },
      { text: "Draw five 1-minute gestures of the same pose, each one adding more structure than the last. Start with pure line of action.", difficulty: "intermediate" },
      { text: "Capture the gesture of two people hugging. Show how their forms interlock and where weight is shared.", difficulty: "advanced" },
      { text: "Draw a gesture of someone climbing stairs — capture the forward lean, the push-off leg, and the lifted knee.", difficulty: "beginner" },
      { text: "Do a page of hand gestures: pointing, grasping, waving, resting, and clenching. Focus on the overall shape, not the anatomy.", difficulty: "intermediate" },
      { text: "Draw the gesture of a musician playing an instrument. Capture the tension in the arms and the focus in the posture.", difficulty: "intermediate" },
      { text: "Create an action sequence: draw the same figure in three stages of jumping — crouch, launch, and peak. Line of action only.", difficulty: "advanced" }
    ],
    perspective: [
      { text: "Draw a simple room interior using two-point perspective. Include a table, chair, and window to practice scale.", difficulty: "beginner" },
      { text: "Sketch a city street from a worm's-eye view. Show buildings towering above with three-point perspective converging upward.", difficulty: "advanced" },
      { text: "Draw a staircase spiraling upward. Use consistent vanishing points to keep the steps believable.", difficulty: "advanced" },
      { text: "Place a cylinder, a cube, and a sphere on a table. Draw them in accurate two-point perspective with consistent eye level.", difficulty: "intermediate" },
      { text: "Draw your hand holding a pencil in foreshortened perspective, with the pencil pointing directly at the viewer.", difficulty: "intermediate" },
      { text: "Sketch an open book lying flat on a table in two-point perspective. Pay attention to the page curvature.", difficulty: "beginner" },
      { text: "Draw a row of identical lampposts receding into the distance. Use them to demonstrate consistent size diminution.", difficulty: "beginner" },
      { text: "Create a bird's-eye view of a small town square with a fountain in the center. Use three-point perspective.", difficulty: "advanced" },
      { text: "Draw a car from a three-quarter front angle in two-point perspective. Focus on getting the wheels to sit on the ground plane.", difficulty: "intermediate" },
      { text: "Sketch a hallway with doors on both sides. Use one-point perspective and make each door a consistent size.", difficulty: "beginner" },
      { text: "Draw a stack of differently-sized boxes in two-point perspective, all sharing the same two vanishing points.", difficulty: "intermediate" },
      { text: "Create a composition of floating geometric shapes at different heights and angles, all obeying the same perspective grid.", difficulty: "advanced" }
    ],
    lighting: [
      { text: "Draw a sphere lit by a single source from the upper left. Map out all light zones: highlight, halftone, core shadow, reflected light, cast shadow.", difficulty: "beginner" },
      { text: "Sketch a face lit by candlelight. Show the warm, soft falloff and how only the nearest features are illuminated.", difficulty: "intermediate" },
      { text: "Draw an object lit by two colored light sources from opposite sides. Show how the colors mix in the midtones.", difficulty: "advanced" },
      { text: "Study rim lighting. Draw a silhouetted figure with a strong backlight that defines the edges.", difficulty: "intermediate" },
      { text: "Draw a scene lit only by a laptop screen in a dark room. Show the cool, harsh light and deep surrounding shadows.", difficulty: "advanced" },
      { text: "Sketch a simple form — an egg — under five different lighting setups: front, side, back, top, and bottom.", difficulty: "beginner" },
      { text: "Draw a still life where the only light source is a window with blinds. Capture the striped pattern of light and shadow.", difficulty: "intermediate" },
      { text: "Create a dramatic chiaroscuro study: a face emerging from deep darkness, lit by a single harsh source.", difficulty: "advanced" },
      { text: "Draw a white object on a colored surface. Show how the surface color bounces into the shadow side of the object.", difficulty: "beginner" },
      { text: "Sketch a figure standing under a streetlight at night. Show the cone of light and the rapid falloff into darkness.", difficulty: "intermediate" },
      { text: "Draw a scene with dappled light — like sunlight filtering through leaves. Show the scattered spots of light and soft shadow edges.", difficulty: "intermediate" },
      { text: "Create a study of an object lit from behind (contre-jour). The subject should be mostly in shadow with glowing edges.", difficulty: "advanced" }
    ]
  },

  trending: {
    inktober: [
      { text: "Draw a mythical creature emerging from fog using only ink. No pencil underdrawing allowed — commit to every mark.", hashtag: "#inktober" },
      { text: "Illustrate the concept of 'wanderlust' using a single figure and a winding path. Ink only.", hashtag: "#inktober" },
      { text: "Create an ink drawing of an abandoned building being reclaimed by nature. Vines, cracks, and wildlife.", hashtag: "#inktober" },
      { text: "Draw a detailed close-up of an insect using stippling technique only. No line work — just dots.", hashtag: "#inktober" },
      { text: "Illustrate a potion bottle with mysterious contents. Use crosshatching for all your values.", hashtag: "#inktober" },
      { text: "Draw a self-portrait as a fantasy adventurer with ink. Include gear, scars, and a story in the details.", hashtag: "#inktober" },
      { text: "Create an ink illustration of a treehouse. Focus on the contrast between organic tree forms and angular architecture.", hashtag: "#inktober" },
      { text: "Draw a stormy sea with a lone ship using only brush pen. Capture the energy of the waves with bold, sweeping strokes.", hashtag: "#inktober" }
    ],
    sketchtember: [
      { text: "Fill a page with thumbnail sketches of everyday objects from your desk. 2 minutes each, no erasing.", hashtag: "#sketchtember" },
      { text: "Sketch the view from your window at three different times of day. Note how the light changes everything.", hashtag: "#sketchtember" },
      { text: "Draw a quick portrait sketch of someone from a coffee shop or public space. Capture character, not perfection.", hashtag: "#sketchtember" },
      { text: "Sketch your shoes from an unusual angle. Find the beauty in the mundane.", hashtag: "#sketchtember" },
      { text: "Fill a page with plant sketches: leaves, flowers, bark textures, and seed pods. Study nature's design.", hashtag: "#sketchtember" },
      { text: "Sketch a piece of furniture from three different angles on one page. Practice seeing the same object fresh each time.", hashtag: "#sketchtember" },
      { text: "Draw a quick urban sketch of the nearest intersection. Include people, vehicles, and signage.", hashtag: "#sketchtember" },
      { text: "Sketch your hand in ten different positions — 1 minute each. Quantity over quality.", hashtag: "#sketchtember" }
    ],
    drawthisinyourstyle: [
      { text: "Reimagine a classic Greek statue as a modern street fashion illustration.", hashtag: "#drawthisinyourstyle" },
      { text: "Take a famous painting (Starry Night, Girl with a Pearl Earring, etc.) and redraw it in your personal style.", hashtag: "#drawthisinyourstyle" },
      { text: "Redesign a well-known cartoon character in a realistic art style. Keep them recognizable.", hashtag: "#drawthisinyourstyle" },
      { text: "Draw a classic fairy tale character — but set them in a cyberpunk world. Your style, their story.", hashtag: "#drawthisinyourstyle" },
      { text: "Reinterpret a Renaissance angel as a modern-day person. Keep the pose, change everything else.", hashtag: "#drawthisinyourstyle" },
      { text: "Take a famous album cover and completely reimagine it in your artistic voice.", hashtag: "#drawthisinyourstyle" },
      { text: "Draw a mythological god or goddess in a contemporary setting — at a coffee shop, on a train, scrolling their phone.", hashtag: "#drawthisinyourstyle" },
      { text: "Reimagine a famous historical figure as an anime or comic character. Maintain their key identifying features.", hashtag: "#drawthisinyourstyle" }
    ],
    portraitchallenge: [
      { text: "Draw a stranger from a coffee shop from memory after observing them for only 60 seconds.", hashtag: "#portraitchallenge" },
      { text: "Create a portrait using only your non-dominant hand. Embrace the imperfections.", hashtag: "#portraitchallenge" },
      { text: "Draw a portrait where half the face is realistic and the other half is abstract or geometric.", hashtag: "#portraitchallenge" },
      { text: "Create a portrait without lifting your pen from the paper — one continuous line from start to finish.", hashtag: "#portraitchallenge" },
      { text: "Draw a portrait that tells a story. Include subtle environmental details that reveal something about the subject.", hashtag: "#portraitchallenge" },
      { text: "Create a portrait using only negative space — draw everything around the face, leaving the features as blank paper.", hashtag: "#portraitchallenge" },
      { text: "Draw a portrait from a photo, but flip it upside down. This forces your brain to see shapes instead of symbols.", hashtag: "#portraitchallenge" },
      { text: "Create a portrait combining two different people into one face — left half from one, right half from another.", hashtag: "#portraitchallenge" }
    ],
    mermay: [
      { text: "Design a deep-sea merperson adapted to the abyssal zone. Think bioluminescence and pressure adaptations.", hashtag: "#mermay" },
      { text: "Draw a merperson based on a freshwater fish — trout, koi, or catfish. Design the human features to match.", hashtag: "#mermay" },
      { text: "Create a mer-warrior in coral armor. Design the armor to look grown, not forged.", hashtag: "#mermay" },
      { text: "Design an elderly merperson with barnacles, scars, and wisdom in their expression. Show a life lived in the ocean.", hashtag: "#mermay" },
      { text: "Draw a merperson from a cold northern sea — think icy blues, sealskin, and arctic adaptations.", hashtag: "#mermay" },
      { text: "Create a baby merperson playing with sea creatures. Focus on the playful gesture and chubby proportions.", hashtag: "#mermay" },
      { text: "Design a merperson based on a venomous sea creature — lionfish, jellyfish, or blue-ringed octopus.", hashtag: "#mermay" },
      { text: "Draw a merperson surfacing at sunset, half in water, half above. Capture the water line cutting across the figure.", hashtag: "#mermay" }
    ],
    huevember: [
      { text: "Create a monochromatic piece using only shades of red. Explore the full value range from nearly black to nearly white.", hashtag: "#huevember" },
      { text: "Draw a scene using only blue tones. Use warm and cool blues to create depth and atmosphere.", hashtag: "#huevember" },
      { text: "Create a portrait using only yellow and gold tones. Challenge yourself to make it feel luminous.", hashtag: "#huevember" },
      { text: "Draw a landscape in pure greens. Distinguish foreground and background by shifting temperature within the hue.", hashtag: "#huevember" },
      { text: "Create a figure study using only purple and violet. Let the value range do the heavy lifting.", hashtag: "#huevember" },
      { text: "Draw a still life in orange tones only. Capture the warmth and see how much variety exists within a single hue.", hashtag: "#huevember" },
      { text: "Create a moody interior scene using only blue-gray tones. Evoke a feeling of quiet solitude.", hashtag: "#huevember" },
      { text: "Draw a character design using only earth tones — siennas, umbers, and ochres. Make it feel grounded and natural.", hashtag: "#huevember" }
    ]
  },

  difficulty: {
    beginner: [
      { text: "Draw five basic 3D forms: sphere, cube, cylinder, cone, and pyramid. Light each from the same direction for consistency." },
      { text: "Copy a simple line drawing you admire. Focus on matching the proportions and line quality exactly." },
      { text: "Draw your non-dominant hand in three poses. Take your time and measure proportions with your pencil." },
      { text: "Sketch a simple object from your desk — a cup, a phone, a pen. Focus on accurate proportions and contour." },
      { text: "Draw a circle, a square, and a triangle. Now turn each into a 3D form by adding value: sphere, cube, pyramid." },
      { text: "Practice straight lines: draw 50 parallel horizontal lines freehand. Then 50 vertical. Then 50 diagonal." },
      { text: "Draw a simple still life of three stacked objects. Focus on where they touch and overlap." },
      { text: "Sketch the alphabet in block letters with consistent 3D perspective. Great for training hand control." },
      { text: "Draw a tree — start with the trunk as a cylinder, then add branches as smaller cylinders. Build organic from geometric." },
      { text: "Practice ellipses: draw 20 ellipses at different tilts. These are the foundation of drawing cups, wheels, and cylinders." },
      { text: "Draw a room corner showing the floor, two walls, and ceiling. Just focus on getting the angles right." },
      { text: "Sketch a piece of fruit from observation. Focus on the overall silhouette before adding any detail." },
      { text: "Draw your face in a mirror using only simple shapes: oval for the head, circles for eyes, triangle for the nose." },
      { text: "Practice value scales: draw a strip with 5 even steps from white to black. Then try it with 9 steps." },
      { text: "Draw a cloud. Start with a flat silhouette, then add a light side and a shadow side to make it feel 3D." }
    ],
    intermediate: [
      { text: "Draw a portrait from a photo reference, but change the lighting direction. Imagine the light is coming from the opposite side." },
      { text: "Create a composition with three overlapping figures. Use line weight variation to clarify which figure is in front." },
      { text: "Draw a fabric fold study: suspend a cloth from one point and draw all the radiating folds and their shadows." },
      { text: "Sketch an animal in motion from reference. Block in the gesture first, then build the anatomy." },
      { text: "Draw the same subject in three different media: pencil, pen, and brush. Notice how each tool changes your approach." },
      { text: "Create a value composition thumbnail — 2 inches wide — using only three values. Design where the light and dark masses go." },
      { text: "Draw a hand holding a small object. Focus on the interaction between hand and object — pressure, grip, and overlap." },
      { text: "Sketch an interior scene with at least three different textures: wood, glass, and fabric. Show each convincingly." },
      { text: "Draw a figure sitting in a chair. Pay attention to how the body conforms to the chair and where the contact points are." },
      { text: "Create a study of water — a puddle, a stream, or a glass. Focus on the reflection, refraction, and transparency." },
      { text: "Draw a cast shadow study: place an object near a wall and draw just the shadow it casts. Show how the shadow distorts." },
      { text: "Sketch a scene with strong backlighting. Most of your subject should be in shadow, with light catching the edges." },
      { text: "Draw the same object at three sizes on one page: small, medium, and large. Keep the proportions consistent across all three." },
      { text: "Create a page of eye studies from different references. Draw each eye at least 2 inches wide with full value." },
      { text: "Draw a mechanical object — a bicycle, a watch mechanism, or a pair of scissors — with precision and accurate proportions." }
    ],
    advanced: [
      { text: "Draw a full figure from imagination in accurate perspective, lit by two sources, with believable fabric folds on the clothing." },
      { text: "Create a narrative illustration with three characters interacting in an environment. Each character must convey a different emotion through body language alone." },
      { text: "Draw a portrait from imagination in three-quarter view with Rembrandt lighting. No reference — rely on your knowledge of form." },
      { text: "Create a complex still life composition from imagination with at least five objects, consistent lighting, and accurate cast shadows." },
      { text: "Draw an urban environment in three-point perspective from a dramatic high angle. Include figures at correct scale." },
      { text: "Create a figure study with a complex twisting pose. Draw the skeleton first, then muscles, then the surface. Three layers." },
      { text: "Draw a scene with multiple overlapping light sources of different colors and intensities. Show how the lights interact." },
      { text: "Create a master copy of a painting by Sargent, Zorn, or Leyendecker. Match the values and brushwork precisely." },
      { text: "Draw a group of figures in an environment with atmospheric perspective, accurate scale diminution, and a clear focal point." },
      { text: "Create an anatomy study from imagination: draw the arm from shoulder to fingertips showing bones, then muscles, then skin." },
      { text: "Draw a dynamic action scene — two figures in combat. Convey speed, impact, and weight through pose and composition alone." },
      { text: "Create a landscape with complex cloud formations, varied terrain, and a figure for scale. Light it from a low, raking angle." },
      { text: "Draw a transparent object with something behind it — a glass in front of flowers. Show the distortion and color shifts accurately." },
      { text: "Create a tonal study of a scene using only five values, planned in advance. Map out your value pattern before rendering." },
      { text: "Draw a self-portrait from three angles on one page: front, three-quarter, and profile. Maintain consistent likeness across all three." }
    ]
  }
};

const USER_TEMPLATES = [
  "Draw {theme} from an unusual angle you've never attempted before.",
  "Create a study of {theme} focusing entirely on the negative space around the subject.",
  "Sketch {theme} in under 5 minutes. Speed over accuracy — capture the essence.",
  "Draw {theme} using only straight lines. No curves allowed.",
  "Illustrate {theme} lit by a single dramatic light source from below.",
  "Draw {theme} as if it exists in a world with twice the normal gravity.",
  "Create a detailed study of {theme}, but restrict yourself to only two values: light and dark.",
  "Draw {theme} from memory after studying a reference for exactly 30 seconds.",
  "Sketch {theme} at three different scales on the same page: tiny, medium, and large.",
  "Draw {theme} using a continuous line — never lift your pencil from the paper.",
  "Illustrate {theme} in a style completely opposite to your comfort zone.",
  "Draw {theme} decomposed into its basic geometric forms. Then draw it again with full detail.",
  "Create a composition featuring {theme} with an unexpected juxtaposition — combine it with something that doesn't normally belong.",
  "Draw {theme} as it would appear 100 years in the future.",
  "Sketch {theme} focusing only on the cast shadows it would produce, not the object itself."
];

// ============================================
// Category Labels
// ============================================

const CATEGORY_LABELS = {
  builtin: {
    figure_drawing: "Figure Drawing",
    anatomy: "Anatomy",
    portraits: "Portraits",
    still_life: "Still Life",
    landscapes: "Landscapes",
    gestures: "Gestures",
    perspective: "Perspective",
    lighting: "Lighting"
  },
  trending: {
    inktober: "#Inktober",
    sketchtember: "#Sketchtember",
    drawthisinyourstyle: "#DrawThisInYourStyle",
    portraitchallenge: "#PortraitChallenge",
    mermay: "#MerMay",
    huevember: "#Huevember"
  },
  difficulty: {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced"
  }
};

const SOURCE_LABELS = {
  builtin: "Built-in Library",
  trending: "Trending Hashtags",
  user: "User-Defined",
  difficulty: "Difficulty Levels"
};

// ============================================
// State
// ============================================

const state = {
  currentSource: null,
  currentCategory: null,
  currentPrompt: null,
  usedIndices: {},
  history: JSON.parse(localStorage.getItem("promptHistory") || "[]"),
  userTheme: ""
};

// ============================================
// DOM Elements
// ============================================

const els = {
  sourceDropdown: document.getElementById("sourceDropdown"),
  categoryDropdown: document.getElementById("categoryDropdown"),
  categoryRow: document.getElementById("categoryRow"),
  categoryMenu: document.getElementById("categoryMenu"),
  userInputRow: document.getElementById("userInputRow"),
  userThemeInput: document.getElementById("userThemeInput"),
  rollBtn: document.getElementById("rollBtn"),
  rerollBtn: document.getElementById("rerollBtn"),
  promptDisplay: document.getElementById("promptDisplay"),
  promptTag: document.getElementById("promptTag"),
  promptText: document.getElementById("promptText"),
  promptMeta: document.getElementById("promptMeta"),
  historyList: document.getElementById("historyList")
};

// ============================================
// Dropdown Logic
// ============================================

function initDropdowns() {
  document.querySelectorAll(".custom-dropdown").forEach(dropdown => {
    const trigger = dropdown.querySelector(".dropdown-trigger");
    const items = dropdown.querySelectorAll(".dropdown-item");

    trigger.addEventListener("click", () => {
      if (trigger.disabled) return;
      closeAllDropdowns();
      dropdown.classList.toggle("is-open");
    });

    items.forEach(item => {
      item.addEventListener("click", () => {
        selectDropdownItem(dropdown, item);
      });
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".custom-dropdown")) {
      closeAllDropdowns();
    }
  });
}

function closeAllDropdowns() {
  document.querySelectorAll(".custom-dropdown").forEach(d => d.classList.remove("is-open"));
}

function selectDropdownItem(dropdown, item) {
  const value = item.dataset.value;
  const label = item.textContent;

  dropdown.querySelectorAll(".dropdown-item").forEach(i => i.classList.remove("is-selected"));
  item.classList.add("is-selected");
  dropdown.querySelector(".dropdown-value").textContent = label;
  dropdown.classList.remove("is-open");

  if (dropdown === els.sourceDropdown) {
    onSourceChange(value);
  } else if (dropdown === els.categoryDropdown) {
    onCategoryChange(value);
  }
}

// ============================================
// Source & Category Changes
// ============================================

function onSourceChange(source) {
  state.currentSource = source;
  state.currentCategory = null;
  state.usedIndices = {};

  if (source === "user") {
    els.categoryRow.style.display = "none";
    els.userInputRow.style.display = "flex";
    els.rollBtn.disabled = false;
    els.rerollBtn.disabled = true;
  } else {
    els.categoryRow.style.display = "flex";
    els.userInputRow.style.display = "none";
    populateCategoryDropdown(source);
    els.rollBtn.disabled = true;
    els.rerollBtn.disabled = true;
  }

  resetPromptDisplay();
}

function populateCategoryDropdown(source) {
  const categories = CATEGORY_LABELS[source];
  const trigger = els.categoryDropdown.querySelector(".dropdown-trigger");
  trigger.disabled = false;

  els.categoryMenu.innerHTML = "";
  els.categoryDropdown.querySelector(".dropdown-value").textContent = "Select a category...";

  Object.entries(categories).forEach(([key, label]) => {
    const btn = document.createElement("button");
    btn.className = "dropdown-item";
    btn.dataset.value = key;
    btn.textContent = label;
    btn.addEventListener("click", () => {
      selectDropdownItem(els.categoryDropdown, btn);
    });
    els.categoryMenu.appendChild(btn);
  });
}

function onCategoryChange(category) {
  state.currentCategory = category;
  state.usedIndices = {};
  els.rollBtn.disabled = false;
  els.rerollBtn.disabled = true;
  resetPromptDisplay();
}

// ============================================
// Prompt Generation
// ============================================

function getPoolKey() {
  if (state.currentSource === "user") return "user";
  return `${state.currentSource}_${state.currentCategory}`;
}

function getPromptPool() {
  if (state.currentSource === "user") return USER_TEMPLATES;
  if (state.currentSource === "builtin") return PROMPT_DATA.builtin[state.currentCategory];
  if (state.currentSource === "trending") return PROMPT_DATA.trending[state.currentCategory];
  if (state.currentSource === "difficulty") return PROMPT_DATA.difficulty[state.currentCategory];
  return [];
}

function getRandomPrompt() {
  const pool = getPromptPool();
  if (!pool || pool.length === 0) return null;

  const key = getPoolKey();
  if (!state.usedIndices[key]) state.usedIndices[key] = new Set();
  const used = state.usedIndices[key];

  if (used.size >= pool.length) used.clear();

  let index;
  do {
    index = Math.floor(Math.random() * pool.length);
  } while (used.has(index) && used.size < pool.length);

  used.add(index);

  let prompt = pool[index];

  if (state.currentSource === "user") {
    const theme = els.userThemeInput.value.trim() || "your subject";
    return {
      text: prompt.replace("{theme}", theme),
      source: "user",
      category: theme
    };
  }

  return {
    ...prompt,
    text: prompt.text,
    source: state.currentSource,
    category: state.currentCategory
  };
}

function rollPrompt() {
  if (state.currentSource === "user" && !els.userThemeInput.value.trim()) {
    els.userThemeInput.focus();
    els.userThemeInput.style.borderColor = "var(--accent-primary)";
    setTimeout(() => { els.userThemeInput.style.borderColor = "transparent"; }, 1500);
    return;
  }

  const prompt = getRandomPrompt();
  if (!prompt) return;

  state.currentPrompt = prompt;
  displayPrompt(prompt);
  addToHistory(prompt);
  els.rerollBtn.disabled = false;
}

// ============================================
// Display
// ============================================

function displayPrompt(prompt) {
  els.promptTag.style.display = "inline-block";
  const sourceLabel = SOURCE_LABELS[prompt.source] || prompt.source;
  const catLabel = prompt.source === "user"
    ? prompt.category
    : (CATEGORY_LABELS[prompt.source] && CATEGORY_LABELS[prompt.source][prompt.category]) || prompt.category;
  els.promptTag.textContent = `${sourceLabel} — ${catLabel}`;

  els.promptText.classList.remove("is-empty", "animate-in");
  els.promptText.textContent = prompt.text;
  void els.promptText.offsetWidth;
  els.promptText.classList.add("animate-in");

  els.promptMeta.innerHTML = "";

  if (prompt.difficulty) {
    const badge = document.createElement("span");
    badge.className = `difficulty-badge ${prompt.difficulty}`;
    badge.textContent = prompt.difficulty;
    els.promptMeta.appendChild(badge);
  }

  if (prompt.hashtag) {
    const badge = document.createElement("span");
    badge.className = "hashtag-badge";
    badge.textContent = prompt.hashtag;
    els.promptMeta.appendChild(badge);
  }
}

function resetPromptDisplay() {
  els.promptTag.style.display = "none";
  els.promptText.textContent = "Select a prompt source and roll the dice to get your inspiration.";
  els.promptText.classList.add("is-empty");
  els.promptText.classList.remove("animate-in");
  els.promptMeta.innerHTML = "";
}

// ============================================
// History
// ============================================

function addToHistory(prompt) {
  state.history.unshift({
    text: prompt.text,
    source: prompt.source,
    category: prompt.category,
    difficulty: prompt.difficulty,
    hashtag: prompt.hashtag,
    timestamp: Date.now()
  });

  if (state.history.length > 5) state.history.pop();

  localStorage.setItem("promptHistory", JSON.stringify(state.history));
  renderHistory();
}

function renderHistory() {
  if (state.history.length === 0) {
    els.historyList.innerHTML = '<li class="history-empty">No prompts yet. Roll to get started!</li>';
    return;
  }

  els.historyList.innerHTML = "";
  state.history.forEach((entry, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.className = "history-item";

    const sourceLabel = SOURCE_LABELS[entry.source] || entry.source;
    const catLabel = entry.source === "user"
      ? entry.category
      : (CATEGORY_LABELS[entry.source] && CATEGORY_LABELS[entry.source][entry.category]) || entry.category;

    const tag = document.createElement("span");
    tag.className = "history-item-tag";
    tag.textContent = catLabel;

    const text = document.createElement("span");
    text.className = "history-item-text";
    text.textContent = entry.text.length > 70 ? entry.text.substring(0, 70) + "..." : entry.text;

    btn.appendChild(tag);
    btn.appendChild(text);
    btn.addEventListener("click", () => {
      displayPrompt(entry);
    });

    li.appendChild(btn);
    els.historyList.appendChild(li);
  });
}

// ============================================
// Event Listeners
// ============================================

els.rollBtn.addEventListener("click", rollPrompt);
els.rerollBtn.addEventListener("click", rollPrompt);

els.userThemeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") rollPrompt();
});

// ============================================
// Initialize
// ============================================

initDropdowns();
resetPromptDisplay();
renderHistory();
