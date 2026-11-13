// Practice Page JavaScript
// Typing Practice Functionality

const textsWithPunctuation = {
    easy: [
        "The cat sat on the mat. A dog ran by. The sun is bright today. Birds sing in the trees. I like to play games.",
        "Hello, how are you? I am fine, thanks! The weather is nice. Let's go for a walk. It will be fun!",
        "One, two, three, four, five. Counting is easy! A, B, C, D, E. Learning letters is great. Keep practicing!",
        "My name is Alex. I love typing! Practice makes perfect. Try your best. You can do it!",
        "Good morning! Have a nice day. The coffee is hot. Read a good book. Sleep well tonight."
    ],
    medium: [
        "The development of artificial intelligence has revolutionized numerous industries, from healthcare to transportation. Machine learning algorithms can now predict diseases, optimize traffic flow, and even compose music.",
        "Climate change represents one of the most pressing challenges of our time. Rising global temperatures are causing more frequent and severe weather events, threatening ecosystems and human communities worldwide.",
        "The human brain is an incredibly complex organ, containing approximately 86 billion neurons that form trillions of connections. These neural networks enable everything from basic motor functions to complex cognitive processes.",
        "The internet has transformed how we communicate, work, and access information. Social media platforms connect billions of people worldwide, while cloud computing enables remote collaboration and data storage.",
        "Space exploration continues to captivate human imagination and drive scientific discovery. Modern telescopes reveal distant galaxies and exoplanets, while space probes explore our solar system."
    ],
    hard: [
        "The intersection of quantum computing (Qubits) and AI represents a paradigm shift in computational capabilities. Quantum algorithms, leveraging superposition & entanglement, can solve complex problems. Error rates: 0.001%.",
        "Modern cryptography uses RSA-2048, AES-256, and SHA-3 algorithms. Security protocols implement 2FA, OAuth2.0, and JWT tokens. API endpoints: /v1/auth, /v2/users, /v3/data. Response codes: 200, 401, 403, 500.",
        "The human genome contains 3.2 billion base pairs. DNA sequencing costs dropped from $100M to $1K. CRISPR-Cas9 enables precise gene editing. Mutation rates: 1 in 10^9 bases. Protein folding: AlphaFold2 accuracy >90%.",
        "Renewable energy systems: Solar PV efficiency 22%, Wind turbines 45%, Battery storage 90%. Grid integration requires smart meters, IoT sensors, and real-time monitoring. Carbon reduction targets: 50% by 2030, 100% by 2050.",
        "Neural networks process data through layers (input:784, hidden:128, output:10). Training uses backpropagation, gradient descent, and learning rates of 0.001. Model accuracy: 98.5% on MNIST, 95% on CIFAR-10."
    ]
};

