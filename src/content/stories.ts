import type { Lesson } from "./curriculum";

export const STORY_LESSONS: Lesson[] = [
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
    storyContent:
      "The ancient canopy rustled softly in the twilight breeze. Deep within the mossy glade, glowing fireflies illuminated stone runes that had rested undisturbed for a thousand years. Step carefully along the silver stream where whispered legends echo through the elder trees. Every footstep on the damp earth feels alive with magic, guiding wanderers toward the crystal sanctuary at the heart of the woods.",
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
    storyContent:
      "Acid rain cascaded down chrome skyscrapers in the sprawling underbelly of sector seven. Deckers gathered in subterranean databanks, bypassing neural firewalls with lightning keystrokes. Every packet intercepted meant survival in the corporate shadow wars. In a city where information was weaponized, the fastest fingers commanded the digital underground.",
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
    storyContent:
      "The research submersible descended into the midnight oceanic trenches where sunlight had never penetrated. Bioluminescent siphonophores drifted past the thick viewport like spectral constellations. Pressure gauges held steady as robotic manipulators gathered mineral samples from the hydrothermal vents. In the crushing silence of the abyss, undiscovered ecosystems thrived in complete defiance of the surface world.",
  },
];
