/* ===================================
   PUNKPOLL Landing Page JavaScript
   Interactive & Dynamic Effects
   =================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initNavbar();
    initScrollAnimations();
    initParallax();
    initGameInteraction();
    initMobileMenu();
    initSmoothScroll();
    initTypewriter();
});

/* ===================================
   Navigation
   =================================== */
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        // Add scrolled class for compact nav
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Hide/show navbar on scroll
        if (currentScroll > lastScroll && currentScroll > 200) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }

        lastScroll = currentScroll;
    });
}

/* ===================================
   Mobile Menu
   =================================== */
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (!menuBtn || !navLinks) return;

    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        navLinks.classList.toggle('mobile-active');
        document.body.classList.toggle('menu-open');
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            navLinks.classList.remove('mobile-active');
            document.body.classList.remove('menu-open');
        });
    });
}

/* ===================================
   Scroll Animations
   =================================== */
function initScrollAnimations() {
    // Elements to animate
    const animatedElements = [
        { selector: '.story-card', animation: 'fade-in' },
        { selector: '.dna-card', animation: 'fade-in' },
        { selector: '.feature-block', animation: 'fade-in' },
        { selector: '.example-card', animation: 'fade-in' },
        { selector: '.eco-card', animation: 'fade-in' },
        { selector: '.rights-card', animation: 'fade-in' },
        { selector: '.sec-feature', animation: 'fade-in' },
        { selector: '.rebel-question', animation: 'fade-in' },
        { selector: '.result-card', animation: 'fade-in' },
        { selector: '.security-badge', animation: 'fade-in' },
        { selector: '.cta-content', animation: 'fade-in' },
    ];

    // Add animation classes to elements
    animatedElements.forEach(({ selector, animation }) => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add(animation);
        });
    });

    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                // Add stagger delay for grouped elements
                const parent = entry.target.parentElement;
                if (parent) {
                    const siblings = parent.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right');
                    siblings.forEach((sibling, index) => {
                        sibling.style.transitionDelay = `${index * 0.1}s`;
                    });
                }
            }
        });
    }, observerOptions);

    // Observe all animated elements
    document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right').forEach(el => {
        observer.observe(el);
    });
}

/* ===================================
   Parallax Effects
   =================================== */
function initParallax() {
    const floatingElements = document.querySelectorAll('.float-element');

    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;

        floatingElements.forEach((el, index) => {
            const speed = (index + 1) * 0.05;
            el.style.transform = `translate(${Math.sin(scrollY * 0.01 + index) * 20}px, ${scrollY * speed}px)`;
        });
    });

    // Mouse parallax for hero
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;

            const x = (clientX / innerWidth - 0.5) * 20;
            const y = (clientY / innerHeight - 0.5) * 20;

            floatingElements.forEach((el, index) => {
                const factor = (index + 1) * 0.3;
                el.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
            });
        });
    }
}

/* ===================================
   Game Grid Interaction
   =================================== */
function initGameInteraction() {
    const gameGrid = document.querySelector('.game-grid');
    if (!gameGrid) return;

    const cells = gameGrid.querySelectorAll('.grid-cell');
    const types = ['park', 'house', 'library'];
    const emojis = {
        park: '🌳',
        house: '🏠',
        library: '📚'
    };

    cells.forEach(cell => {
        cell.addEventListener('click', () => {
            // Cycle through types
            const currentClass = [...cell.classList].find(c => types.includes(c));
            const currentIndex = types.indexOf(currentClass);
            const nextIndex = (currentIndex + 1) % types.length;

            // Remove current class
            if (currentClass) {
                cell.classList.remove(currentClass);
            }

            // Add next class
            const nextType = types[nextIndex];
            cell.classList.add(nextType);
            cell.textContent = emojis[nextType];

            // Add pop animation
            cell.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cell.style.transform = 'scale(1)';
            }, 150);

            // Update stats
            updateGameStats();
        });
    });

    function updateGameStats() {
        const parkCount = gameGrid.querySelectorAll('.park').length;
        const libraryCount = gameGrid.querySelectorAll('.library').length;

        const stats = document.querySelectorAll('.game-stats .stat');
        if (stats.length >= 2) {
            stats[0].textContent = `🌳 ${parkCount}`;
            stats[1].textContent = `📚 ${libraryCount}`;
        }
    }

    // Vote button interaction
    const voteBtn = document.querySelector('.game-vote-btn');
    if (voteBtn) {
        voteBtn.addEventListener('click', () => {
            voteBtn.textContent = '✓ Vote Recorded!';
            voteBtn.style.background = 'linear-gradient(135deg, #00f5d4 0%, #3a86ff 100%)';

            // Create confetti effect
            createConfetti(voteBtn);

            setTimeout(() => {
                voteBtn.textContent = 'Cast Your Vote!';
                voteBtn.style.background = '';
            }, 2000);
        });
    }
}

/* ===================================
   Confetti Effect
   =================================== */
