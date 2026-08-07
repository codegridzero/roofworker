document.addEventListener("DOMContentLoaded", () => {

    // 1. Mobile Menu Toggle
    const menuButton = document.querySelector('.menu-button');
    const navMenu = document.querySelector('.nav-menu');
    if (menuButton && navMenu) {
        menuButton.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navMenu.classList.contains('is-active');
            navMenu.classList.toggle('is-active', !isOpen);
            menuButton.classList.toggle('is-active', !isOpen);
            navMenu.style.display = isOpen ? 'none' : 'flex';
        });

        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !menuButton.contains(e.target)) {
                navMenu.classList.remove('is-active');
                menuButton.classList.remove('is-active');
                if (window.innerWidth <= 991) navMenu.style.display = 'none';
            }
        });

        navMenu.querySelectorAll('a:not(.dropdown-toggle)').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 991) {
                    navMenu.classList.remove('is-active');
                    menuButton.classList.remove('is-active');
                    navMenu.style.display = 'none';
                }
            });
        });
    }

    // 2. Dropdown Toggles
    document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const list = toggle.nextElementSibling;
            if (list && list.classList.contains('dropdown-list')) {
                const isOpen = list.style.display === 'block';
                list.style.display = isOpen ? 'none' : 'block';
                list.classList.toggle('is-active', !isOpen);
            }
        });
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-list.is-active').forEach(list => {
            list.style.display = 'none';
            list.classList.remove('is-active');
        });
    });

    // 3. Counter Animation (Ease-out Quad, no GSAP)
    function animateCounter(el, target, decimals, duration) {
        const startTime = performance.now();
        const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const ease = progress * (2 - progress);
            const val = target * ease;
            el.textContent = val.toLocaleString(undefined, {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            });
            if (progress < 1) requestAnimationFrame(step);
            else el.textContent = target.toLocaleString(undefined, {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            });
        };
        requestAnimationFrame(step);
    }

    const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const raw = el.getAttribute('data-target') || '0';
                const decimals = Number(el.getAttribute('data-decimals') || '0');
                const target = parseFloat(String(raw).replace(/,/g, '')) || 0;
                animateCounter(el, target, decimals, 2500);
                obs.unobserve(el);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.count').forEach(el => counterObserver.observe(el));

    // 4. Accordion Toggle — with icon rotation
    function initAccordions(selector) {
        document.querySelectorAll(selector).forEach(heading => {
            heading.addEventListener('click', () => {
                const content = heading.nextElementSibling;
                const isOpen = content.style.maxHeight && content.style.maxHeight !== '0px';
                const vr = heading.querySelector('.accordion-line-vr, .service-accordion-icon');

                if (isOpen) {
                    content.style.maxHeight = null;
                    heading.classList.remove('is-open');
                    if (vr) vr.style.transform = '';
                } else {
                    // Close any sibling open accordion first
                    const parent = heading.closest('.faqs-wrap, .step-right');
                    if (parent) {
                        parent.querySelectorAll(selector).forEach(other => {
                            if (other !== heading) {
                                const otherContent = other.nextElementSibling;
                                if (otherContent) otherContent.style.maxHeight = null;
                                other.classList.remove('is-open');
                                const otherVr = other.querySelector('.accordion-line-vr, .service-accordion-icon');
                                if (otherVr) otherVr.style.transform = '';
                            }
                        });
                    }
                    content.style.maxHeight = content.scrollHeight + 'px';
                    heading.classList.add('is-open');
                    if (vr) vr.style.transform = 'rotate(0deg)';
                }
            });
        });
    }

    initAccordions('.accordion-heading');
    initAccordions('.step-accordion-heading');

    // 5. Hero Image Slider with Progress Bars
    const heroImages = document.querySelectorAll('.hero-bg-image');
    const progressBars = document.querySelectorAll('.hero-slide-bg');

    if (heroImages.length > 0 && progressBars.length > 0) {
        let currentIndex = 0;
        const DURATION = 4000;

        heroImages.forEach((img, i) => {
            Object.assign(img.style, {
                transition: 'opacity 1s ease-in-out',
                position: i === 0 ? 'relative' : 'absolute',
                top: '0', left: '0',
                width: '100%', height: '100%',
                opacity: i === 0 ? '1' : '0'
            });
        });

        progressBars.forEach(bar => {
            Object.assign(bar.style, {
                width: '0%', height: '100%',
                backgroundColor: '#ea580c',
                transition: 'none'
            });
        });

        function animateSlide() {
            progressBars.forEach(bar => {
                bar.style.transition = 'none';
                bar.style.width = '0%';
            });
            void progressBars[0].offsetWidth;
            progressBars[currentIndex].style.transition = `width ${DURATION}ms linear`;
            progressBars[currentIndex].style.width = '100%';
        }

        animateSlide();

        setInterval(() => {
            const next = (currentIndex + 1) % heroImages.length;
            heroImages[currentIndex].style.opacity = '0';
            heroImages[next].style.opacity = '1';
            currentIndex = next;
            animateSlide();
        }, DURATION);
    }

    // 6. Scroll Animations — fade-up on enter
    const scrollStyle = document.createElement('style');
    scrollStyle.textContent = `
        .scroll-anim {
            opacity: 0;
            transform: translateY(28px);
            transition: opacity 0.65s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                        transform 0.65s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .scroll-anim.visible {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(scrollStyle);

    const animTargets = document.querySelectorAll([
        'h1', 'h2', 'h3',
        '.service-item', '.project-item',
        '.about-left-image', '.step-center-image',
        '.step-accordion-item', '.contact-form-left',
        '.contact-form-right', '.why-choose-right',
        '.hero-bottom-info', '.accordion-card',
        '.why-choose-01', '.why-choose-02',
        '.why-choose-03', '.why-choose-04',
        '.review-card', '.counter-info'
    ].join(', '));

    animTargets.forEach((el, i) => {
        el.classList.add('scroll-anim');
        el.style.transitionDelay = `${(i % 4) * 0.07}s`;
    });

    const scrollObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    animTargets.forEach(el => scrollObserver.observe(el));

    // 7. Slider Polyfill — w-slider (project + review sliders)
    function initSlider(sliderEl) {
        const mask = sliderEl.querySelector('.w-slider-mask');
        const slides = sliderEl.querySelectorAll('.w-slide');
        const arrowLeft = sliderEl.querySelector('.w-slider-arrow-left');
        const arrowRight = sliderEl.querySelector('.w-slider-arrow-right');
        const totalSlides = slides.length;
        if (!mask || totalSlides === 0) return;

        let current = 0;

        function goTo(index) {
            current = ((index % totalSlides) + totalSlides) % totalSlides;
            mask.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            mask.style.transform = `translateX(-${current * 100}%)`;
        }

        // Make mask a flex container that can scroll
        mask.style.display = 'flex';
        mask.style.width = `${totalSlides * 100}%`;
        mask.style.transform = 'translateX(0)';
        slides.forEach(slide => {
            slide.style.flex = `0 0 ${100 / totalSlides}%`;
            slide.style.minWidth = `${100 / totalSlides}%`;
        });

        if (arrowLeft) arrowLeft.addEventListener('click', () => goTo(current - 1));
        if (arrowRight) arrowRight.addEventListener('click', () => goTo(current + 1));

        // Touch swipe support
        let touchStartX = 0;
        sliderEl.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
        sliderEl.addEventListener('touchend', e => {
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
        });

        // Auto-advance if configured
        const autoplay = sliderEl.getAttribute('data-autoplay') === 'true';
        const delay = parseInt(sliderEl.getAttribute('data-delay') || '4000', 10);
        if (autoplay) setInterval(() => goTo(current + 1), delay);
    }

    document.querySelectorAll('.w-slider').forEach(initSlider);

    // 8. Photo Upload Feedback
    const photoInput = document.getElementById('roof-photos');
    if (photoInput) {
        photoInput.addEventListener('change', (e) => {
            const files = e.target.files;
            const zone = photoInput.closest('.border-2') || photoInput.closest('.photo-upload-zone');
            const label = zone && zone.querySelector('.text-xs.font-semibold, .photo-upload-label');
            if (label && files && files.length > 0) {
                label.textContent = `✓ ${files.length} Photo${files.length > 1 ? 's' : ''} Selected`;
                label.style.color = '#047857';
            }
        });
    }

    // 9. Contact Form Submission Feedback
    const contactForm = document.getElementById('wf-form-Contact-Form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const done = document.querySelector('.w-form-done');
            if (done) {
                done.style.display = 'block';
                contactForm.style.display = 'none';
            }
        });
    }

    // 10. Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const id = anchor.getAttribute('href').slice(1);
            const target = document.getElementById(id);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // 11. Navbar scroll shadow
    const navbar = document.querySelector('.navbar.w-nav');
    if (navbar) {
        const onScroll = () => {
            if (window.scrollY > 40) {
                navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.12)';
            } else {
                navbar.style.boxShadow = '';
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    // 12. Exit-Intent Popup
    const exitOverlay = document.getElementById('exit-popup-overlay');
    const exitClose   = document.getElementById('exit-popup-close');
    const exitSkip    = document.getElementById('exit-popup-skip');
    const exitCta     = document.getElementById('exit-popup-cta-btn');

    if (exitOverlay) {
        let shown = false;
        const SESSION_KEY = 'apex_exit_shown';

        function showExitPopup() {
            if (shown || sessionStorage.getItem(SESSION_KEY)) return;
            shown = true;
            sessionStorage.setItem(SESSION_KEY, '1');
            exitOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeExitPopup() {
            exitOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }

        // Desktop: mouse leaves viewport top
        document.addEventListener('mouseleave', (e) => {
            if (e.clientY <= 0) showExitPopup();
        });

        // Mobile / fallback: show after 35 seconds on page
        setTimeout(showExitPopup, 35000);

        if (exitClose) exitClose.addEventListener('click', closeExitPopup);
        if (exitSkip)  exitSkip.addEventListener('click', closeExitPopup);
        if (exitCta)   exitCta.addEventListener('click', closeExitPopup);

        // Close on backdrop click
        exitOverlay.addEventListener('click', (e) => {
            if (e.target === exitOverlay) closeExitPopup();
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeExitPopup();
        });
    }

    // 13. Social Proof Counter — slowly tick up
    const quoteCounter = document.getElementById('quote-counter');
    if (quoteCounter) {
        // Start at a realistic number (18–29) and slowly tick every 45–90s
        const base = Math.floor(Math.random() * 12) + 18;
        quoteCounter.textContent = base;
        let current = base;
        function tickCounter() {
            const delay = (45 + Math.random() * 45) * 1000;
            setTimeout(() => {
                current = current < 50 ? current + 1 : 18 + Math.floor(Math.random() * 6);
                quoteCounter.textContent = current;
                quoteCounter.style.transition = 'transform 0.3s ease, color 0.3s ease';
                quoteCounter.style.transform = 'scale(1.25)';
                quoteCounter.style.color = '#c2410c';
                setTimeout(() => {
                    quoteCounter.style.transform = 'scale(1)';
                    quoteCounter.style.color = '#ea580c';
                }, 400);
                tickCounter();
            }, delay);
        }
        tickCounter();
    }

});
