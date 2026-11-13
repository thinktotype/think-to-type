// Leaderboard Page JavaScript

function init() {
    const currentUser = ThinkType.getCurrentUser();
    const navLogin = document.getElementById('nav-login');
    
    if (currentUser) {
        navLogin.textContent = currentUser.username;
        navLogin.href = 'profile.html';
        
        // Show user's position
        const yourPosition = document.getElementById('your-position');
        const rank = ThinkType.getUserRank(currentUser.id);
        const levelInfo = ThinkType.getLevelInfo(currentUser.stats.totalXP);
        
        yourPosition.classList.remove('hidden');
        document.getElementById('your-avatar').textContent = currentUser.avatar;
        document.getElementById('your-name').textContent = currentUser.username;
        document.getElementById('your-level').textContent = `${levelInfo.title} - Level ${levelInfo.level}`;
        document.getElementById('your-rank').textContent = rank ? `#${rank}` : '-';
        document.getElementById('your-xp').textContent = `${currentUser.stats.totalXP} XP`;
    }

    // Load leaderboard
    loadLeaderboard();
}

function loadLeaderboard() {
    const leaderboard = ThinkType.getLeaderboard(15);
    const container = document.getElementById('leaderboard-body');
    const currentUser = ThinkType.getCurrentUser();
    
    container.innerHTML = '';
    
    if (leaderboard.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-400">
                No players yet. Be the first to join!
            </div>
        `;
        return;
    }

    leaderboard.forEach(player => {
        const isCurrentUser = currentUser && currentUser.id === player.id;
        const rankClass = player.rank <= 3 ? `rank-${player.rank}` : 'rank-default';
        
        const row = document.createElement('div');
        row.className = `leaderboard-row ${isCurrentUser ? 'current-user' : ''}`;
        row.onclick = () => showProfile(player.id);
        
        row.innerHTML = `
            <div>
                <div class="rank-badge ${rankClass}">
                    ${player.rank <= 3 ? ['🥇', '🥈', '🥉'][player.rank - 1] : player.rank}
                </div>
            </div>
            <div class="avatar">${player.avatar}</div>
            <div>
                <div class="font-bold">${player.username}</div>
                <span class="level-pill" style="background: ${player.levelColor}20; color: ${player.levelColor}">
                    Lv.${player.level} ${player.levelTitle}
                </span>
            </div>
            <div class="text-center font-bold text-green-400">${player.bestWPM}</div>
            <div class="text-center text-yellow-400 hide-mobile">${player.avgAccuracy}%</div>
            <div class="text-right font-bold">${player.totalXP.toLocaleString()} XP</div>
        `;
        
        container.appendChild(row);
    });
}

function showProfile(userId) {
    const user = ThinkType.getUserById(userId);
    if (!user) return;

    const levelInfo = ThinkType.getLevelInfo(user.stats.totalXP);
    const rank = ThinkType.getUserRank(userId);

    document.getElementById('modal-avatar').textContent = user.avatar;
    document.getElementById('modal-name').textContent = user.username;
    document.getElementById('modal-level').textContent = `Level ${levelInfo.level} - ${levelInfo.title}`;
    document.getElementById('modal-level').style.backgroundColor = levelInfo.color + '20';
    document.getElementById('modal-level').style.color = levelInfo.color;
    document.getElementById('modal-rank').textContent = `#${rank}`;
    document.getElementById('modal-xp').textContent = user.stats.totalXP.toLocaleString();
    document.getElementById('modal-wpm').textContent = user.stats.bestWPM;
    document.getElementById('modal-accuracy').textContent = `${user.stats.avgAccuracy}%`;
    document.getElementById('modal-tests').textContent = user.stats.testsCompleted;

    document.getElementById('profile-modal').classList.add('active');
}

function closeModal() {
    document.getElementById('profile-modal').classList.remove('active');
}

// Close modal on overlay click
document.getElementById('profile-modal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('profile-modal')) {
        closeModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

init();
