// Results Page JavaScript

// Get data from localStorage
const results = JSON.parse(localStorage.getItem('typingResults')) || {
    wpm: 0,
    accuracy: 0,
    consistency: 0,
    rawSpeed: 0,
    timeTaken: 0,
    charsTyped: 0,
    wordsTyped: 0,
    correctChars: 0,
    incorrectChars: 0,
    incorrectWords: [],
    wpmHistory: [],
    errorHistory: [],
    errorTimestamps: [],
    startTime: 0
};

// Update navigation based on login status
const currentUser = ThinkType.getCurrentUser();
const navLogin = document.getElementById('nav-login');

if (currentUser) {
    navLogin.textContent = currentUser.username;
    navLogin.href = 'profile.html';
}

// Update stats display
document.getElementById('wpm').textContent = Math.round(results.wpm);
document.getElementById('accuracy').textContent = `${Math.round(results.accuracy)}%`;
document.getElementById('consistency').textContent = `${Math.round(results.consistency)}%`;
document.getElementById('raw-speed').textContent = Math.round(results.rawSpeed);
document.getElementById('time-taken').textContent = `${Math.round(results.timeTaken)}s`;
document.getElementById('chars-typed').textContent = results.charsTyped;
document.getElementById('words-typed').textContent = results.wordsTyped;
document.getElementById('correct-chars').textContent = results.correctChars;
document.getElementById('incorrect-chars').textContent = results.incorrectChars;
document.getElementById('incorrect-words').textContent = results.incorrectWords.length;

// Calculate and award XP
let xpEarned = 0;
if (currentUser) {
    // Update user stats and get XP
    const updateResult = ThinkType.updateTypingStats(
        Math.round(results.wpm),
        Math.round(results.accuracy),
        Math.round(results.timeTaken)
    );
    
    if (updateResult.success) {
        xpEarned = updateResult.xpEarned;
        const levelInfo = updateResult.levelInfo;
        
        document.getElementById('xp-earned').textContent = `+${xpEarned} XP`;
        document.getElementById('current-level').textContent = `Level ${levelInfo.level} - ${levelInfo.title}`;
        document.getElementById('xp-progress').textContent = `${levelInfo.currentXP} / ${levelInfo.xpForNextLevel} XP`;
        document.getElementById('total-xp').textContent = levelInfo.currentXP;
        
        // Animate XP bar
        setTimeout(() => {
            document.getElementById('xp-fill').style.width = `${levelInfo.progress}%`;
        }, 100);
        
        // Check for level up (compare with previous state)
        const previousXP = levelInfo.currentXP - xpEarned;
        const previousLevel = ThinkType.getLevelInfo(previousXP);
        if (levelInfo.level > previousLevel.level) {
            document.getElementById('level-up-banner').classList.remove('hidden');
            document.getElementById('new-level').textContent = levelInfo.level;
        }
    }
} else {
    // Guest mode - show estimated XP
    xpEarned = ThinkType.calculateTypingXP(
        Math.round(results.wpm),
        Math.round(results.accuracy),
        Math.round(results.timeTaken)
    );
    document.getElementById('xp-earned').textContent = `+${xpEarned} XP (not saved)`;
    document.getElementById('login-prompt').classList.remove('hidden');
    document.getElementById('xp-fill').style.width = '0%';
}

// WPM Chart
const wpmCtx = document.getElementById('wpmChart').getContext('2d');
new Chart(wpmCtx, {
    type: 'line',
    data: {
        labels: results.wpmHistory.map((_, i) => `${i + 1}s`),
        datasets: [{
            label: 'WPM',
            data: results.wpmHistory,
            borderColor: '#3B82F6',
            tension: 0.4,
            fill: true,
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            pointRadius: 3,
            pointHoverRadius: 5
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: {
                display: true,
                labels: { color: '#9CA3AF' }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                ticks: { color: '#9CA3AF' }
            },
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                ticks: { color: '#9CA3AF' }
            }
        }
    }
});

// Error Chart
const errorCtx = document.getElementById('errorChart').getContext('2d');
new Chart(errorCtx, {
    type: 'doughnut',
    data: {
        labels: ['Correct', 'Incorrect'],
        datasets: [{
            data: [results.correctChars, results.incorrectChars],
            backgroundColor: ['#10B981', '#EF4444'],
            borderWidth: 0
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: {
                display: true,
                position: 'bottom',
                labels: { color: '#9CA3AF' }
            }
        }
    }
});

// Keyboard shortcut
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        window.location.href = 'practice.html';
    }
});
