export interface LessonExercise {
  text: string;
  instruction?: string;
}

export interface Lesson {
  slug: string;
  title: string;
  track: "Foundations" | "Speed" | "Stories" | "Code";
  difficulty: "Easy" | "Medium" | "Hard";
  duration: string;
  targetWpm: number;
  minAccuracy: number;
  desc: string;
  targetKeys?: string[];
  fingerGuide?: string;
  isStory?: boolean;
  storyContent?: string;
  exercises?: string[];
  learningStep?: string;
}

export const CURRICULUM_LESSONS: Lesson[] = [
  // TRACK 1: FOUNDATIONS
  {
    slug: "home-row-posture",
    title: "Set Up Your Home Row",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 8,
    minAccuracy: 80,
    desc: "Set a relaxed posture, locate the tactile bumps, and learn where every finger rests before typing words.",
    targetKeys: ["F", "J", "Space"],
    fingerGuide: "Rest left pinky, ring, middle, and index on A-S-D-F. Rest right index, middle, ring, and pinky on J-K-L-;.",
    learningStep: "Keep wrists relaxed and slightly lifted. Feel the raised bumps on F and J with your index fingers, then let the other fingers fall onto the home row.",
    exercises: ["f j f j", "fj fj fj", "f j j f", "fjf jfj"],
  },
  {
    slug: "newbie-index-isolation",
    title: "First Taps: F and J",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 10,
    minAccuracy: 80,
    desc: "The absolute beginning. Focus entirely on single taps of the F and J keys using only your index fingers.",
    targetKeys: ["F", "J", "Space"],
    fingerGuide: "Left index taps F. Right index taps J. Use thumbs for Space.",
    learningStep: "Move only one index finger at a time. Return it to the F or J bump after each tap; use either thumb for spaces.",
    exercises: [
      "f f f j j j",
      "ff jj ff jj",
      "f j f j f j",
      "fff jjj fff jjj",
      "ff j ff j ff j"
    ]
  },
  {
    slug: "newbie-middle-ring",
    title: "Middle & Ring Focus",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 12,
    minAccuracy: 85,
    desc: "Isolate the middle and ring fingers on the home row before forming words.",
    targetKeys: ["D", "K", "S", "L"],
    fingerGuide: "Left middle D, ring S. Right middle K, ring L.",
    learningStep: "Keep both index fingers parked on F and J. Reach inward with the middle fingers for D and K, then outward with the ring fingers for S and L.",
    exercises: [
      "d d k k s s l l",
      "dd kk ss ll",
      "d k s l d k s l",
      "ds kl ds kl",
      "dsd klk dsd klk"
    ]
  },
  {
    slug: "home-row-pinkies",
    title: "Home Row Pinkies: A and Semicolon",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 12,
    minAccuracy: 85,
    desc: "Add the two outside home-row keys while keeping the other fingers resting on their anchors.",
    targetKeys: ["A", ";", "S", "L"],
    fingerGuide: "Left pinky reaches A. Right pinky reaches semicolon. Let each pinky return to its home position after the tap.",
    learningStep: "Reach sideways without sliding the whole hand. Keep the index fingers in contact with F and J so you can find home again.",
    exercises: ["a ; a ;", "s a l ;", "as ;l as ;l", "all; lass;", "a lass asks;"],
  },
  {
    slug: "home-row-gh",
    title: "Home Row Center: G and H",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 14,
    minAccuracy: 85,
    desc: "Learn the small inward reaches from the index fingers to G and H, completing the home row.",
    targetKeys: ["F", "G", "H", "J"],
    fingerGuide: "Left index reaches right to G. Right index reaches left to H. Return to F and J after each reach.",
    learningStep: "Reach to G with the left index and H with the right index. The hands stay centered; only the index fingers move.",
    exercises: ["f g f g j h j h", "fgf jhj", "a g s f h j", "had glad half flag", "a glad fish had a shell"],
  },
  {
    slug: "home-row-anchors",
    title: "Home Row Anchors (F & J)",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 15,
    minAccuracy: 85,
    desc: "Master the tactile anchor keys F and J. Feel the homing bumps with your index fingers without glancing at the keys.",
    targetKeys: ["F", "J", "Space"],
    fingerGuide: "Left index on F, Right index on J. Thumbs rest on Space.",
    exercises: [
      "jjj fff jjj fff",
      "jf jf jf jf jf",
      "fjf fjf jfj jfj",
      "jjf fjj ffjj jjff",
      "jf fj jfj fjf jfj fjf"
    ]
  },
  {
    slug: "home-row-full",
    title: "Full Home Row (ASDF JKL;)",
    track: "Foundations",
    difficulty: "Easy",
    duration: "3 mins",
    targetWpm: 20,
    minAccuracy: 90,
    desc: "Expand your finger reach across the entire home row: A, S, D, F and J, K, L, semicolon.",
    targetKeys: ["A", "S", "D", "F", "J", "K", "L", ";"],
    fingerGuide: "Pinky on A/;, Ring on S/L, Middle on D/K, Index on F/J.",
    learningStep: "Use all eight home-row fingers. After each reach, return to the home position and let your fingers learn the next key by touch.",
    exercises: [
      "asdf jkl; asdf jkl;",
      "fad lad jad ask fall",
      "all fall flask salads",
      "alas a flask falls sadly",
      "a sad lad asks for a flask"
    ]
  },
  {
    slug: "top-row-dei",
    title: "Top Row Vowels: E & I",
    track: "Foundations",
    difficulty: "Easy",
    duration: "3 mins",
    targetWpm: 25,
    minAccuracy: 90,
    desc: "Reach upward with your middle fingers from D to E (left) and from K to I (right).",
    targetKeys: ["E", "I", "D", "K"],
    fingerGuide: "Left middle reaches up to E; right middle reaches up to I.",
    learningStep: "Keep index fingers on F and J. Lift the middle finger to E or I, tap once, and return to D or K.",
    exercises: [
      "ded kik ded kik",
      "die kid lied field fill",
      "idle life files like silk",
      "like a kid in the field",
      "he liked the idea of life"
    ]
  },
  {
    slug: "top-row-rtu",
    title: "Top Row: R and U",
    track: "Foundations",
    difficulty: "Medium",
    duration: "4 mins",
    targetWpm: 30,
    minAccuracy: 90,
    desc: "Introduce the upper reaches directly above the two index-finger home positions.",
    targetKeys: ["R", "U", "F", "J"],
    fingerGuide: "Left index reaches from F to R. Right index reaches from J to U.",
    learningStep: "Lift only the left index to R or the right index to U, then return to F or J. Keep your hands relaxed and centered.",
    exercises: [
      "frf juj frf juj",
      "rur uju rur uju",
      "fur sure red",
      "fur is sure",
      "use the fur"
    ]
  },
  {
    slug: "top-row-ty",
    title: "Top Row: T and Y",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 18,
    minAccuracy: 88,
    desc: "Reach to T with the left index and Y with the right index, then return to the F and J anchors.",
    targetKeys: ["T", "Y", "F", "J"],
    fingerGuide: "Left index reaches from F to T. Right index reaches from J to Y.",
    learningStep: "Use a small upward reach for T and Y. Return each index finger to its home bump before the next reach.",
    exercises: ["ftf jyj ftf jyj", "tyt yjy tyt yjy", "yes try yet", "try the letter", "let it rest"],
  },
  {
    slug: "top-row-wo",
    title: "Top Row: W and O",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 18,
    minAccuracy: 88,
    desc: "Reach inward from the ring-finger home keys to W and O.",
    targetKeys: ["W", "O", "S", "L"],
    fingerGuide: "Left ring reaches from S to W. Right ring reaches from L to O.",
    learningStep: "Lift the ring finger to W or O without moving the rest of your hand. Return to S or L after the tap.",
    exercises: ["sws lol sws lol", "wow owl low sow", "slow wool flow", "we saw a yellow owl", "a slow owl flew west"],
  },
  {
    slug: "top-row-qp",
    title: "Top Row: Q and P",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 16,
    minAccuracy: 88,
    desc: "Reach to the two outside top-row keys with your pinkies and return to the home row.",
    targetKeys: ["Q", "P", "A", ";"],
    fingerGuide: "Left pinky reaches from A to Q. Right pinky reaches from semicolon to P.",
    learningStep: "Use only the pinky for Q or P. Let the other fingers stay close to their home positions, then reset your pinky.",
    exercises: ["aqa ;p; aqa ;p;", "quip pop prep", "pepper paper pipe", "a quiet pup", "pack a paper cup"],
  },
  {
    slug: "top-row-outer",
    title: "Top Row Mixed Review",
    track: "Foundations",
    difficulty: "Medium",
    duration: "4 mins",
    targetWpm: 25,
    minAccuracy: 90,
    desc: "Combine every top-row reach after practicing the keys one pair at a time.",
    targetKeys: ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    fingerGuide: "Keep returning to the home row: pinky, ring, middle, and index fingers each have assigned reaches.",
    learningStep: "Read each word first, then type at a steady pace. If a reach feels uncertain, pause and return to the key-specific lesson.",
    exercises: [
      "qwerty uiop qwerty uiop",
      "power yellow quick quote open",
      "people play with quiet puppies",
      "your paper will open quickly",
      "we type words with our fingers"
    ]
  },
  {
    slug: "bottom-row-cvm",
    title: "Bottom Row: C and N",
    track: "Foundations",
    difficulty: "Medium",
    duration: "4 mins",
    targetWpm: 30,
    minAccuracy: 90,
    desc: "Reach down to C with the left middle finger and N with the right index finger.",
    targetKeys: ["C", "N", "D", "J"],
    fingerGuide: "Left middle reaches from D to C. Right index reaches from J to N.",
    learningStep: "Curl down to C or N, then return to D or J. Keep your palms steady and avoid moving your whole hand.",
    exercises: [
      "dcd jnj dcd jnj",
      "can tan nap",
      "nice can dance",
      "a nice cat can nap",
      "the cat can nap in a den"
    ]
  },
  {
    slug: "bottom-row-vm",
    title: "Bottom Row: V and M",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 18,
    minAccuracy: 88,
    desc: "Reach down with each index finger to V and M, keeping the other fingers near home.",
    targetKeys: ["V", "M", "F", "J"],
    fingerGuide: "Left index reaches from F to V. Right index reaches from J to M.",
    learningStep: "Curl the index fingers down to V and M. Return to F and J before moving to the next target.",
    exercises: ["fvf jmj fvf jmj", "vim move van", "move five items", "five men move vans", "we move in a van"],
  },
  {
    slug: "bottom-row-b-comma",
    title: "Bottom Row: B and Comma",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 18,
    minAccuracy: 88,
    desc: "Learn B and comma with the index and middle fingers, then reset to the home row.",
    targetKeys: ["B", ",", "F", "J"],
    fingerGuide: "Left index reaches from F to B. Right middle reaches from K to comma.",
    learningStep: "Reach down for B with the left index and comma with the right middle finger. Lift back to the home row after every tap.",
    exercises: ["fbf k,k fbf k,k", "bib, bob, bun", "bring a blue bag,", "a big bear, a small boat,", "bring bread, butter, and berries,"],
  },
  {
    slug: "bottom-row-x-period",
    title: "Bottom Row: X and Period",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 18,
    minAccuracy: 88,
    desc: "Reach down with the ring fingers to X and period, then return to S and L.",
    targetKeys: ["X", ".", "S", "L"],
    fingerGuide: "Left ring reaches from S to X. Right ring reaches from L to period.",
    learningStep: "Curl one ring finger at a time. Return to S or L before typing the next character.",
    exercises: ["sxs l.l sxs l.l", "six boxes.", "mix, fix, relax.", "six foxes rest.", "the fox sits."],
  },
  {
    slug: "bottom-row-z-slash",
    title: "Bottom Row: Z and Slash",
    track: "Foundations",
    difficulty: "Easy",
    duration: "2 mins",
    targetWpm: 16,
    minAccuracy: 88,
    desc: "Use the pinkies to reach Z and slash while keeping the other fingers on home row.",
    targetKeys: ["Z", "/", "A", ";"],
    fingerGuide: "Left pinky reaches from A to Z. Right pinky reaches from semicolon to slash.",
    learningStep: "Reach down with one pinky, tap Z or slash, and return to its home key. On a standard US layout, slash is beside period.",
    exercises: ["aza ;/; aza ;/;", "zip/zap", "zero/one", "size/shape", "a zebra zigzags/"],
  },
  {
    slug: "bottom-row-outer",
    title: "Bottom Row Mixed Review",
    track: "Foundations",
    difficulty: "Medium",
    duration: "4 mins",
    targetWpm: 25,
    minAccuracy: 90,
    desc: "Finish the bottom row with Z, X, B, comma, period, and slash.",
    targetKeys: ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "Shift"],
    fingerGuide: "Left pinky Z, ring X, index B. Right middle reaches comma, ring reaches period, and pinky reaches slash on a standard US QWERTY keyboard.",
    learningStep: "Practice the unshifted keys first. On a standard US layout, Shift plus comma, period, and slash produces <, >, and ?; use the opposite-hand Shift.",
    exercises: [
      "zxcv bnm, ./ zxcv bnm, ./",
      "zebra can move, mix boxes.",
      "a big box, a small van.",
      "buzz, buzz. mix, fix.",
      "< > ? box, van, cab."
    ]
  },
  {
    slug: "number-row",
    title: "Top Number Row (1-0)",
    track: "Foundations",
    difficulty: "Medium",
    duration: "5 mins",
    targetWpm: 25,
    minAccuracy: 88,
    desc: "Train long-distance reaches from home row to the top numerical keys without displacing your palms.",
    targetKeys: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    fingerGuide: "Keep wrists planted; reach individual fingers upwards to corresponding digits.",
    exercises: [
      "123 456 789 0",
      "1984 2024 365 24",
      "room 101 at 450 meters",
      "call 911 or 777 now",
      "route 66 runs 2450 miles"
    ]
  },

  // TRACK 2: SPEED & RHYTHM
  {
    slug: "common-ngrams",
    title: "High-Velocity N-Grams",
    track: "Speed",
    difficulty: "Medium",
    duration: "4 mins",
    targetWpm: 45,
    minAccuracy: 92,
    desc: "Automate muscle memory for the most frequent English letter combinations: TH, HE, IN, ER, AN, RE, ED.",
    targetKeys: ["T", "H", "E", "I", "N", "R"],
    fingerGuide: "Focus on fluid rhythmic keystrokes rather than rushing individual letters.",
    exercises: [
      "the that there them their",
      "and land hand stand band",
      "ing ring sing king thing",
      "tion nation motion station action",
      "the nation was singing and moving"
    ]
  },
  {
    slug: "shift-capitalization",
    title: "Shift Key Synchronization",
    track: "Speed",
    difficulty: "Medium",
    duration: "4 mins",
    targetWpm: 40,
    minAccuracy: 95,
    desc: "Coordinate opposite-hand Shift key depression: hold Right Shift for left-hand letters, Left Shift for right-hand letters.",
    targetKeys: ["Shift", "A-Z"],
    fingerGuide: "Never use the same hand to press Shift and the letter simultaneously.",
    exercises: [
      "The Sun Rose Fast Over London",
      "Alice In Wonderland And Paris",
      "New York San Francisco Tokyo Berlin",
      "Code Cleanly Every Single Day",
      "Think To Type With Unshakable Focus"
    ]
  },

  // TRACK 3: CODE & DEVELOPER SYNTAX
  {
    slug: "developer-syntax",
    title: "Developer Syntax & Brackets",
    track: "Code",
    difficulty: "Hard",
    duration: "5 mins",
    targetWpm: 35,
    minAccuracy: 92,
    desc: "Train muscle memory for coding punctuation: curly braces { }, brackets [ ], parentheses ( ), semicolons, arrows =>, and equals signs.",
    targetKeys: ["{", "}", "[", "]", "(", ")", ";", "=", ">"],
    fingerGuide: "Use pinky fingers carefully for bracket pairs and symbols.",
    exercises: [
      "const fn = () => {};",
      "if (count >= 10) { return true; }",
      "const items = [1, 2, 3].map(x => x * 2);",
      "import { useState, useEffect } from 'react';",
      "export default function App() { return <div />; }"
    ]
  },
  {
    slug: "regex-symbols",
    title: "Operators & Math Expressions",
    track: "Code",
    difficulty: "Hard",
    duration: "5 mins",
    targetWpm: 30,
    minAccuracy: 90,
    desc: "Master special arithmetic and logical operators: +, -, *, /, %, &&, ||, !==, and dollar variables.",
    targetKeys: ["+", "-", "*", "/", "%", "&", "|", "!"],
    fingerGuide: "Hold Shift firmly with pinky for upper-row mathematical operators.",
    exercises: [
      "x = (a + b) * (c - d) / 2;",
      "const isValid = user && user.id !== null;",
      "result = (x % 2 === 0) ? 'even' : 'odd';",
      "total += price * 1.08 - discount;",
      "return flags & (1 << 3) ? true : false;"
    ]
  },

  // TRACK 4: INTERACTIVE STORIES
  {
    slug: "story-enchanted-forest",
    title: "The Enchanted Forest",
    track: "Stories",
    difficulty: "Easy",
    duration: "4 mins",
    targetWpm: 25,
    minAccuracy: 90,
    desc: "A serene narrative journey through a twilight woodland. Perfect for developing typing endurance and natural reading pace.",
    isStory: true,
    storyContent: "The ancient canopy rustled softly in the twilight breeze. Deep within the mossy glade, glowing fireflies illuminated stone runes that had rested undisturbed for a thousand years. Step carefully along the silver stream where whispered legends echo through the elder trees. Every footstep on the damp earth feels alive with magic, guiding wanderers toward the crystal sanctuary at the heart of the woods."
  },
  {
    slug: "story-cyberpunk-future",
    title: "Neon Protocol 2084",
    track: "Stories",
    difficulty: "Medium",
    duration: "6 mins",
    targetWpm: 45,
    minAccuracy: 92,
    desc: "An immersive cyberpunk techno-thriller. Fast-paced prose packed with futuristic vocabulary and technical terminology.",
    isStory: true,
    storyContent: "Acid rain cascaded down chrome skyscrapers in the sprawling underbelly of sector seven. Deckers gathered in subterranean databanks, bypassing neural firewalls with lightning keystrokes. Every packet intercepted meant survival in the corporate shadow wars. In a city where information was weaponized, the fastest fingers commanded the digital underground."
  },
  {
    slug: "story-deep-ocean",
    title: "Abyssal Trench Explorer",
    track: "Stories",
    difficulty: "Hard",
    duration: "7 mins",
    targetWpm: 55,
    minAccuracy: 94,
    desc: "Submerge into the extreme pressure of the oceanic abyss. Demands high endurance and sustained rhythm over complex sentence structures.",
    isStory: true,
    storyContent: "The research submersible descended into the midnight oceanic trenches where sunlight had never penetrated. Bioluminescent siphonophores drifted past the thick viewport like spectral constellations. Pressure gauges held steady as robotic manipulators gathered mineral samples from the hydrothermal vents. In the crushing silence of the abyss, undiscovered ecosystems thrived in complete defiance of the surface world."
  }
];

// A guided beginner path comes first; the remaining specialist drills follow it.
const guidedOrder = [
  "home-row-posture", "home-row-anchors", "newbie-index-isolation",
  "newbie-middle-ring", "home-row-pinkies", "home-row-gh", "home-row-full",
  "top-row-dei", "top-row-rtu", "top-row-ty", "top-row-wo", "top-row-qp",
  "top-row-outer", "bottom-row-cvm", "bottom-row-vm", "bottom-row-b-comma",
  "bottom-row-x-period", "bottom-row-z-slash", "bottom-row-outer", "number-row",
];

export const ORDERED_CURRICULUM_LESSONS = [...CURRICULUM_LESSONS].sort((a, b) => {
  const aIndex = guidedOrder.indexOf(a.slug);
  const bIndex = guidedOrder.indexOf(b.slug);
  if (aIndex === -1 && bIndex === -1) return CURRICULUM_LESSONS.indexOf(a) - CURRICULUM_LESSONS.indexOf(b);
  if (aIndex === -1) return 1;
  if (bIndex === -1) return -1;
  return aIndex - bIndex;
});
