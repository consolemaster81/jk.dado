// ============================================
// GSAP REGISTRATION
// ============================================
gsap.registerPlugin(ScrollTrigger);

// ============================================
// CUSTOM CURSOR SYSTEM
// ============================================
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;
let followerX = 0, followerY = 0;
let isMoving = false;
let moveTimeout;

// Check if touch device
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

if (!isTouchDevice) {
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        isMoving = true;
        
        clearTimeout(moveTimeout);
        moveTimeout = setTimeout(() => {
            isMoving = false;
        }, 100);
    });

    function animateCursor() {
        if (isMoving) {
            // Smooth follow with easing
            cursorX += (mouseX - cursorX) * 0.2;
            cursorY += (mouseY - cursorY) * 0.2;
            followerX += (mouseX - followerX) * 0.1;
            followerY += (mouseY - followerY) * 0.1;

            cursor.style.left = cursorX - 10 + 'px';
            cursor.style.top = cursorY - 10 + 'px';
            follower.style.left = followerX - 20 + 'px';
            follower.style.top = followerY - 20 + 'px';
        }
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();
} else {
    // Hide custom cursor on mobile
    if (cursor) cursor.style.display = 'none';
    if (follower) follower.style.display = 'none';
}

// ============================================
// MAGNETIC EFFECT SYSTEM
// ============================================
function initMagneticEffect() {
    if (isTouchDevice) return;

    document.querySelectorAll('.magnetic').forEach(elem => {
        elem.addEventListener('mousemove', (e) => {
            const rect = elem.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            gsap.to(elem, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.3,
                ease: "power2.out"
            });
        });

        elem.addEventListener('mouseleave', () => {
            gsap.to(elem, {
                x: 0,
                y: 0,
                duration: 0.3,
                ease: "power2.out"
            });
        });

        elem.addEventListener('mouseenter', () => {
            if (cursor) cursor.classList.add('hover');
        });
        
        elem.addEventListener('mouseleave', () => {
            if (cursor) cursor.classList.remove('hover');
        });
    });
}

// ============================================
// LOADING & INTRO ANIMATION
// ============================================         
function initLoader() {
    let counter = 0;
    const loaderCounter = document.querySelector('.loader-counter');
    const loaderInterval = setInterval(() => {
        counter++;
        if (loaderCounter) loaderCounter.textContent = counter + '%';
        
        if (counter >= 100) {
            clearInterval(loaderInterval);
            startIntro();
        }
    }, 20);
}

function startIntro() {
    const tl = gsap.timeline();

    // Hide loader
    tl.to('.loader', {
        yPercent: -100,
        duration: 0.8,
        ease: "power4.inOut"
    });

    // Animate intro text rotation
    const introTexts = document.querySelectorAll('.intro-text');
    introTexts.forEach((text, index) => {
            tl.to(text, {
                y: '0%',
            opacity: 1,
            duration: 0.8,
            ease: "power4.out"
        }, index * 0.8)
        .to(text, {
            y: '-100%',
            opacity: 0,
            duration: 0.8,
            ease: "power4.in"
        }, (index + 1) * 0.8);
    });

    // Show welcome text
    tl.to('.intro-subtext', {
        opacity: 1,
        duration: 0.5
    })
    .to('.intro-subtext', {
        opacity: 0,
        duration: 0.3,
        delay: 0.5
    });

    // Hide intro and show content
    tl.to('.intro', {
        yPercent: -100,
        duration: 1,
        ease: "power4.inOut"
    })
    .to('#canvas-container', {
        opacity: 0.4,
        duration: 1
    }, "-=0.5")
    .to('nav', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out"
    }, "-=0.5")
    .to('.content', {
        opacity: 1,
        duration: 0.5
    }, "-=0.3");

    // Animate hero text
    tl.to('.hero-title .line-inner', {
        y: '0%',
        duration: 1,
        stagger: 0.1,
        ease: "power4.out"
    }, "-=0.3")
    .to('.hero-description', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out"
    }, "-=0.5")
    .to('.cta-button', {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        onComplete: initMagneticEffect
    }, "-=0.5");
}