const textsWithoutPunctuation = {
    easy: [
        "cat dog run jump play happy sun moon star fish bird tree flower grass sky blue red green yellow pink white",
        "the quick brown fox jumps over the lazy dog simple words make typing fun and easy to learn keep going",
        "my name is john i like to play games the sun is bright today birds sing in trees flowers bloom",
        "one two three four five six seven eight nine ten counting numbers is fun to type keep practicing",
        "a e i o u are vowels b c d f g are consonants learning letters helps with typing try again"
    ],
    medium: [
        "the development of artificial intelligence has revolutionized numerous industries from healthcare to transportation machine learning algorithms can now predict diseases optimize traffic flow and even compose music",
        "climate change represents one of the most pressing challenges of our time rising global temperatures are causing more frequent and severe weather events threatening ecosystems and human communities worldwide",
        "the human brain is an incredibly complex organ containing approximately eighty six billion neurons that form trillions of connections these neural networks enable everything from basic motor functions to complex cognitive processes",
        "the internet has transformed how we communicate work and access information social media platforms connect billions of people worldwide while cloud computing enables remote collaboration and data storage",
        "space exploration continues to captivate human imagination and drive scientific discovery modern telescopes reveal distant galaxies and exoplanets while space probes explore our solar system"
    ],
    hard: [
        "The intersection of quantum computing (Qubits) and AI represents a paradigm shift in computational capabilities. Quantum algorithms, leveraging superposition & entanglement, can solve complex problems. Error rates: 0.001%.",
        "Modern cryptography uses RSA-2048, AES-256, and SHA-3 algorithms. Security protocols implement 2FA, OAuth2.0, and JWT tokens. API endpoints: /v1/auth, /v2/users, /v3/data. Response codes: 200, 401, 403, 500.",
        "The human genome contains 3.2 billion base pairs. DNA sequencing costs dropped from $100M to $1K. CRISPR-Cas9 enables precise gene editing. Mutation rates: 1 in 10^9 bases. Protein folding: AlphaFold2 accuracy >90%.",
        "Renewable energy systems: Solar PV efficiency 22%, Wind turbines 45%, Battery storage 90%. Grid integration requires smart meters, IoT sensors, and real-time monitoring. Carbon reduction targets: 50% by 2030, 100% by 2050.",
        "Neural networks process data through layers (input:784, hidden:128, output:10). Training uses backpropagation, gradient descent, and learning rates of 0.001. Model accuracy: 98.5% on MNIST, 95% on CIFAR-10."
    ]
};

let currentText = '';
let currentIndex = 0;
let startTime = null;
let timer = null;
let timeLeft = 60;
let isTyping = false;
let incorrectWords = new Set();
let wpmHistory = [];
let lastUpdateTime = null;
let totalKeystrokes = 0;
let correctKeystrokes = 0;
let allowBackspace = true;
let errorTimestamps = [];
let includePunctuation = true;
let charElements = [];

const typingArea = document.getElementById('typing-area');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const timerDisplay = document.getElementById('timer');
const difficultySelect = document.getElementById('difficulty');
const timerSelect = document.getElementById('timer-select');
const customTimerInput = document.getElementById('custom-timer');
const newTextButton = document.getElementById('newText');
const resultsDiv = document.getElementById('results');
const incorrectWordsDiv = document.getElementById('incorrect-words');
const punctuationToggle = document.getElementById('punctuation-toggle');
const punctuationContainer = document.getElementById('punctuation-container');

// Load saved preferences
const savedTimer = localStorage.getItem('selectedTimer') || '60';
const savedPunctuation = localStorage.getItem('includePunctuation');
includePunctuation = savedPunctuation === null ? true : savedPunctuation === 'true';

if (includePunctuation) {
    punctuationToggle.classList.add('active');
}

if (savedTimer === 'custom') {
    timerSelect.value = 'custom';
    customTimerInput.classList.add('active');
    customTimerInput.value = localStorage.getItem('customTimerValue') || '60';
    timeLeft = parseInt(customTimerInput.value);
} else {
    timerSelect.value = savedTimer;
    timeLeft = parseInt(savedTimer);
}
timerDisplay.textContent = `${timeLeft}s`;

function getRandomText(difficulty) {
    const texts = includePunctuation ? textsWithPunctuation : textsWithoutPunctuation;
    const textArray = texts[difficulty];
    return textArray[Math.floor(Math.random() * textArray.length)];
}

function displayText(text) {
    typingArea.innerHTML = '';
    charElements = [];
    
    // Split text into words and wrap each word in a container
    const words = text.split(' ');
    
    words.forEach((word, wordIndex) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'word';
        
        // Add each character
        for (let i = 0; i < word.length; i++) {
            const charSpan = document.createElement('span');
            charSpan.className = 'char';
            charSpan.textContent = word[i];
            charSpan.dataset.index = charElements.length;
            charElements.push(charSpan);
            wordSpan.appendChild(charSpan);
        }
        
        typingArea.appendChild(wordSpan);
        
        // Add space after word (except last word)
        if (wordIndex < words.length - 1) {
            const spaceSpan = document.createElement('span');
            spaceSpan.className = 'char';
            spaceSpan.textContent = ' ';
            spaceSpan.dataset.index = charElements.length;
            charElements.push(spaceSpan);
            typingArea.appendChild(spaceSpan);
        }
    });
    
    // Add cursor
    updateCursor();
}

