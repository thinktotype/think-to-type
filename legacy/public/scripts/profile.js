// Profile Page JavaScript

function init() {
    const user = ThinkType.getCurrentUser();
    const navUser = document.getElementById('nav-user');
    
    if (!user) {
        document.getElementById('login-prompt').classList.remove('hidden');
        document.getElementById('profile-section').classList.add('hidden');
        navUser.textContent = 'Login';
        navUser.href = 'login.html';
        navUser.onclick = () => window.location.href = 'login.html';
        return;
    }

    document.getElementById('login-prompt').classList.add('hidden');
    document.getElementById('profile-section').classList.remove('hidden');
    navUser.textContent = user.username;
    navUser.onclick = () => {};

    // Populate profile data
    const levelInfo = ThinkType.getLevelInfo(user.stats.totalXP);
    const rank = ThinkType.getUserRank(user.id);

    document.getElementById('user-avatar').textContent = user.avatar;
    document.getElementById('user-name').textContent = user.username;
    document.getElementById('level-badge').style.backgroundColor = levelInfo.color + '20';
    document.getElementById('level-badge').style.color = levelInfo.color;
    document.getElementById('level-badge').style.border = `2px solid ${levelInfo.color}`;
    document.getElementById('level-title').textContent = `Level ${levelInfo.level} - ${levelInfo.title}`;
    
    document.getElementById('xp-current').textContent = `${user.stats.totalXP} XP`;
    document.getElementById('xp-next').textContent = levelInfo.xpNeeded > 0 ? `Next: ${levelInfo.xpForNextLevel} XP` : 'MAX LEVEL';
    document.getElementById('xp-fill').style.width = `${levelInfo.progress}%`;
    
    document.getElementById('member-since').textContent = `Member since: ${new Date(user.createdAt).toLocaleDateString()}`;
    document.getElementById('user-rank').textContent = rank ? `#${rank}` : '-';

    // Stats
    document.getElementById('stat-wpm').textContent = user.stats.bestWPM;
    document.getElementById('stat-accuracy').textContent = `${user.stats.avgAccuracy}%`;
    document.getElementById('stat-tests').textContent = user.stats.testsCompleted;
    
    const hours = Math.floor(user.stats.totalTypingTime / 3600);
    const minutes = Math.floor((user.stats.totalTypingTime % 3600) / 60);
    document.getElementById('stat-time').textContent = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

    // XP Summary
    document.getElementById('total-xp').textContent = user.stats.totalXP;
    document.getElementById('xp-to-next').textContent = levelInfo.xpNeeded;
    document.getElementById('current-level').textContent = levelInfo.level;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        ThinkType.logout();
        window.location.href = 'index.html';
    }
}

init();
