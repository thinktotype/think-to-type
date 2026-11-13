// Lesson Page JavaScript - Shared across all lessons
// Each lesson page should define a lessonConfig object before including this script

class TypingLesson {
    constructor(config) {
        this.config = {
            id: config.id || 'lesson',
            title: config.title || 'Typing Lesson',
            exercises: config.exercises || ['test'],
            requiredAccuracy: config.requiredAccuracy || 85,
            requiredWPM: config.requiredWPM || 15,
            nextLesson: config.nextLesson || 'basic.html',
            highlightKeys: config.highlightKeys || []
        };

        this.currentExercise = 0;
        this.currentIndex = 0;
        this.startTime = null;
        this.totalChars = 0;
        this.correctChars = 0;
        this.errors = 0;
        this.streak = 0;
        this.bestStreak = 0;

        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.highlightLessonKeys();
        this.initExercise();
        
        // Update total exercises display
        if (this.elements.totalExercises) {
            this.elements.totalExercises.textContent = this.config.exercises.length;
        }
        if (this.elements.totalEx) {
            this.elements.totalEx.textContent = this.config.exercises.length;
        }
    }

    cacheElements() {
        this.elements = {
            typingDisplay: document.getElementById('typingDisplay'),
            hiddenInput: document.getElementById('hiddenInput'),
            wpmDisplay: document.getElementById('wpm'),
            accuracyDisplay: document.getElementById('accuracy'),
            errorsDisplay: document.getElementById('errors'),
            streakDisplay: document.getElementById('streak'),
            progressRing: document.getElementById('progressRing'),
            exerciseNum: document.getElementById('exerciseNum'),
            currentEx: document.getElementById('currentEx'),
            totalExercises: document.getElementById('totalExercises'),
            totalEx: document.getElementById('totalEx'),
            nextBtn: document.getElementById('nextBtn'),
            restartBtn: document.getElementById('restartBtn'),
            completionModal: document.getElementById('completionModal'),
            typingArea: document.getElementById('typingArea'),
            finalWpm: document.getElementById('finalWpm'),
            finalAccuracy: document.getElementById('finalAccuracy'),
            nextLessonLink: document.getElementById('nextLessonLink')
        };
    }

    bindEvents() {
        // Click to focus
        if (this.elements.typingArea) {
            this.elements.typingArea.addEventListener('click', () => {
                if (this.elements.hiddenInput) {
                    this.elements.hiddenInput.focus();
                }
            });
        }

        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // Buttons
        if (this.elements.nextBtn) {
            this.elements.nextBtn.addEventListener('click', () => this.nextExercise());
        }
        if (this.elements.restartBtn) {
            this.elements.restartBtn.addEventListener('click', () => this.restart());
        }

        // Modal close on background click
        if (this.elements.completionModal) {
            this.elements.completionModal.addEventListener('click', (e) => {
                if (e.target === this.elements.completionModal) {
                    this.elements.completionModal.classList.remove('active');
                }
            });
        }
    }

    highlightLessonKeys() {
        this.config.highlightKeys.forEach(key => {
            const keyEl = document.querySelector(`.key[data-key="${key.toLowerCase()}"]`);
            if (keyEl) {
                keyEl.classList.add('highlight');
            }
        });
    }

    initExercise() {
        const text = this.config.exercises[this.currentExercise];
        this.currentIndex = 0;
        this.startTime = null;
        this.totalChars = 0;
        this.correctChars = 0;
        this.errors = 0;
        this.streak = 0;

        // Create character spans
        if (this.elements.typingDisplay) {
            this.elements.typingDisplay.innerHTML = '';
            text.split('').forEach((char, index) => {
                const span = document.createElement('span');
                span.className = index === 0 ? 'char current' : 'char pending';
                span.textContent = char === ' ' ? '\u00A0' : char;
                span.dataset.char = char;
                this.elements.typingDisplay.appendChild(span);
            });
        }

        // Update UI
        if (this.elements.exerciseNum) {
            this.elements.exerciseNum.textContent = this.currentExercise + 1;
        }
        if (this.elements.currentEx) {
            this.elements.currentEx.textContent = this.currentExercise + 1;
        }
        
        this.updateProgress();
        this.updateStats();

        if (this.elements.nextBtn) {
            this.elements.nextBtn.style.display = 'none';
        }
        if (this.elements.hiddenInput) {
            this.elements.hiddenInput.value = '';
            this.elements.hiddenInput.focus();
        }
    }

    updateProgress() {
        const progress = (this.currentExercise / this.config.exercises.length) * 100;
        const circumference = 326.73; // 2 * PI * 52
        const offset = circumference - (progress / 100 * circumference);
        
        if (this.elements.progressRing) {
            this.elements.progressRing.style.strokeDashoffset = offset;
        }
    }

    updateStats() {
        const elapsed = this.startTime ? (Date.now() - this.startTime) / 1000 / 60 : 0;
        const wpm = elapsed > 0 ? Math.round((this.correctChars / 5) / elapsed) : 0;
        const accuracy = this.totalChars > 0 ? Math.round((this.correctChars / this.totalChars) * 100) : 100;

        if (this.elements.wpmDisplay) this.elements.wpmDisplay.textContent = wpm;
        if (this.elements.accuracyDisplay) this.elements.accuracyDisplay.textContent = `${accuracy}%`;
        if (this.elements.errorsDisplay) this.elements.errorsDisplay.textContent = this.errors;
        if (this.elements.streakDisplay) this.elements.streakDisplay.textContent = this.streak;

        this.updateStars(accuracy, wpm);
    }