function updateCursor() {
    // Remove existing cursor
    const existingCursor = typingArea.querySelector('.cursor');
    if (existingCursor) {
        existingCursor.remove();
    }
    
    // Remove current-char class from all
    charElements.forEach(el => el.classList.remove('current-char'));
    
    // Add cursor before current character
    if (currentIndex < charElements.length) {
        const currentChar = charElements[currentIndex];
        currentChar.classList.add('current-char');
        
        const cursor = document.createElement('span');
        cursor.className = 'cursor';
        currentChar.parentNode.insertBefore(cursor, currentChar);
    } else {
        // Cursor at end
        const cursor = document.createElement('span');
        cursor.className = 'cursor';
        typingArea.appendChild(cursor);
    }
}

function appendNewText() {
    const newText = getRandomText(difficultySelect.value);
    const oldLength = currentText.length;
    currentText += ' ' + newText;
    
    // Add space
    const spaceSpan = document.createElement('span');
    spaceSpan.className = 'char';
    spaceSpan.textContent = ' ';
    spaceSpan.dataset.index = charElements.length;
    charElements.push(spaceSpan);
    typingArea.appendChild(spaceSpan);
    
    // Add new words
    const words = newText.split(' ');
    words.forEach((word, wordIndex) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'word';
        
        for (let i = 0; i < word.length; i++) {
            const charSpan = document.createElement('span');
            charSpan.className = 'char';
            charSpan.textContent = word[i];
            charSpan.dataset.index = charElements.length;
            charElements.push(charSpan);
            wordSpan.appendChild(charSpan);
        }
        
        typingArea.appendChild(wordSpan);
        
        if (wordIndex < words.length - 1) {
            const spaceSpan = document.createElement('span');
            spaceSpan.className = 'char';
            spaceSpan.textContent = ' ';
            spaceSpan.dataset.index = charElements.length;
            charElements.push(spaceSpan);
            typingArea.appendChild(spaceSpan);
        }
    });
    
    updateCursor();
}

function updateStats() {
    if (!startTime) return;
    
    const currentTime = Date.now();
    const timeElapsed = (currentTime - startTime) / 1000 / 60; // in minutes
    
    // Calculate WPM based on correct characters (standard: 5 chars = 1 word)
    const currentWpm = timeElapsed > 0 ? Math.round((correctKeystrokes / 5) / timeElapsed) : 0;
    
    // Update WPM history every second
    if (!lastUpdateTime || currentTime - lastUpdateTime >= 1000) {
        wpmHistory.push(currentWpm);
        lastUpdateTime = currentTime;
    }
    
    // Calculate accuracy
    const accuracy = totalKeystrokes > 0 ? Math.round((correctKeystrokes / totalKeystrokes) * 100) : 100;
    
    wpmDisplay.textContent = currentWpm;
    accuracyDisplay.textContent = `${accuracy}%`;
}

function startTimer() {
    timer = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = `${timeLeft}s`;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            typingArea.blur();
            showResults();
        }
    }, 1000);
}

