// Index/Home Page JavaScript
// Animations and interactive features

document.addEventListener('DOMContentLoaded', function() {
    
    // Add smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Add scroll animation for features
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate__animated', 'animate__fadeInUp');
            }
        });
    }, {
        threshold: 0.1
    });

    // Observe all feature cards and sections
    document.querySelectorAll('.feature-card, section').forEach((el) => observer.observe(el));

    // Add typing animation
    const phrases = [
        "Start typing to improve your speed and accuracy...",
        "Learn touch typing with proper finger placement...",
        "Track your progress and see your improvement...",
        "Challenge yourself with typing games..."
    ];
    let currentPhrase = 0;
    const typingElement = document.querySelector('.typing-animation');

    function updateTypingText() {
        if (typingElement) {
            typingElement.style.opacity = '0';
            setTimeout(() => {
                typingElement.textContent = phrases[currentPhrase];
                typingElement.style.opacity = '1';
                currentPhrase = (currentPhrase + 1) % phrases.length;
            }, 500);
        }
    }

    setInterval(updateTypingText, 3000);

    // Add sparkle effect to feature cards
    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const sparkle = document.createElement('div');
            sparkle.className = 'sparkle';
            sparkle.style.left = `${x}px`;
            sparkle.style.top = `${y}px`;

            card.appendChild(sparkle);

            sparkle.animate([
                { transform: 'scale(0) rotate(0deg)', opacity: 0 },
                { transform: 'scale(1) rotate(180deg)', opacity: 1 },
                { transform: 'scale(0) rotate(360deg)', opacity: 0 }
            ], {
                duration: 1000,
                easing: 'ease-out'
            }).onfinish = () => sparkle.remove();
        });
    });

    // Add typing animation for motivational quotes
    const quotes = [
        "The journey of a thousand words begins with a single keystroke.",
        "Practice makes progress. Every keystroke brings you closer to mastery.",
        "Turn practice into play and watch your skills soar.",
        "Your fingers are the wings of your thoughts.",
        "Type with purpose, type with passion.",
        "Speed comes naturally with accuracy.",
        "Every word typed is a step toward excellence.",
        "Master the keyboard, master your potential."
    ];

    let currentQuoteIndex = 0;
    const quoteElements = document.querySelectorAll('.motivational-quote');

    function updateQuotes() {
        quoteElements.forEach(element => {
            element.style.opacity = '0';
            setTimeout(() => {
                element.textContent = quotes[currentQuoteIndex];
                element.style.opacity = '1';
            }, 500);
        });
        currentQuoteIndex = (currentQuoteIndex + 1) % quotes.length;
    }

    setInterval(updateQuotes, 5000);
});

// FAQ Accordion Toggle
function toggleFaq(button) {
    const faqItem = button.parentElement;
    const answer = faqItem.querySelector('.faq-answer');
    const icon = button.querySelector('.faq-icon');
    const isOpen = answer.classList.contains('open');

    // Close all other FAQs
    document.querySelectorAll('.faq-answer').forEach(el => {
        el.classList.remove('open');
        el.style.maxHeight = '0px';
    });
    document.querySelectorAll('.faq-icon').forEach(el => {
        el.classList.remove('open');
        el.textContent = '+';
    });

    // Toggle current FAQ
    if (!isOpen) {
        answer.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        icon.classList.add('open');
        icon.textContent = '×';
    }
}
