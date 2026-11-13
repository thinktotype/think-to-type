// Learn Page JavaScript

// Add smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// Add scroll animation for lesson cards
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate__animated', 'animate__fadeInUp');
        }
    });
}, {
    threshold: 0.1
});

// Observe all lesson cards
document.querySelectorAll('.lesson-card').forEach((el) => observer.observe(el));

// Load and update stories progress
function loadStoriesProgress() {
    const completedStories = JSON.parse(localStorage.getItem('completedStories') || '[]');
    const totalStories = 5; // Total number of stories
    const progress = (completedStories.length / totalStories) * 100;
    
    document.getElementById('storiesProgress').style.width = `${progress}%`;
    document.getElementById('storiesProgressText').textContent = `${completedStories.length}/${totalStories} Stories Completed`;
}

// Show story selection modal
function showStorySelection() {
    const completedStories = JSON.parse(localStorage.getItem('completedStories') || '[]');
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-gray-800 p-8 rounded-lg shadow-lg max-w-2xl w-full mx-4">
            <h2 class="text-2xl font-bold mb-6 text-center gradient-text">Choose a Story</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="story-option bg-gray-700 p-4 rounded-lg ${completedStories.includes('enchanted-forest') ? 'border-2 border-green-500' : ''}">
                    <h3 class="text-xl font-bold mb-2">The Enchanted Forest</h3>
                    <p class="text-gray-400 mb-4">A magical journey through a mystical forest, perfect for beginners.</p>
                    <a href="./lessons/story-enchanted-forest.html" class="nav-button inline-block w-full text-center">Start</a>
                </div>
                <div class="story-option bg-gray-700 p-4 rounded-lg ${completedStories.includes('space-adventure') ? 'border-2 border-green-500' : ''}">
                    <h3 class="text-xl font-bold mb-2">Space Adventure</h3>
                    <p class="text-gray-400 mb-4">Explore the cosmos while improving your typing skills.</p>
                    <a href="./lessons/story-space-adventure.html" class="nav-button inline-block w-full text-center">Start</a>
                </div>
                <div class="story-option bg-gray-700 p-4 rounded-lg ${completedStories.includes('ocean-explorer') ? 'border-2 border-green-500' : ''}">
                    <h3 class="text-xl font-bold mb-2">Ocean Explorer</h3>
                    <p class="text-gray-400 mb-4">Dive into the depths of the ocean and master your typing.</p>
                    <a href="./lessons/story-ocean-explorer.html" class="nav-button inline-block w-full text-center">Start</a>
                </div>
                <div class="story-option bg-gray-700 p-4 rounded-lg ${completedStories.includes('time-travel') ? 'border-2 border-green-500' : ''}">
                    <h3 class="text-xl font-bold mb-2">Time Travel Tales</h3>
                    <p class="text-gray-400 mb-4">Journey through different eras while practicing your typing.</p>
                    <a href="./lessons/story-time-travel.html" class="nav-button inline-block w-full text-center">Start</a>
                </div>
                <div class="story-option bg-gray-700 p-4 rounded-lg ${completedStories.includes('mystery-island') ? 'border-2 border-green-500' : ''}">
                    <h3 class="text-xl font-bold mb-2">Mystery Island</h3>
                    <p class="text-gray-400 mb-4">Solve mysteries while improving your typing accuracy.</p>
                    <a href="./lessons/story-mystery-island.html" class="nav-button inline-block w-full text-center">Start</a>
                </div>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="mt-6 w-full bg-gray-600 hover:bg-gray-500 text-white py-2 rounded-lg transition-colors">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
}

// Load progress when page loads
document.addEventListener('DOMContentLoaded', loadStoriesProgress);