function showResults() {
    const currentTime = Date.now();
    const timeElapsed = (currentTime - startTime) / 1000;
    const wpm = Math.round((correctKeystrokes / 5) / (timeElapsed / 60));
    const rawSpeed = Math.round((totalKeystrokes / timeElapsed) * 60);
    const accuracy = totalKeystrokes > 0 ? (correctKeystrokes / totalKeystrokes) * 100 : 100;
    
    // Calculate consistency
    const mean = wpmHistory.length > 0 ? wpmHistory.reduce((a, b) => a + b, 0) / wpmHistory.length : 0;
    const variance = wpmHistory.length > 0 ? wpmHistory.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / wpmHistory.length : 0;
    const stdDev = Math.sqrt(variance);
    const consistency = mean > 0 ? Math.max(0, Math.round(100 - (stdDev / mean * 100))) : 0;

    const results = {
        wpm,
        accuracy,
        consistency,
        rawSpeed,
        timeTaken: timeElapsed,
        charsTyped: currentIndex,
        wordsTyped: Math.round(currentIndex / 5),
        correctChars: correctKeystrokes,
        incorrectChars: totalKeystrokes - correctKeystrokes,
        incorrectWords: Array.from(incorrectWords),
        wpmHistory,
        errorHistory: Array.from(incorrectWords).length,
        totalKeystrokes,
        correctKeystrokes,
        errorTimestamps,
        startTime
    };
    
    localStorage.setItem('typingResults', JSON.stringify(results));
    window.location.href = 'results.html';
}

function resetPractice() {
    clearInterval(timer);
    
    currentText = getRandomText(difficultySelect.value);
    currentIndex = 0;
    startTime = null;
    
    // Get timer value
    if (timerSelect.value === 'custom') {
        timeLeft = parseInt(customTimerInput.value) || 60;
    } else {
        timeLeft = parseInt(timerSelect.value) || 60;
    }
    
    isTyping = false;
    timerDisplay.textContent = `${timeLeft}s`;
    wpmDisplay.textContent = '0';
    accuracyDisplay.textContent = '100%';
    
    displayText(currentText);
    
    incorrectWords.clear();
    resultsDiv.classList.add('hidden');
    wpmHistory = [];
    lastUpdateTime = null;
    totalKeystrokes = 0;
    correctKeystrokes = 0;
    errorTimestamps = [];
    
    typingArea.focus();
}

// Handle punctuation toggle
punctuationToggle.addEventListener('click', () => {
    includePunctuation = !includePunctuation;
    punctuationToggle.classList.toggle('active', includePunctuation);
    localStorage.setItem('includePunctuation', includePunctuation);
    resetPractice();
});

// Show/hide punctuation option based on difficulty
function updatePunctuationVisibility() {
    if (difficultySelect.value === 'hard') {
        punctuationContainer.style.display = 'none';
        includePunctuation = true; // Hard mode always has punctuation
    } else {
        punctuationContainer.style.display = 'flex';
    }
}

// Click to focus
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'OPTION' || e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') {
        return;
    }
    if (e.target.closest('.container')) {
        typingArea.focus();
    }
});

typingArea.addEventListener('mousedown', (e) => {
    e.preventDefault();
    typingArea.focus();
});

// Timer select handling
timerSelect.addEventListener('change', (e) => {
    if (e.target.value === 'custom') {
        customTimerInput.classList.add('active');
        customTimerInput.focus();
        localStorage.setItem('selectedTimer', 'custom');
    } else {
        customTimerInput.classList.remove('active');
        timeLeft = parseInt(e.target.value);
        timerDisplay.textContent = `${timeLeft}s`;
        localStorage.setItem('selectedTimer', e.target.value);
    }
});

customTimerInput.addEventListener('input', (e) => {
    const value = parseInt(e.target.value);
    if (value > 0 && value <= 3600) {
        timeLeft = value;
        timerDisplay.textContent = `${timeLeft}s`;
        localStorage.setItem('customTimerValue', value);
    }
});

