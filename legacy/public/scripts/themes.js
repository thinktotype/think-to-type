// Theme System for Think & Type
const ThinkTypeThemes = {
    themes: {
        dark: {
            name: 'Dark',
            icon: '🌙',
            colors: {
                bgPrimary: '#1a1a1a',
                bgSecondary: '#2d3748',
                bgTertiary: '#1f2937',
                textPrimary: '#ffffff',
                textSecondary: '#9ca3af',
                accent: '#3B82F6',
                accentSecondary: '#8B5CF6',
                cardBg: 'rgba(45, 55, 72, 0.6)',
                navBg: 'rgba(17, 24, 39, 0.9)'
            }
        },
        light: {
            name: 'Light',
            icon: '☀️',
            colors: {
                bgPrimary: '#f3f4f6',
                bgSecondary: '#ffffff',
                bgTertiary: '#e5e7eb',
                textPrimary: '#1f2937',
                textSecondary: '#6b7280',
                accent: '#3B82F6',
                accentSecondary: '#8B5CF6',
                cardBg: 'rgba(255, 255, 255, 0.9)',
                navBg: 'rgba(255, 255, 255, 0.95)'
            }
        },
        ocean: {
            name: 'Ocean',
            icon: '🌊',
            colors: {
                bgPrimary: '#0c1929',
                bgSecondary: '#1a3a5c',
                bgTertiary: '#0f2744',
                textPrimary: '#e0f2fe',
                textSecondary: '#7dd3fc',
                accent: '#0ea5e9',
                accentSecondary: '#06b6d4',
                cardBg: 'rgba(26, 58, 92, 0.7)',
                navBg: 'rgba(12, 25, 41, 0.95)'
            }
        },
        forest: {
            name: 'Forest',
            icon: '🌲',
            colors: {
                bgPrimary: '#0f1f0f',
                bgSecondary: '#1a3a1a',
                bgTertiary: '#152815',
                textPrimary: '#d1fae5',
                textSecondary: '#6ee7b7',
                accent: '#10b981',
                accentSecondary: '#34d399',
                cardBg: 'rgba(26, 58, 26, 0.7)',
                navBg: 'rgba(15, 31, 15, 0.95)'
            }
        },
        sunset: {
            name: 'Sunset',
            icon: '🌅',
            colors: {
                bgPrimary: '#1f1318',
                bgSecondary: '#3d1f2a',
                bgTertiary: '#2d1720',
                textPrimary: '#fce7f3',
                textSecondary: '#f9a8d4',
                accent: '#f43f5e',
                accentSecondary: '#ec4899',
                cardBg: 'rgba(61, 31, 42, 0.7)',
                navBg: 'rgba(31, 19, 24, 0.95)'
            }
        },
        purple: {
            name: 'Purple',
            icon: '💜',
            colors: {
                bgPrimary: '#1a1025',
                bgSecondary: '#2d1f3d',
                bgTertiary: '#231530',
                textPrimary: '#f3e8ff',
                textSecondary: '#c4b5fd',
                accent: '#8b5cf6',
                accentSecondary: '#a78bfa',
                cardBg: 'rgba(45, 31, 61, 0.7)',
                navBg: 'rgba(26, 16, 37, 0.95)'
            }
        },
        sepia: {
            name: 'Sepia',
            icon: '📜',
            colors: {
                bgPrimary: '#f5f0e6',
                bgSecondary: '#ebe3d3',
                bgTertiary: '#ddd5c3',
                textPrimary: '#44403c',
                textSecondary: '#78716c',
                accent: '#b45309',
                accentSecondary: '#d97706',
                cardBg: 'rgba(235, 227, 211, 0.9)',
                navBg: 'rgba(245, 240, 230, 0.95)'
            }
        },
        midnight: {
            name: 'Midnight',
            icon: '✨',
            colors: {
                bgPrimary: '#020617',
                bgSecondary: '#0f172a',
                bgTertiary: '#1e293b',
                textPrimary: '#f1f5f9',
                textSecondary: '#94a3b8',
                accent: '#6366f1',
                accentSecondary: '#818cf8',
                cardBg: 'rgba(15, 23, 42, 0.8)',
                navBg: 'rgba(2, 6, 23, 0.95)'
            }
        }
    },

    currentTheme: 'dark',

    init() {
        // Load saved theme
        const savedTheme = localStorage.getItem('thinktype-theme');
        if (savedTheme && this.themes[savedTheme]) {
            this.currentTheme = savedTheme;
        }
        this.applyTheme(this.currentTheme);
        this.createThemeSelector();
    },

    applyTheme(themeName) {
        const theme = this.themes[themeName];
        if (!theme) return;

        this.currentTheme = themeName;
        localStorage.setItem('thinktype-theme', themeName);

        const root = document.documentElement;
        const colors = theme.colors;

        // Apply CSS variables
        root.style.setProperty('--bg-primary', colors.bgPrimary);
        root.style.setProperty('--bg-secondary', colors.bgSecondary);
        root.style.setProperty('--bg-tertiary', colors.bgTertiary);
        root.style.setProperty('--text-primary', colors.textPrimary);
        root.style.setProperty('--text-secondary', colors.textSecondary);
        root.style.setProperty('--accent', colors.accent);
        root.style.setProperty('--accent-secondary', colors.accentSecondary);
        root.style.setProperty('--card-bg', colors.cardBg);
        root.style.setProperty('--nav-bg', colors.navBg);

        // Apply to body
        document.body.style.background = `linear-gradient(135deg, ${colors.bgPrimary} 0%, ${colors.bgSecondary} 50%, ${colors.bgTertiary} 100%)`;
        document.body.style.color = colors.textPrimary;

        // Apply to navigation
        document.querySelectorAll('nav').forEach(nav => {
            nav.style.backgroundColor = colors.navBg;
            nav.style.borderColor = colors.bgTertiary;
        });

        // Apply to nav links (non-button links)
        document.querySelectorAll('nav a:not(.nav-button):not([class*="btn"])').forEach(link => {
            link.style.color = colors.textPrimary;
        });

        // Apply to footer
        document.querySelectorAll('footer').forEach(footer => {
            footer.style.backgroundColor = colors.bgPrimary;
            footer.style.borderColor = colors.bgTertiary;
            footer.style.color = colors.textSecondary;
        });

        // Apply to cards and card-like elements
        document.querySelectorAll('.feature-card, .game-card, .faq-item, [class*="card"]').forEach(card => {
            card.style.backgroundColor = colors.cardBg;
            card.style.borderColor = colors.bgTertiary;
        });

        // Apply to section backgrounds
        document.querySelectorAll('section').forEach(section => {
            // Check if section has bg-gray classes and update them
            if (section.classList.contains('bg-gray-800') || section.classList.contains('bg-gray-900')) {
                section.style.backgroundColor = colors.bgSecondary;
            }
        });

        // Apply to inputs and selects
        document.querySelectorAll('input, select, textarea').forEach(input => {
            if (!input.classList.contains('nav-button') && !input.type === 'submit') {
                input.style.backgroundColor = colors.bgTertiary;
                input.style.borderColor = colors.bgSecondary;
                input.style.color = colors.textPrimary;
            }
        });

        // Apply to dropdowns
        const themeDropdown = document.getElementById('theme-dropdown');
        if (themeDropdown) {
            themeDropdown.style.backgroundColor = colors.bgSecondary;
            themeDropdown.style.borderColor = colors.bgTertiary;
        }

        // Apply accent colors to buttons with nav-button or auth-btn classes
        document.querySelectorAll('.nav-button, .auth-btn-primary, [class*="btn-primary"]').forEach(btn => {
            btn.style.background = `linear-gradient(45deg, ${colors.accent}, ${colors.accentSecondary})`;
            btn.style.color = '#ffffff';
        });

        // Apply secondary button styles
        document.querySelectorAll('.auth-btn-secondary').forEach(btn => {
            btn.style.backgroundColor = colors.bgTertiary;
            btn.style.color = colors.textPrimary;
        });

        // Apply to filter tabs and tab buttons
        document.querySelectorAll('.filter-tab:not(.active), .tab-btn:not(.active)').forEach(tab => {
            tab.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            tab.style.color = colors.textSecondary;
        });

        document.querySelectorAll('.filter-tab.active, .tab-btn.active').forEach(tab => {
            tab.style.background = `linear-gradient(45deg, ${colors.accent}, ${colors.accentSecondary})`;
            tab.style.color = '#ffffff';
        });

        // Apply to text elements with gray classes
        document.querySelectorAll('.text-gray-400, .text-gray-500').forEach(el => {
            el.style.color = colors.textSecondary;
        });

        // Apply to kbd elements (keyboard hints)
        document.querySelectorAll('kbd').forEach(kbd => {
            kbd.style.backgroundColor = colors.bgTertiary;
            kbd.style.color = colors.textPrimary;
        });

        // Apply to login container if present
        document.querySelectorAll('.login-container').forEach(container => {
            container.style.background = `linear-gradient(135deg, ${colors.bgSecondary} 0%, ${colors.bgPrimary} 100%)`;
            container.style.borderColor = colors.bgTertiary;
        });

        // Apply to typing area if present
        document.querySelectorAll('.typing-area, #typing-area').forEach(area => {
            area.style.backgroundColor = colors.bgPrimary;
            area.style.color = colors.textSecondary;
        });

        // Apply to results containers
        document.querySelectorAll('#results, .results-container').forEach(results => {
            results.style.backgroundColor = colors.bgPrimary;
        });

        // Apply to stats displays
        document.querySelectorAll('.text-sm.text-gray-400').forEach(el => {
            el.style.color = colors.textSecondary;
        });

        // Update theme button
        const themeBtn = document.getElementById('theme-btn');
        if (themeBtn) {
            themeBtn.innerHTML = `${theme.icon} <span class="hidden sm:inline">${theme.name}</span>`;
            themeBtn.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            themeBtn.style.color = colors.textPrimary;
        }

        // Update active state in dropdown
        document.querySelectorAll('.theme-option').forEach(opt => {
            opt.classList.remove('active');
            opt.style.color = colors.textPrimary;
            if (opt.dataset.theme === themeName) {
                opt.classList.add('active');
            }
        });
        
        // Dispatch custom event for pages that need additional theme handling
        document.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: themeName, colors } }));
    },

    createThemeSelector() {
        // Find navbar
        const nav = document.querySelector('nav');
        if (!nav) return;

        // Find the container for nav items
        let navContainer = nav.querySelector('.space-x-4, .space-x-6, .flex.items-center.gap-4, [class*="space-x"]');
        if (!navContainer) {
            navContainer = nav.querySelector('.container > div:last-child') || nav.querySelector('.flex > div:last-child');
        }
        if (!navContainer) return;

        // Check if theme selector already exists
        if (document.getElementById('theme-selector')) return;

        // Create theme dropdown
        const themeDropdown = document.createElement('div');
        themeDropdown.id = 'theme-selector';
        themeDropdown.className = 'relative';
        themeDropdown.innerHTML = `
            <button id="theme-btn" class="flex items-center gap-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all text-sm">
                ${this.themes[this.currentTheme].icon} <span class="hidden sm:inline">${this.themes[this.currentTheme].name}</span>
            </button>
            <div id="theme-dropdown" class="hidden absolute right-0 top-full mt-2 w-40 bg-gray-800 rounded-lg shadow-xl border border-gray-700 overflow-hidden z-50">
                ${Object.entries(this.themes).map(([key, theme]) => `
                    <button class="theme-option w-full px-4 py-2 text-left hover:bg-white/10 transition-colors flex items-center gap-2 ${key === this.currentTheme ? 'active bg-white/10' : ''}" data-theme="${key}">
                        <span>${theme.icon}</span>
                        <span>${theme.name}</span>
                    </button>
                `).join('')}
            </div>
        `;

        // Insert before login button or at the end
        const loginBtn = navContainer.querySelector('a[href*="login"], button');
        if (loginBtn) {
            navContainer.insertBefore(themeDropdown, loginBtn);
        } else {
            navContainer.appendChild(themeDropdown);
        }

        // Add dropdown toggle
        const themeBtn = document.getElementById('theme-btn');
        const dropdown = document.getElementById('theme-dropdown');

        themeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('hidden');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            dropdown.classList.add('hidden');
        });

        // Theme option clicks
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                const themeName = option.dataset.theme;
                this.applyTheme(themeName);
                dropdown.classList.add('hidden');
            });
        });

        // Add styles for active state
        const style = document.createElement('style');
        style.textContent = `
            .theme-option.active {
                background: rgba(59, 130, 246, 0.3) !important;
            }
            .theme-option.active::after {
                content: '✓';
                margin-left: auto;
            }
            #theme-dropdown {
                animation: fadeIn 0.2s ease;
            }
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `;
        document.head.appendChild(style);
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ThinkTypeThemes.init());
} else {
    ThinkTypeThemes.init();
}