function createConfetti(element) {
    const colors = ['#ff006e', '#8338ec', '#3a86ff', '#00f5d4', '#ffbe0b'];
    const rect = element.getBoundingClientRect();

    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${rect.left + rect.width / 2}px;
            top: ${rect.top}px;
            pointer-events: none;
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            z-index: 9999;
        `;
        document.body.appendChild(confetti);

        const angle = (Math.random() * Math.PI * 2);
        const velocity = 5 + Math.random() * 10;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity - 10;

        let x = 0, y = 0, rotation = 0;
        const gravity = 0.5;
        let velocityY = vy;

        function animate() {
            x += vx;
            velocityY += gravity;
            y += velocityY;
            rotation += 10;

            confetti.style.transform = `translate(${x}px, ${y}px) rotate(${rotation}deg)`;
            confetti.style.opacity = Math.max(0, 1 - y / 300);

            if (y < 300) {
                requestAnimationFrame(animate);
            } else {
                confetti.remove();
            }
        }

        requestAnimationFrame(animate);
    }
}

/* ===================================
   Smooth Scroll
   =================================== */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/* ===================================
   Typewriter Effect
   =================================== */
function initTypewriter() {
    const heroSubtitle = document.querySelector('.hero-subtitle');
    if (!heroSubtitle) return;

    const text = heroSubtitle.textContent;
    heroSubtitle.textContent = '';
    heroSubtitle.style.opacity = '1';

    let i = 0;
    const speed = 30;

    function typeWriter() {
        if (i < text.length) {
            heroSubtitle.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, speed);
        }
    }

    // Start typewriter after hero title animation
    setTimeout(typeWriter, 1500);
}

/* ===================================
   Token Counter Animation
   =================================== */
function animateTokenCounter() {
    const tokenAmount = document.querySelector('.token-amount');
    if (!tokenAmount) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                let count = 0;
                const target = 150;
                const duration = 2000;
                const step = target / (duration / 16);

                function updateCounter() {
                    count += step;
                    if (count < target) {
                        tokenAmount.textContent = `+${Math.floor(count)}`;
                        requestAnimationFrame(updateCounter);
                    } else {
                        tokenAmount.textContent = `+${target}`;
                    }
                }

                updateCounter();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    observer.observe(tokenAmount);
}

// Initialize token counter when DOM loads
document.addEventListener('DOMContentLoaded', animateTokenCounter);

/* ===================================
   Cursor Trail Effect (Optional)
   =================================== */
function initCursorTrail() {
    const trail = [];
    const trailLength = 10;

    for (let i = 0; i < trailLength; i++) {
        const dot = document.createElement('div');
        dot.style.cssText = `
            position: fixed;
            width: ${12 - i}px;
            height: ${12 - i}px;
            background: rgba(255, 0, 110, ${1 - i * 0.1});
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transition: transform 0.1s ease;
            transform: translate(-50%, -50%);
        `;
        document.body.appendChild(dot);
        trail.push({ element: dot, x: 0, y: 0 });
    }

    document.addEventListener('mousemove', (e) => {
        trail[0].x = e.clientX;
        trail[0].y = e.clientY;
    });

    function animateTrail() {
        for (let i = trail.length - 1; i > 0; i--) {
            trail[i].x += (trail[i - 1].x - trail[i].x) * 0.3;
            trail[i].y += (trail[i - 1].y - trail[i].y) * 0.3;
        }

        trail.forEach((dot) => {
            dot.element.style.left = `${dot.x}px`;
            dot.element.style.top = `${dot.y}px`;
        });

        requestAnimationFrame(animateTrail);
    }

    animateTrail();
}

// Uncomment to enable cursor trail
// initCursorTrail();

/* ===================================
   Easter Egg: Konami Code
   =================================== */
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;

document.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiIndex]) {
        konamiIndex++;
        if (konamiIndex === konamiCode.length) {
            activatePunkMode();
            konamiIndex = 0;
        }
    } else {
        konamiIndex = 0;
    }
});

function activatePunkMode() {
    document.body.style.animation = 'punkShake 0.5s ease-in-out';

    // Add punk mode styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes punkShake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px) rotate(-1deg); }
            75% { transform: translateX(10px) rotate(1deg); }
        }

        .punk-mode * {
            animation: rainbow 1s infinite !important;
        }

        @keyframes rainbow {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    document.body.classList.add('punk-mode');

    // Create celebration
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            createConfetti(document.querySelector('.hero-content') || document.body);
        }, i * 50);
    }

    // Remove punk mode after 5 seconds
    setTimeout(() => {
        document.body.classList.remove('punk-mode');
        style.remove();
    }, 5000);
}

/* ===================================
   Performance: Debounce & Throttle
   =================================== */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Apply throttle to scroll events
window.addEventListener('scroll', throttle(() => {
    // Any additional scroll handlers can go here
}, 16));

/* ===================================
   Lazy Load Images
   =================================== */
function initLazyLoad() {
    const images = document.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                observer.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

document.addEventListener('DOMContentLoaded', initLazyLoad);