    updateStars(accuracy, wpm) {
        const stars = [
            document.getElementById('star1'),
            document.getElementById('star2'),
            document.getElementById('star3')
        ];

        stars.forEach(s => { if (s) s.classList.remove('earned'); });

        if (accuracy >= 70 && stars[0]) stars[0].classList.add('earned');
        if (accuracy >= 85 && stars[1]) stars[1].classList.add('earned');
        if (accuracy >= 95 && wpm >= this.config.requiredWPM && stars[2]) stars[2].classList.add('earned');
    }

    handleKeyDown(e) {
        if (e.key.length === 1 || e.key === ' ') {
            e.preventDefault();
            this.handleKeyPress(e.key);
        }

        // Show key press on keyboard
        const keyEl = document.querySelector(`.key[data-key="${e.key.toLowerCase()}"]`);
        if (keyEl) keyEl.classList.add('active');
    }

    handleKeyUp(e) {
        const keyEl = document.querySelector(`.key[data-key="${e.key.toLowerCase()}"]`);
        if (keyEl) keyEl.classList.remove('active');
    }

    handleKeyPress(key) {
        const text = this.config.exercises[this.currentExercise];
        if (this.currentIndex >= text.length) return;

        if (!this.startTime) this.startTime = Date.now();

        const chars = this.elements.typingDisplay.querySelectorAll('.char');
        const expectedChar = chars[this.currentIndex].dataset.char;

        this.totalChars++;

        if (key === expectedChar) {
            chars[this.currentIndex].classList.remove('current', 'pending');
            chars[this.currentIndex].classList.add('correct');
            this.correctChars++;
            this.streak++;
            if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        } else {
            chars[this.currentIndex].classList.remove('current', 'pending');
            chars[this.currentIndex].classList.add('incorrect');
            this.errors++;
            this.streak = 0;
        }

        this.currentIndex++;

        // Move cursor to next char
        if (this.currentIndex < chars.length) {
            chars[this.currentIndex].classList.remove('pending');
            chars[this.currentIndex].classList.add('current');
        }

        // Highlight keyboard
        this.highlightKey(expectedChar, key === expectedChar);

        this.updateStats();

        // Check if exercise complete
        if (this.currentIndex >= chars.length) {
            if (this.currentExercise < this.config.exercises.length - 1) {
                if (this.elements.nextBtn) {
                    this.elements.nextBtn.style.display = 'inline-flex';
                }
            } else {
                this.completeLesson();
            }
        }
    }

    highlightKey(key, correct) {
        const keyEl = document.querySelector(`.key[data-key="${key.toLowerCase()}"]`);
        if (keyEl) {
            keyEl.classList.add(correct ? 'correct' : 'incorrect');
            setTimeout(() => {
                keyEl.classList.remove('correct', 'incorrect');
            }, 200);
        }
    }

    nextExercise() {
        this.currentExercise++;
        this.initExercise();
    }

    restart() {
        this.currentExercise = 0;
        this.initExercise();
    }

    completeLesson() {
        const elapsed = (Date.now() - this.startTime) / 1000 / 60;
        const finalWpm = Math.round((this.correctChars / 5) / elapsed);
        const finalAccuracy = Math.round((this.correctChars / this.totalChars) * 100);

        // Update modal
        if (this.elements.finalWpm) this.elements.finalWpm.textContent = finalWpm;
        if (this.elements.finalAccuracy) this.elements.finalAccuracy.textContent = `${finalAccuracy}%`;
        
        // Update next lesson link
        if (this.elements.nextLessonLink) {
            this.elements.nextLessonLink.href = this.config.nextLesson;
        }

        // Animate stars in modal
        const finalStars = [
            document.getElementById('finalStar1'),
            document.getElementById('finalStar2'),
            document.getElementById('finalStar3')
        ];

        finalStars.forEach(s => { if (s) s.classList.remove('earned'); });
        
        setTimeout(() => {
            if (finalAccuracy >= 70 && finalStars[0]) finalStars[0].classList.add('earned');
        }, 300);
        setTimeout(() => {
            if (finalAccuracy >= 85 && finalStars[1]) finalStars[1].classList.add('earned');
        }, 600);
        setTimeout(() => {
            if (finalAccuracy >= 95 && finalWpm >= this.config.requiredWPM && finalStars[2]) {
                finalStars[2].classList.add('earned');
            }
        }, 900);

        // Save progress
        const starsEarned = (finalAccuracy >= 70 ? 1 : 0) + (finalAccuracy >= 85 ? 1 : 0) + 
                           (finalAccuracy >= 95 && finalWpm >= this.config.requiredWPM ? 1 : 0);

        const progress = JSON.parse(localStorage.getItem('basicCourseProgress') || '{}');
        progress[this.config.id] = true;
        localStorage.setItem('basicCourseProgress', JSON.stringify(progress));

        const typingProgress = JSON.parse(localStorage.getItem('typingProgress') || '{}');
        typingProgress[this.config.id] = starsEarned;
        localStorage.setItem('typingProgress', JSON.stringify(typingProgress));

        // Show modal
        setTimeout(() => {
            if (this.elements.completionModal) {
                this.elements.completionModal.classList.add('active');
            }
        }, 500);
    }
}

// Export for use
window.TypingLesson = TypingLesson;
