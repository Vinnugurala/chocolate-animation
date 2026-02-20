document.addEventListener('DOMContentLoaded', () => {

    // 0. Theme Toggle Logic
    const themeToggleBtn = document.getElementById('themeToggle');
    const sunIcon = document.querySelector('.sun-icon');
    const moonIcon = document.querySelector('.moon-icon');
    const body = document.body;

    // Check local storage for saved theme preference
    const savedTheme = localStorage.getItem('velourTheme');
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            body.classList.toggle('light-mode');

            if (body.classList.contains('light-mode')) {
                localStorage.setItem('velourTheme', 'light');
                sunIcon.style.display = 'none';
                moonIcon.style.display = 'block';
            } else {
                localStorage.setItem('velourTheme', 'dark');
                sunIcon.style.display = 'block';
                moonIcon.style.display = 'none';
            }
        });
    }

    // 1. Accessibility Check
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
        const revealElements = document.querySelectorAll('.reveal-up, .reveal-fade');

        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Add class to trigger CSS transition
                    entry.target.classList.add('is-revealed');
                } else {
                    entry.target.classList.remove('is-revealed');
                }
            });
        }, {
            root: null,
            rootMargin: '0px 0px -10% 0px', // Trigger slightly before the element enters the viewport
            threshold: 0.1
        });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        // If reduced motion is selected, reveal everything immediately
        document.querySelectorAll('.reveal-up, .reveal-fade').forEach(el => {
            el.classList.add('is-revealed');
        });
    }

    // 3. Subtle Parallax Effect (Apple-style scroll interaction)
    if (!prefersReducedMotion) {
        const parallaxElements = document.querySelectorAll('.parallax-element');

        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;

            // Note: Since we use RequestAnimationFrame ideally for performance, 
            // a simple implementation here is sufficient for subtle movements.
            window.requestAnimationFrame(() => {
                parallaxElements.forEach(el => {
                    const speed = el.getAttribute('data-speed') || 0.5;
                    const yPos = -(scrolled * speed);
                    // Restrict movement to a reasonable range
                    if (Math.abs(yPos) < 500) {
                        el.style.transform = `translateY(${yPos}px)`;
                    }
                });
            });
        });
    }

    // 4. Hero Animation Sequence (Canvas Scrubbing)
    const canvas = document.getElementById('hero-sequence-canvas');
    if (canvas && !prefersReducedMotion) {
        const context = canvas.getContext('2d');
        const frameCount = 192; // ezgif sequence has 192 frames
        const currentFrame = index => (
            `images/velour/hero/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
        )

        // Preload images
        const images = [];
        let loadedFrames = 0;
        for (let i = 1; i <= frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);
            images.push(img);
        }

        // Draw initial frame
        images[0].onload = render;

        function render() {
            if (images[0].width === 0) return; // Wait until loaded

            const currentImg = images[loadedFrames] || images[0];

            // Set canvas size to match the viewport dimensions
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            // Calculate scale to "contain" the image in the web page center
            const hRatio = canvas.width / currentImg.width;
            const vRatio = canvas.height / currentImg.height;
            const ratio = Math.min(hRatio, vRatio); // Use min for contain effect
            const drawWidth = currentImg.width * ratio;
            const drawHeight = currentImg.height * ratio;
            const centerShift_x = (canvas.width - drawWidth) / 2;
            const centerShift_y = (canvas.height - drawHeight) / 2;

            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(currentImg, 0, 0, currentImg.width, currentImg.height,
                centerShift_x, centerShift_y, drawWidth, drawHeight);
        }

        // Scrub frames automatically on slight scroll
        let sequencePlayed = false;
        const playObj = { frame: 0 };

        window.addEventListener('scroll', () => {
            // Trigger auto-play on a very slight scroll (e.g. 10px)
            if (window.scrollY > 10 && !sequencePlayed) {
                sequencePlayed = true;

                // Use GSAP to animate the frame index from 0 to 191 continuously
                if (window.gsap) {
                    window.gsap.to(playObj, {
                        frame: frameCount - 1,
                        duration: 4.5, // 4.5 seconds for optimal 42fps fluid Apple-style intro
                        ease: "power2.inOut",
                        onUpdate: () => {
                            loadedFrames = Math.round(playObj.frame);
                            render();
                        }
                    });
                }
            } else if (window.scrollY === 0 && sequencePlayed) {
                // Reset the sequence when user scrolls back to the very top
                sequencePlayed = false;

                // Animate back to the first frame smoothly to prepare for replay
                if (window.gsap) {
                    window.gsap.to(playObj, {
                        frame: 0,
                        duration: 2, // Slower 2s rewind
                        ease: "power1.inOut",
                        onUpdate: () => {
                            loadedFrames = Math.round(playObj.frame);
                            render();
                        }
                    });
                }
            }
        });

        // Re-render on resize
        window.addEventListener('resize', render);
    }

    // 5. Cinematic "Chocolate Blast" Transition (Apple-Style)
    if (!prefersReducedMotion && window.gsap) {
        // Create container and pieces dynamically to keep HTML clean
        const blastContainer = document.createElement('div');
        blastContainer.classList.add('chocolate-blast-container');
        document.body.appendChild(blastContainer);

        const pieceCount = 35;
        const pieces = [];

        for (let i = 0; i < pieceCount; i++) {
            const piece = document.createElement('div');
            piece.classList.add('chocolate-piece');

            // Random sizes: mostly small/medium, a few large hero pieces
            const size = Math.random() > 0.8 ?
                Math.floor(Math.random() * 80 + 60) : // large: 60px - 140px 
                Math.floor(Math.random() * 30 + 10);  // small: 10px - 40px

            piece.style.width = `${size}px`;
            piece.style.height = `${size}px`;

            // Randomly skew border radii for organic chocolate chunk shapes
            const br = () => Math.floor(Math.random() * 30 + 10) + '%';
            piece.style.borderRadius = `${br()} ${br()} ${br()} ${br()}`;

            // Optionally add gold tint to a few pieces
            if (Math.random() > 0.85) {
                piece.style.backgroundColor = 'var(--velour-gold)';
            }

            blastContainer.appendChild(piece);
            pieces.push({
                element: piece,
                // Pre-calculate randomized explosion vectors (viewport coordinates)
                targetX: (Math.random() - 0.5) * window.innerWidth * 2.5,
                targetY: (Math.random() - 0.5) * window.innerHeight * 2.5,
                targetRotation: (Math.random() - 0.5) * 720,
                targetScale: Math.random() * 3 + 1
            });
        }

        let blastTriggered = false;

        const handleBlastScroll = () => {
            if (blastTriggered) return;

            // Trigger blast immediately upon leaving the Hero section
            if (window.scrollY > 50) {
                blastTriggered = true;

                // Construct the Apple-style high-velocity timeline
                const tl = window.gsap.timeline();

                // Immediately show the pieces at the center
                tl.set('.chocolate-piece', { opacity: 1, scale: 0.1 });

                // Staggered outward explosion with power4.out friction
                pieces.forEach((p, i) => {
                    tl.to(p.element, {
                        x: p.targetX,
                        y: p.targetY,
                        rotation: p.targetRotation,
                        scale: p.targetScale,
                        opacity: 0, // fade out as they reach the edges
                        duration: 1.5 + Math.random() * 1.5, // 1.5s to 3s lingering decay
                        ease: "power4.out",
                    }, i * 0.01); // ultra-tight stagger for organic burst
                });

                // Clean up the DOM once the longest animation finishes
                tl.eventCallback("onComplete", () => {
                    blastContainer.remove();
                });

                // Remove the scroll listener since this is a one-time event
                window.removeEventListener('scroll', handleBlastScroll);
            }
        };

        window.addEventListener('scroll', handleBlastScroll);
    }
});
