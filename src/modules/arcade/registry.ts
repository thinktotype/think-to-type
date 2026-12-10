export type ArcadeCategory = "Reflex" | "Speed" | "Action" | "Puzzle" | "Numbers";
export type ArcadeDifficulty = "Easy" | "Medium" | "Hard";

export interface ArcadeGameInfo {
  slug: string;
  title: string;
  iconName: "Swords" | "Gauge" | "Rocket" | "Brain" | "Binary" | "Gamepad2";
  category: ArcadeCategory;
  difficulty: ArcadeDifficulty;
  stars: number;
  desc: string;
  skills: string;
  badgeColor: string;
}

export const ARCADE_GAMES: ArcadeGameInfo[] = [
  {
    slug: "typing-ninja",
    title: "Typing Ninja",
    iconName: "Swords",
    category: "Reflex",
    difficulty: "Hard",
    stars: 5,
    desc: "Slice falling words with katana speed before they strike the ground. Chain unbroken combos for massive point multipliers.",
    skills: "Reaction Speed • Combo Multipliers • Reflex",
    badgeColor: "text-red-400 border-red-500/30 bg-red-500/10",
  },
  {
    slug: "word-race",
    title: "Word Race",
    iconName: "Gauge",
    category: "Speed",
    difficulty: "Medium",
    stars: 5,
    desc: "Compete in high-velocity 4-lane circuit races against AI drivers (Nova, Cipher, and Apex). First across the finish line takes the gold trophy.",
    skills: "Sustained WPM • Precision Pacing • Racing Telemetry",
    badgeColor: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  },
  {
    slug: "asteroid-defense",
    title: "Asteroid Defense",
    iconName: "Rocket",
    category: "Action",
    difficulty: "Medium",
    stars: 5,
    desc: "Defend your orbital planetary station from incoming meteorites. Swivel your laser turret and disintegrate threats before shield breach.",
    skills: "Target Acquisition • Laser Cannon • Wave Defense",
    badgeColor: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  {
    slug: "word-puzzle",
    title: "Word Puzzle",
    iconName: "Brain",
    category: "Puzzle",
    difficulty: "Easy",
    stars: 4,
    desc: "Decipher scrambled cybernetic anagrams with tactical intelligence hints. Stack streaks before the 60-second timer expires.",
    skills: "Anagram Solving • Vocabulary • Speed Deciphering",
    badgeColor: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  {
    slug: "number-game",
    title: "Number Matrix",
    iconName: "Binary",
    category: "Numbers",
    difficulty: "Medium",
    stars: 4,
    desc: "Descend into the numerical code matrix. Train rapid numpad and top-row number keys against descending digit streams.",
    skills: "Numpad Velocity • Numerical Accuracy • PIN Entry",
    badgeColor: "text-cyan-400 border-cyan-500/30 bg-cyan-500/10",
  },
];

export function getArcadeGameBySlug(slug: string): ArcadeGameInfo | undefined {
  return ARCADE_GAMES.find((game) => game.slug === slug);
}

export function isImmersiveArcadePath(pathname: string): boolean {
  const gameMatch = pathname.match(/^\/games\/([^/]+)$/);
  return Boolean(gameMatch && getArcadeGameBySlug(gameMatch[1]));
}