// Main typing handler - using keydown for better response
typingArea.addEventListener('keydown', (e) => {
    // Ignore modifier keys alone
    if (e.key === 'Control' || e.key === 'Alt' || e.key === 'Shift' || e.key === 'Meta') {
        return;
    }
    
    // Handle backspace
    if (e.key === 'Backspace' && allowBackspace) {
        e.preventDefault();
        if (currentIndex > 0) {
            currentIndex--;
            const charEl = charElements[currentIndex];
            if (charEl) {
                charEl.classList.remove('correct', 'incorrect', 'typed');
            }
            updateCursor();
        }
        return;
    }
    
    // Prevent backspace in hard mode
    if (e.key === 'Backspace' && !allowBackspace) {
        e.preventDefault();
        return;
    }
    
    // Ignore other special keys
    if (e.key.length > 1 && e.key !== 'Backspace') {
        return;
    }
    
    e.preventDefault();
    
    // Start timer on first keystroke
    if (!isTyping) {
        isTyping = true;
        startTime = Date.now();
        lastUpdateTime = startTime;
        startTimer();
    }
    
    // Process the typed character
    if (currentIndex < charElements.length) {
        totalKeystrokes++;
        
        const charEl = charElements[currentIndex];
        const expectedChar = currentText[currentIndex];
        const typedChar = e.key;
        
        if (typedChar === expectedChar) {
            charEl.classList.add('correct');
            charEl.classList.remove('incorrect');
            correctKeystrokes++;
        } else {
            charEl.classList.add('incorrect');
            charEl.classList.remove('correct');
            errorTimestamps.push(Date.now());
            
            // Track incorrect words
            const textBefore = currentText.substring(0, currentIndex);
            const textAfter = currentText.substring(currentIndex);
            const wordStart = textBefore.lastIndexOf(' ') + 1;
            const wordEnd = textAfter.indexOf(' ');
            const word = currentText.slice(wordStart, wordEnd === -1 ? currentText.length : currentIndex + wordEnd);
            incorrectWords.add(word.trim());
        }
        
        currentIndex++;
        updateCursor();
        updateStats();
        
        // Auto-scroll to keep current position visible
        if (currentIndex < charElements.length) {
            charElements[currentIndex].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        
        // Append more text if running low
        if (currentIndex > currentText.length - 50) {
            appendNewText();
        }
    }
});

newTextButton.addEventListener('click', resetPractice);

difficultySelect.addEventListener('change', (e) => {
    allowBackspace = e.target.value !== 'hard';
    updatePunctuationVisibility();
    resetPractice();
});

// Caps Lock Detection
const capsWarning = document.getElementById('caps-warning');

function checkCapsLock(e) {
    const isCapsLock = e.getModifierState && e.getModifierState('CapsLock');
    if (isCapsLock) {
        capsWarning.classList.remove('hidden');
    } else {
        capsWarning.classList.add('hidden');
    }
}

// Check caps lock on any key press
document.addEventListener('keydown', checkCapsLock);
document.addEventListener('keyup', checkCapsLock);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape to restart with same text
    if (e.key === 'Escape') {
        e.preventDefault();
        // Reset without changing text
        clearInterval(timer);
        currentIndex = 0;
        startTime = null;
        if (timerSelect.value === 'custom') {
            timeLeft = parseInt(customTimerInput.value) || 60;
        } else {
            timeLeft = parseInt(timerSelect.value) || 60;
        }
        isTyping = false;
        timerDisplay.textContent = `${timeLeft}s`;
        wpmDisplay.textContent = '0';
        accuracyDisplay.textContent = '100%';
        displayText(currentText);
        incorrectWords.clear();
        resultsDiv.classList.add('hidden');
        wpmHistory = [];
        lastUpdateTime = null;
        totalKeystrokes = 0;
        correctKeystrokes = 0;
        errorTimestamps = [];
        typingArea.focus();
        return;
    }
    // Ctrl+N to get new text
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        resetPractice(); // This gets new random text
        return;
    }
});

// Auto-focus: Start typing anywhere on the page
document.addEventListener('keydown', (e) => {
    // Ignore if typing in form elements
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
        return;
    }
    // Ignore modifier keys and special keys
    if (e.ctrlKey || e.altKey || e.metaKey || e.key.length > 1) {
        return;
    }
    // Focus typing area and let the keystroke through
    if (document.activeElement !== typingArea) {
        typingArea.focus();
    }
});

// Initialize
allowBackspace = difficultySelect.value !== 'hard';
updatePunctuationVisibility();
resetPractice();
typingArea.focus();
