// Portfolio JavaScript functionality — shared across index.html and projects/*.html

(function () {
    'use strict';

    const CAREER_START = { year: 2022, month: 0 }; // Jan 2022 (0-indexed month)
    const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const prefersReducedMotion = () => Boolean(reducedMotionQuery && reducedMotionQuery.matches);

    function formatExperienceDuration(start, now) {
        let totalMonths = (now.getFullYear() - start.year) * 12 + (now.getMonth() - start.month);
        if (totalMonths < 0) totalMonths = 0;

        const years = Math.floor(totalMonths / 12);
        const months = totalMonths % 12;
        const parts = [];

        if (years > 0) {
            parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
        }
        if (months > 0 || years === 0) {
            parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);
        }
        return parts.join(' ');
    }

    function applyTheme(isDark) {
        document.documentElement.classList.toggle('dark', isDark);
        if (document.body) {
            document.body.classList.toggle('dark', isDark);
        }
    }

    function updateThemeButton(btn, isDark) {
        if (!btn) return;
        btn.textContent = isDark ? '☀️' : '🌙';
        btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        btn.setAttribute('aria-pressed', String(isDark));
        btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    }

    function initStarfield() {
        const starfield = document.querySelector('.starfield');
        if (!starfield || prefersReducedMotion()) return;

        const fragment = document.createDocumentFragment();
        const starCount = window.innerWidth < 768 ? 70 : 120;

        for (let i = 0; i < starCount; i++) {
            const star = document.createElement('div');
            star.classList.add('star');
            star.style.top = `${Math.random() * 100}vh`;
            star.style.left = `${Math.random() * 100}vw`;
            const size = `${(Math.random() * 2 + 1).toFixed(1)}px`;
            star.style.width = size;
            star.style.height = size;
            fragment.appendChild(star);
        }
        starfield.appendChild(fragment);

        let lastStarTime = 0;
        let activeFallingStars = 0;
        const MAX_FALLING_STARS = 18;

        document.addEventListener('mousemove', function (e) {
            if (prefersReducedMotion()) return;
            const now = performance.now();
            if (now - lastStarTime < 45 || activeFallingStars >= MAX_FALLING_STARS) return;
            lastStarTime = now;
            activeFallingStars++;

            const star = document.createElement('div');
            star.classList.add('falling-star');
            const size = Math.random() * 3 + 3;
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.left = `${e.clientX}px`;
            star.style.top = `${e.clientY}px`;
            star.style.setProperty('--offsetX', `${Math.random() * 200 - 100}px`);
            star.style.setProperty('--offsetY', `${Math.random() * 200 + 100}px`);

            document.body.appendChild(star);
            star.addEventListener('animationend', () => {
                activeFallingStars = Math.max(0, activeFallingStars - 1);
                star.remove();
            }, { once: true });
        }, { passive: true });
    }

    document.addEventListener('DOMContentLoaded', function () {
        // 1. Theme sync (default to dark per design system)
        let initialDark = true;
        try {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'light') {
                initialDark = false;
            } else if (savedTheme === 'dark') {
                initialDark = true;
            }
        } catch (_) { }
        applyTheme(initialDark);

        const themeToggle = document.querySelector('.theme-toggle');
        updateThemeButton(themeToggle, initialDark);
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const willBeDark = !document.documentElement.classList.contains('dark');
                applyTheme(willBeDark);
                try {
                    localStorage.setItem('theme', willBeDark ? 'dark' : 'light');
                } catch (_) { }
                updateThemeButton(themeToggle, willBeDark);
            });
        }

        // 2. Dynamic copyright year
        const currentYear = String(new Date().getFullYear());
        document.querySelectorAll('.current-year').forEach((el) => {
            el.textContent = currentYear;
        });

        // 3. Dynamic experience counter
        const expText = formatExperienceDuration(CAREER_START, new Date());
        document.querySelectorAll('[data-exp-duration]').forEach((el) => {
            el.textContent = expText;
        });

        // 4. Obfuscated email assembly
        document.querySelectorAll('.email-link[data-user][data-domain]').forEach((link) => {
            const addr = [link.dataset.user, link.dataset.domain].join('@');
            link.href = `mailto:${addr}`;
            if (link.dataset.showAddress === 'true') {
                const textEl = link.querySelector('.email-text');
                if (textEl) {
                    textEl.textContent = addr;
                } else {
                    link.textContent = addr;
                }
            }
        });

        // 5. Mobile menu toggle + keyboard Escape support
        const menuToggle = document.querySelector('.menu-toggle');
        const navList = document.querySelector('nav ul');
        if (menuToggle && navList) {
            const closeMenu = () => {
                if (navList.classList.contains('open')) {
                    navList.classList.remove('open');
                    menuToggle.setAttribute('aria-expanded', 'false');
                }
            };

            menuToggle.addEventListener('click', () => {
                const isOpen = navList.classList.toggle('open');
                menuToggle.setAttribute('aria-expanded', String(isOpen));
            });

            navList.querySelectorAll('a').forEach((a) => {
                a.addEventListener('click', closeMenu);
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && navList.classList.contains('open')) {
                    closeMenu();
                    menuToggle.focus();
                }
            });
        }

        // 6. Smooth scrolling for same-page anchor links
        document.querySelectorAll('a[href^="#"]').forEach((link) => {
            link.addEventListener('click', function (e) {
                const targetId = this.getAttribute('href');
                if (!targetId || targetId === '#') return;
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    e.preventDefault();
                    targetSection.scrollIntoView({
                        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // 7. Active navigation link highlight on scroll
        const sections = document.querySelectorAll('section[id]');
        const navItems = document.querySelectorAll('nav ul a[href^="#"]');
        if (sections.length > 0 && navItems.length > 0) {
            let scrollTicking = false;
            const updateActiveNav = () => {
                scrollTicking = false;
                let current = '';
                sections.forEach((section) => {
                    if (window.scrollY >= section.offsetTop - 200) {
                        current = section.getAttribute('id');
                    }
                });
                navItems.forEach((item) => {
                    item.classList.toggle('active', item.getAttribute('href') === `#${current}`);
                });
            };
            window.addEventListener('scroll', () => {
                if (!scrollTicking) {
                    window.requestAnimationFrame(updateActiveNav);
                    scrollTicking = true;
                }
            }, { passive: true });
            updateActiveNav();
        }

        // 8. Intersection Observer for fade-in animations (animate sections only to avoid nested double-fades)
        const elementsToAnimate = document.querySelectorAll('section');
        if (!prefersReducedMotion() && 'IntersectionObserver' in window && elementsToAnimate.length > 0) {
            const observer = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('fade-in');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

            elementsToAnimate.forEach((el) => observer.observe(el));
        }

        // 9. Typing effect on main hero h1 (skipped when reduced motion is preferred)
        const headerTitle = document.querySelector('header:not(.project-detail-hero) h1');
        if (headerTitle && !prefersReducedMotion()) {
            const nameNode = Array.from(headerTitle.childNodes).find(
                (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
            );
            if (nameNode) {
                const fullName = nameNode.textContent;
                nameNode.textContent = '';
                let i = 0;
                const typeWriter = () => {
                    if (i < fullName.length) {
                        nameNode.textContent += fullName.charAt(i);
                        i++;
                        setTimeout(typeWriter, 80);
                    }
                };
                setTimeout(typeWriter, 500);
            }
        }

        // 10. Contact form handling — EmailJS + Firebase Analytics init
        if (typeof firebase !== 'undefined' && (!firebase.apps || firebase.apps.length === 0)) {
            firebase.initializeApp({
                apiKey: 'AIzaSyA_CDm1YMIc7RIYMRiDRCD588CKq8-pf2Y',
                authDomain: 'avnish-portfolio-c14e6.firebaseapp.com',
                projectId: 'avnish-portfolio-c14e6',
                storageBucket: 'avnish-portfolio-c14e6.firebasestorage.app',
                messagingSenderId: '177848360720',
                appId: '1:177848360320:web:2bed36f4b2939070c47565',
                measurementId: 'G-WSJZHCD9SB'
            });
            if (typeof firebase.analytics === 'function') {
                firebase.analytics();
            }
        }

        if (typeof emailjs !== 'undefined') {
            emailjs.init({ publicKey: 'gIj6Ftc8C8QGNroUB' });
        }

        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            const statusEl = document.getElementById('form-status');
            const setStatus = (msg, type) => {
                if (!statusEl) return;
                statusEl.textContent = msg;
                statusEl.className = `form-status ${type || ''}`.trim();
            };

            contactForm.addEventListener('submit', function (e) {
                e.preventDefault();

                const name = this.querySelector('input[name="from_name"]').value.trim();
                const email = this.querySelector('input[name="reply_to"]').value.trim();
                const message = this.querySelector('textarea[name="message"]').value.trim();

                if (!name || !email || !message) {
                    setStatus('Please fill in all fields before sending.', 'error');
                    return;
                }

                const submitBtn = this.querySelector('button[type="submit"]');
                const defaultLabel = submitBtn.textContent;
                submitBtn.textContent = 'Sending...';
                submitBtn.disabled = true;
                setStatus('Sending your message...', '');

                if (typeof emailjs === 'undefined') {
                    const fallbackAddr = ['avnishy84', 'gmail.com'].join('@');
                    setStatus(`Contact service is unavailable right now. Please email ${fallbackAddr} directly.`, 'error');
                    submitBtn.textContent = defaultLabel;
                    submitBtn.disabled = false;
                    return;
                }

                emailjs.sendForm('service_dz8v4qb', 'template_s49d2gp', this)
                    .then(() => {
                        submitBtn.textContent = 'Sent ✓';
                        submitBtn.classList.add('btn-sent');
                        setStatus('Message sent successfully! I will get back to you soon.', 'success');
                        this.reset();
                        setTimeout(() => {
                            submitBtn.textContent = defaultLabel;
                            submitBtn.classList.remove('btn-sent');
                            submitBtn.disabled = false;
                        }, 3000);
                    })
                    .catch(() => {
                        const fallbackAddr = ['avnishy84', 'gmail.com'].join('@');
                        setStatus(`Something went wrong. Please try again or email ${fallbackAddr} directly.`, 'error');
                        submitBtn.textContent = defaultLabel;
                        submitBtn.disabled = false;
                    });
            });
        }

        // 11. Scroll-to-top button
        const scrollToTopButton = document.createElement('button');
        scrollToTopButton.type = 'button';
        scrollToTopButton.textContent = '↑';
        scrollToTopButton.className = 'scroll-to-top';
        scrollToTopButton.setAttribute('aria-label', 'Scroll to top');
        document.body.appendChild(scrollToTopButton);

        const toggleScrollButton = () => {
            scrollToTopButton.classList.toggle('visible', window.scrollY > 300);
        };
        window.addEventListener('scroll', toggleScrollButton, { passive: true });
        toggleScrollButton();

        scrollToTopButton.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion() ? 'auto' : 'smooth'
            });
        });

        // 12. Starfield & falling star trail
        initStarfield();

        // 13. Interactive spacetime fabric with dots in #contact
        initSpacetimeFabric();
    });

    function initSpacetimeFabric() {
        const contactSection = document.getElementById('contact');
        const canvas = document.getElementById('spacetime-canvas');
        if (!contactSection || !canvas || !canvas.getContext) return;

        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let dpr = 1;
        let cols = 0;
        let rows = 0;
        let nodes = [];
        let rafId = null;
        let isVisible = true;
        const ripples = [];
        const pointer = { x: 0, y: 0, active: false };

        function buildGrid() {
            const rect = contactSection.getBoundingClientRect();
            width = Math.max(1, Math.floor(rect.width));
            height = Math.max(1, Math.floor(rect.height));
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const gap = width < 640 ? 40 : 34;
            cols = Math.ceil(width / gap) + 3;
            rows = Math.ceil(height / gap) + 3;
            const offsetX = (width - (cols - 1) * gap) * 0.5;
            const offsetY = (height - (rows - 1) * gap) * 0.5;

            nodes = new Array(cols * rows);
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const bx = offsetX + c * gap;
                    const by = offsetY + r * gap;
                    nodes[r * cols + c] = {
                        bx,
                        by,
                        x: bx,
                        y: by,
                        vx: 0,
                        vy: 0,
                        energy: 0
                    };
                }
            }
        }

        function drawFrame(time, staticOnly) {
            ctx.clearRect(0, 0, width, height);
            const isDark = document.documentElement.classList.contains('dark');

            // Update physics
            const gravityRadius = 185;
            const spring = 0.085;
            const damping = 0.82;

            for (let i = ripples.length - 1; i >= 0; i--) {
                ripples[i].radius += ripples[i].speed;
                if (ripples[i].radius > ripples[i].maxRadius) {
                    ripples.splice(i, 1);
                }
            }

            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                let tx = n.bx;
                let ty = n.by;
                let energy = 0;

                if (!staticOnly) {
                    // Subtle ambient spacetime undulation
                    tx += Math.sin(time * 0.0012 + n.bx * 0.015 + n.by * 0.012) * 2.2;
                    ty += Math.cos(time * 0.001 + n.by * 0.015 - n.bx * 0.01) * 2.2;

                    // Cursor gravity well warping nearby fabric inward
                    if (pointer.active) {
                        const dx = pointer.x - n.bx;
                        const dy = pointer.y - n.by;
                        const dist = Math.hypot(dx, dy);
                        if (dist > 0.001 && dist < gravityRadius) {
                            const falloff = Math.pow(1 - dist / gravityRadius, 2);
                            const pull = falloff * 24;
                            tx += (dx / dist) * pull;
                            ty += (dy / dist) * pull;
                            energy = Math.max(energy, falloff);
                        }
                    }

                    // Expanding gravitational wave ripples from clicks/taps
                    for (let k = 0; k < ripples.length; k++) {
                        const rp = ripples[k];
                        const dx = n.bx - rp.x;
                        const dy = n.by - rp.y;
                        const dist = Math.hypot(dx, dy);
                        const band = 46;
                        const delta = Math.abs(dist - rp.radius);
                        if (dist > 0.001 && delta < band) {
                            const life = 1 - rp.radius / rp.maxRadius;
                            const wave = (1 - delta / band) * life;
                            const push = wave * rp.strength;
                            tx += (dx / dist) * push;
                            ty += (dy / dist) * push;
                            energy = Math.max(energy, wave * 1.15);
                        }
                    }

                    n.vx = (n.vx + (tx - n.x) * spring) * damping;
                    n.vy = (n.vy + (ty - n.y) * spring) * damping;
                    n.x += n.vx;
                    n.y += n.vy;
                    n.energy = Math.min(1, energy);
                }
            }

            // Soft radial glow under active pointer
            if (!staticOnly && pointer.active) {
                const grad = ctx.createRadialGradient(pointer.x, pointer.y, 4, pointer.x, pointer.y, gravityRadius);
                if (isDark) {
                    grad.addColorStop(0, 'rgba(224, 187, 228, 0.14)');
                    grad.addColorStop(0.55, 'rgba(102, 126, 234, 0.06)');
                    grad.addColorStop(1, 'rgba(102, 126, 234, 0)');
                } else {
                    grad.addColorStop(0, 'rgba(76, 95, 213, 0.12)');
                    grad.addColorStop(0.55, 'rgba(109, 63, 160, 0.05)');
                    grad.addColorStop(1, 'rgba(76, 95, 213, 0)');
                }
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, width, height);
            }

            // Draw spacetime fabric grid lines
            ctx.lineWidth = 1;
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const idx = r * cols + c;
                    const a = nodes[idx];

                    if (c + 1 < cols) {
                        const b = nodes[idx + 1];
                        const e = Math.max(a.energy, b.energy);
                        ctx.strokeStyle = isDark
                            ? `rgba(${Math.round(140 + e * 84)}, ${Math.round(148 + e * 40)}, ${Math.round(230 - e * 2)}, ${(0.1 + e * 0.34).toFixed(3)})`
                            : `rgba(76, 95, 213, ${(0.09 + e * 0.28).toFixed(3)})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }

                    if (r + 1 < rows) {
                        const d = nodes[idx + cols];
                        const e = Math.max(a.energy, d.energy);
                        ctx.strokeStyle = isDark
                            ? `rgba(${Math.round(140 + e * 84)}, ${Math.round(148 + e * 40)}, ${Math.round(230 - e * 2)}, ${(0.1 + e * 0.34).toFixed(3)})`
                            : `rgba(76, 95, 213, ${(0.09 + e * 0.28).toFixed(3)})`;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(d.x, d.y);
                        ctx.stroke();
                    }
                }
            }

            // Draw spacetime dots at grid intersections
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                const e = n.energy;
                const radius = 1.5 + e * 2.1;

                ctx.beginPath();
                ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
                if (isDark) {
                    ctx.fillStyle = e > 0.35
                        ? `rgba(255, 199, 44, ${(0.45 + e * 0.55).toFixed(3)})`
                        : `rgba(224, 187, 228, ${(0.28 + e * 0.6).toFixed(3)})`;
                } else {
                    ctx.fillStyle = e > 0.35
                        ? `rgba(109, 63, 160, ${(0.45 + e * 0.5).toFixed(3)})`
                        : `rgba(76, 95, 213, ${(0.24 + e * 0.5).toFixed(3)})`;
                }
                ctx.fill();
            }
        }

        function tick(time) {
            if (!isVisible || prefersReducedMotion()) {
                rafId = null;
                return;
            }
            drawFrame(time, false);
            rafId = window.requestAnimationFrame(tick);
        }

        function startLoop() {
            if (prefersReducedMotion()) {
                drawFrame(0, true);
                return;
            }
            if (!rafId && isVisible) {
                rafId = window.requestAnimationFrame(tick);
            }
        }

        buildGrid();

        if ('ResizeObserver' in window) {
            const ro = new ResizeObserver(() => {
                buildGrid();
                if (prefersReducedMotion()) drawFrame(0, true);
            });
            ro.observe(contactSection);
        } else {
            window.addEventListener('resize', () => {
                buildGrid();
                if (prefersReducedMotion()) drawFrame(0, true);
            });
        }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                isVisible = entries[0].isIntersecting;
                if (isVisible) {
                    startLoop();
                } else if (rafId) {
                    window.cancelAnimationFrame(rafId);
                    rafId = null;
                }
            }, { threshold: 0.02 });
            io.observe(contactSection);
        }

        if (!prefersReducedMotion()) {
            const updatePointer = (clientX, clientY) => {
                const rect = contactSection.getBoundingClientRect();
                pointer.x = clientX - rect.left;
                pointer.y = clientY - rect.top;
                pointer.active = true;
            };

            contactSection.addEventListener('pointermove', (e) => {
                updatePointer(e.clientX, e.clientY);
            }, { passive: true });

            contactSection.addEventListener('pointerleave', () => {
                pointer.active = false;
            }, { passive: true });

            contactSection.addEventListener('pointerdown', (e) => {
                updatePointer(e.clientX, e.clientY);
                ripples.push({
                    x: pointer.x,
                    y: pointer.y,
                    radius: 0,
                    speed: 6.5,
                    strength: 26,
                    maxRadius: Math.max(width, height) * 0.65
                });
                if (ripples.length > 6) ripples.shift();
            }, { passive: true });
        }

        startLoop();
    }
})();