// ============================================
// INTERACTIVE PARTICLE BACKGROUND
// ============================================
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('canvas-container');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: null, y: null, radius: 150 };
        this.animationId = null;
        
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.x;
            this.mouse.y = e.y;
        });

        window.addEventListener('mouseleave', () => {
            this.mouse.x = null;
            this.mouse.y = null;
        });

        this.createParticles();
        this.animate();
    }

    resize() {
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
    }

    createParticles() {
        this.particles = [];
        const numberOfParticles = Math.min((this.width * this.height) / 15000, 100);
        
        for (let i = 0; i < numberOfParticles; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                baseX: 0,
                baseY: 0
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            
            // Update position
            p.x += p.vx;
            p.y += p.vy;

            // Bounce off edges
            if (p.x < 0 || p.x > this.width) p.vx *= -1;
            if (p.y < 0 || p.y > this.height) p.vy *= -1;

            // Mouse interaction
            if (this.mouse.x != null) {
                const dx = this.mouse.x - p.x;
                const dy = this.mouse.y - p.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.mouse.radius) {
                    const force = (this.mouse.radius - distance) / this.mouse.radius;
                    const angle = Math.atan2(dy, dx);
                    p.x -= Math.cos(angle) * force * 3;
                    p.y -= Math.sin(angle) * force * 3;
                }
            }

            // Draw particle
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();

            // Draw connections (only check every 3rd particle for performance)
            if (i % 3 === 0) {
                for (let j = i + 1; j < this.particles.length; j += 2) {
                    const p2 = this.particles[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 120) {
                        this.ctx.beginPath();
                        this.ctx.strokeStyle = `rgba(0, 0, 0, ${0.15 * (1 - dist/120)})`;
                        this.ctx.lineWidth = 0.5;
                        this.ctx.moveTo(p.x, p.y);
                        this.ctx.lineTo(p2.x, p2.y);
                        this.ctx.stroke();
                    }
                }
            }
        }
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// ============================================
// SKILLS ANIMATION
// ============================================
function initSkillsAnimation() {
    const skillItems = document.querySelectorAll('.skill-item');
    
    skillItems.forEach(item => {
        const progress = item.getAttribute('data-progress');
        const progressBar = item.querySelector('.skill-progress');
        
        ScrollTrigger.create({
            trigger: item,
            start: "top 85%",
            onEnter: () => {
                item.classList.add('active');
                gsap.to(progressBar, {
                    width: progress + '%',
                    duration: 1.5,
                    ease: "power3.out"
                });
                
                // Animate percentage counter
                const percentEl = item.querySelector('.skill-percent');
                gsap.to({ val: 0 }, {
                    val: parseInt(progress),
                    duration: 1.5,
                    ease: "power3.out",
                    onUpdate: function() {
                        percentEl.textContent = Math.round(this.targets()[0].val) + '%';
                    }
                });
            },
            once: true
        });
    });
}

// ============================================
// STATS COUNTER ANIMATION
// ============================================
function initStatsAnimation() {
    const stats = document.querySelectorAll('.stat-number');
    
    stats.forEach(stat => {
        const value = parseInt(stat.getAttribute('data-value'));
        
        ScrollTrigger.create({
            trigger: stat,
            start: "top 85%",
            onEnter: () => {
                gsap.to(stat, {
                    innerHTML: value,
                    duration: 2,
                    snap: { innerHTML: 1 },
                    ease: "power2.out"
                });
            },
            once: true
        });
    });
}

// ============================================
// SCROLL ANIMATIONS
// ============================================
function initScrollAnimations() {
    // Section reveals
    gsap.utils.toArray('.section').forEach(section => {
        gsap.from(section, {
            scrollTrigger: {
                trigger: section,
                start: "top 80%",
                toggleActions: "play none none reverse"
            },
            opacity: 0,
            y: 50,
            duration: 1,
            ease: "power3.out"
        });
    });

    // Work items stagger
    gsap.from('.work-item', {
        scrollTrigger: {
            trigger: '.work-list',
            start: "top 80%"
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out"
    });

    // Language cards
    gsap.from('.language-card', {
        scrollTrigger: {
            trigger: '.language-cards',
            start: "top 85%"
        },
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
        onComplete: initMagneticEffect
    });
}

// ============================================
// SMOOTH SCROLL NAVIGATION
// ============================================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                // Close mobile menu if open
                const nav = document.querySelector('nav');
                nav.classList.remove('mobile-open');
                
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ============================================
// NAVIGATION BACKGROUND ON SCROLL
// ============================================
function initNavScroll() {
    const nav = document.querySelector('nav');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            nav.style.background = 'rgba(0,0,0,0.9)';
            nav.style.backdropFilter = 'blur(10px)';
        } else {
            nav.style.background = 'transparent';
            nav.style.backdropFilter = 'none';
        }
        
        lastScroll = currentScroll;
    });
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    new ParticleSystem();
    initSkillsAnimation();
    initStatsAnimation();
    initScrollAnimations();
    initSmoothScroll();
    initNavScroll();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());
});