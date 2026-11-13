/**
 * Think & Type - Authentication & Gamification Module
 * Handles user auth, XP, levels, and leaderboard data
 */

const ThinkType = {
  // Level thresholds and titles
  levels: [
    { level: 1, xp: 0, title: "Beginner", color: "#9CA3AF" },
    { level: 2, xp: 100, title: "Novice", color: "#10B981" },
    { level: 3, xp: 300, title: "Apprentice", color: "#3B82F6" },
    { level: 4, xp: 600, title: "Skilled", color: "#8B5CF6" },
    { level: 5, xp: 1000, title: "Expert", color: "#F59E0B" },
    { level: 6, xp: 1500, title: "Master", color: "#EF4444" },
    { level: 7, xp: 2500, title: "Champion", color: "#EC4899" },
    { level: 8, xp: 4000, title: "Legend", color: "#14B8A6" },
    { level: 9, xp: 6000, title: "Grandmaster", color: "#F97316" },
    { level: 10, xp: 10000, title: "Typing God", color: "#FFD700" },
  ],

  avatars: [
    "🎯",
    "⚡",
    "🔥",
    "💎",
    "🌟",
    "🎮",
    "🏆",
    "👑",
    "🚀",
    "💪",
    "🎨",
    "🌈",
  ],

  // Get current user from localStorage
  getCurrentUser() {
    const userData = localStorage.getItem("thinktype_user");
    return userData ? JSON.parse(userData) : null;
  },

  // Check if user is logged in
  isLoggedIn() {
    return this.getCurrentUser() !== null;
  },

  // Create new user account
  createUser(username, email, password) {
    if (!username || username.length < 3) {
      return {
        success: false,
        error: "Username must be at least 3 characters",
      };
    }
    if (!email || !email.includes("@")) {
      return { success: false, error: "Invalid email address" };
    }
    if (!password || password.length < 6) {
      return {
        success: false,
        error: "Password must be at least 6 characters",
      };
    }

    // Check if username or email already exists
    const allUsers = this.getAllUsers();
    if (
      allUsers.some((u) => u.username.toLowerCase() === username.toLowerCase())
    ) {
      return { success: false, error: "Username already taken" };
    }
    if (allUsers.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: "Email already registered" };
    }

    const userId =
      "user_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
    const avatar =
      this.avatars[Math.floor(Math.random() * this.avatars.length)];

    const newUser = {
      id: userId,
      username: username,
      email: email,
      password: btoa(password), // Simple encoding (use proper hashing in production)
      avatar: avatar,
      createdAt: new Date().toISOString(),
      stats: {
        totalXP: 0,
        level: 1,
        bestWPM: 0,
        avgAccuracy: 0,
        testsCompleted: 0,
        storiesCompleted: 0,
        gamesPlayed: 0,
        totalTypingTime: 0,
        wpmHistory: [],
        accuracyHistory: [],
      },
      achievements: [],
      lastActive: new Date().toISOString(),
    };

    // Save to users list
    allUsers.push(newUser);
    localStorage.setItem("thinktype_users", JSON.stringify(allUsers));

    // Set as current user
    localStorage.setItem("thinktype_user", JSON.stringify(newUser));

    return { success: true, user: newUser };
  },

  // Login user
  login(emailOrUsername, password) {
    const allUsers = this.getAllUsers();
    const user = allUsers.find(
      (u) =>
        (u.email.toLowerCase() === emailOrUsername.toLowerCase() ||
          u.username.toLowerCase() === emailOrUsername.toLowerCase()) &&
        u.password === btoa(password),
    );

    if (!user) {
      return { success: false, error: "Invalid email/username or password" };
    }

    user.lastActive = new Date().toISOString();
    this.saveUser(user);
    localStorage.setItem("thinktype_user", JSON.stringify(user));

    return { success: true, user: user };
  },

  // Logout user
  logout() {
    localStorage.removeItem("thinktype_user");
  },

  // Get all users
  getAllUsers() {
    const usersData = localStorage.getItem("thinktype_users");
    return usersData ? JSON.parse(usersData) : [];
  },

  // Save user data
  saveUser(user) {
    const allUsers = this.getAllUsers();
    const index = allUsers.findIndex((u) => u.id === user.id);
    if (index >= 0) {
      allUsers[index] = user;
    } else {
      allUsers.push(user);
    }
    localStorage.setItem("thinktype_users", JSON.stringify(allUsers));

    // Update current user if it's the same
    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === user.id) {
      localStorage.setItem("thinktype_user", JSON.stringify(user));
    }
  },

  // Calculate level from XP
  getLevelInfo(xp) {
    let levelData = this.levels[0];
    let nextLevel = this.levels[1];

    for (let i = this.levels.length - 1; i >= 0; i--) {
      if (xp >= this.levels[i].xp) {
        levelData = this.levels[i];
        nextLevel = this.levels[i + 1] || null;
        break;
      }
    }

    const xpForCurrentLevel = levelData.xp;
    const xpForNextLevel = nextLevel ? nextLevel.xp : levelData.xp;
    const progress = nextLevel
      ? ((xp - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100
      : 100;

    return {
      level: levelData.level,
      title: levelData.title,
      color: levelData.color,
      currentXP: xp,
      xpForNextLevel: xpForNextLevel,
      xpNeeded: nextLevel ? xpForNextLevel - xp : 0,
      progress: Math.min(100, progress),
    };
  },

  // Calculate XP from typing test
  calculateTypingXP(wpm, accuracy, timeSeconds) {
    const baseXP = 10;
    const accuracyMultiplier = accuracy / 100;
    const wpmBonus = Math.floor(wpm / 10);
    const timeBonus = Math.floor(timeSeconds / 30);

    return Math.round((baseXP + wpmBonus + timeBonus) * accuracyMultiplier);
  },

  // Calculate XP from story completion
  calculateStoryXP(accuracy) {
    const baseXP = 25;
    return Math.round(baseXP * (accuracy / 100));
  },

  // Calculate XP from game
  calculateGameXP(score) {
    const baseXP = 15;
    return Math.round(baseXP * (score / 100));
  },

  // Award XP to current user
  awardXP(xpAmount, activityType = "practice") {
    const user = this.getCurrentUser();
    if (!user) return { success: false, error: "Not logged in" };

    const oldLevel = this.getLevelInfo(user.stats.totalXP);
    user.stats.totalXP += xpAmount;
    const newLevel = this.getLevelInfo(user.stats.totalXP);
    user.stats.level = newLevel.level;

    this.saveUser(user);

    return {
      success: true,
      xpAwarded: xpAmount,
      totalXP: user.stats.totalXP,
      leveledUp: newLevel.level > oldLevel.level,
      oldLevel: oldLevel,
      newLevel: newLevel,
    };
  },

  // Update user stats after typing test
  updateTypingStats(wpm, accuracy, timeSeconds) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, error: "Not logged in" };

    // Update stats
    user.stats.testsCompleted++;
    user.stats.totalTypingTime += timeSeconds;

    if (wpm > user.stats.bestWPM) {
      user.stats.bestWPM = wpm;
    }

    // Calculate rolling average accuracy
    user.stats.wpmHistory.push(wpm);
    user.stats.accuracyHistory.push(accuracy);
    if (user.stats.wpmHistory.length > 50) user.stats.wpmHistory.shift();
    if (user.stats.accuracyHistory.length > 50)
      user.stats.accuracyHistory.shift();

    user.stats.avgAccuracy = Math.round(
      user.stats.accuracyHistory.reduce((a, b) => a + b, 0) /
        user.stats.accuracyHistory.length,
    );

    user.lastActive = new Date().toISOString();

    // Award XP
    const xp = this.calculateTypingXP(wpm, accuracy, timeSeconds);
    user.stats.totalXP += xp;
    user.stats.level = this.getLevelInfo(user.stats.totalXP).level;

    this.saveUser(user);

    return {
      success: true,
      xpEarned: xp,
      stats: user.stats,
      levelInfo: this.getLevelInfo(user.stats.totalXP),
    };
  },

  // Get leaderboard (top N users by XP)
  getLeaderboard(limit = 15) {
    const allUsers = this.getAllUsers();
    return allUsers
      .sort((a, b) => b.stats.totalXP - a.stats.totalXP)
      .slice(0, limit)
      .map((user, index) => ({
        rank: index + 1,
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        level: user.stats.level,
        levelTitle: this.getLevelInfo(user.stats.totalXP).title,
        levelColor: this.getLevelInfo(user.stats.totalXP).color,
        totalXP: user.stats.totalXP,
        bestWPM: user.stats.bestWPM,
        avgAccuracy: user.stats.avgAccuracy,
        testsCompleted: user.stats.testsCompleted,
      }));
  },

  // Get user's rank
  getUserRank(userId) {
    const allUsers = this.getAllUsers().sort(
      (a, b) => b.stats.totalXP - a.stats.totalXP,
    );
    const index = allUsers.findIndex((u) => u.id === userId);
    return index >= 0 ? index + 1 : null;
  },

  // Get user by ID (for profile viewing)
  getUserById(userId) {
    const allUsers = this.getAllUsers();
    return allUsers.find((u) => u.id === userId) || null;
  },

  // Create demo users for testing
  createDemoUsers() {
    const demoUsers = [
      { username: "SpeedDemon", xp: 8500, wpm: 120, acc: 98 },
      { username: "TypeMaster", xp: 6200, wpm: 105, acc: 96 },
      { username: "KeyboardNinja", xp: 4800, wpm: 95, acc: 94 },
      { username: "SwiftTyper", xp: 3500, wpm: 88, acc: 92 },
      { username: "WordWizard", xp: 2800, wpm: 82, acc: 90 },
      { username: "FlashFingers", xp: 2200, wpm: 78, acc: 88 },
      { username: "TypeRacer", xp: 1800, wpm: 72, acc: 86 },
      { username: "QuickKeys", xp: 1400, wpm: 68, acc: 85 },
      { username: "SpeedWriter", xp: 1000, wpm: 62, acc: 84 },
      { username: "KeyChamp", xp: 700, wpm: 55, acc: 82 },
    ];

    const existing = this.getAllUsers();
    if (existing.length >= 5) return; // Don't create if users exist

    demoUsers.forEach((demo, i) => {
      const user = {
        id: "demo_" + i,
        username: demo.username,
        email: demo.username.toLowerCase() + "@demo.com",
        password: btoa("demo123"),
        avatar: this.avatars[i % this.avatars.length],
        createdAt: new Date(
          Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        stats: {
          totalXP: demo.xp,
          level: this.getLevelInfo(demo.xp).level,
          bestWPM: demo.wpm,
          avgAccuracy: demo.acc,
          testsCompleted: Math.floor(demo.xp / 15),
          storiesCompleted: Math.floor(demo.xp / 100),
          gamesPlayed: Math.floor(demo.xp / 50),
          totalTypingTime: demo.xp * 10,
          wpmHistory: [],
          accuracyHistory: [],
        },
        achievements: [],
        lastActive: new Date().toISOString(),
      };
      existing.push(user);
    });

    localStorage.setItem("thinktype_users", JSON.stringify(existing));
  },
};

// Initialize demo users on load
ThinkType.createDemoUsers();

// Export for use in other scripts
if (typeof module !== "undefined" && module.exports) {
  module.exports = ThinkType;
}
