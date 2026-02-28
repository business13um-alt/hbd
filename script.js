// --- Particle Background System ---
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');

let width, height, particles;

// Customized color palette for Irsa (pinks, golds, warm oranges)
const colors = [
    { r: 255, g: 154, b: 158 }, // Pink
    { r: 254, g: 207, b: 239 }, // Light Pink
    { r: 252, g: 234, b: 187 }, // Light Gold
    { r: 248, g: 181, b: 0 },   // Deep Gold
    { r: 255, g: 126, b: 95 }   // Coral
];

function initCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    particles = [];

    const particleCount = window.innerWidth < 768 ? 50 : 120;

    for (let i = 0; i < particleCount; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2.5 + 0.5,
            vx: Math.random() * 0.4 - 0.2,
            vy: Math.random() * 0.4 - 0.2,
            color: `rgba(${color.r}, ${color.g}, ${color.b}, ${Math.random() * 0.5 + 0.3})`,
            connectColor: `rgba(${color.r}, ${color.g}, ${color.b}, ` // We append opacity later
        });
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
            let p2 = particles[j];
            let distSq = (p.x - p2.x) * (p.x - p2.x) + (p.y - p2.y) * (p.y - p2.y);
            let connectDistSq = window.innerWidth < 768 ? 3500 : 7000;

            if (distSq < connectDistSq) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                let opacity = 1 - (distSq / connectDistSq);
                // Use the color of the first particle for the line
                ctx.strokeStyle = p.connectColor + (opacity * 0.15) + ")";
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animateParticles);
}

window.addEventListener('resize', initCanvas);
initCanvas();
animateParticles();

// --- Gift Opening Animation Logic ---
const introSection = document.getElementById('intro');
const mainContent = document.getElementById('main-content');
const glassCard = document.querySelector('.glass-card');
const messages = document.querySelectorAll('.msg-card');
const nextBtn = document.getElementById('next-btn');
const surpriseBtn = document.getElementById('surprise-btn');

let currentMsgIndex = 0;
let hasStarted = false;

// Remove 'active-msg' class from HTML initially via JS to let GSAP handle it perfectly
messages.forEach(msg => msg.classList.remove('active-msg'));

// Initial click state
introSection.addEventListener('click', () => {
    if (hasStarted) return;
    hasStarted = true;

    // 1. Realistic 3D Bounce and slight scale variation
    gsap.to('.gift-box', {
        scale: 1.15,
        y: -25,
        yoyo: true,
        repeat: 3,
        duration: 0.15,
        ease: "power1.inOut",
        onComplete: () => {
            // Give it one final pop down before opening
            gsap.to('.gift-box', {
                scale: 0.9,
                y: 10,
                duration: 0.1,
                onComplete: () => {
                    // 2. Fade out intro
                    gsap.to(introSection, {
                        opacity: 0,
                        duration: 0.8,
                        ease: "power2.inOut",
                        onComplete: () => {
                            introSection.style.display = 'none';
                            mainContent.classList.remove('hidden');

                            // Small ambient pop of confetti to open the gift
                            playSmallConfetti();

                            // 3. Reveal the main card
                            gsap.to(glassCard, {
                                opacity: 1,
                                scale: 1,
                                duration: 1.2,
                                ease: "back.out(1.5)"
                            });

                            // 4. Reveal "Happy Birthday Irsa" title
                            gsap.fromTo('.title',
                                { y: -30, opacity: 0 },
                                { y: 0, opacity: 1, duration: 1, delay: 0.5, ease: "power2.out" }
                            );

                            // 5. Reveal First Message
                            gsap.to(messages[currentMsgIndex], {
                                opacity: 1,
                                y: 0,
                                scale: 1,
                                rotationX: 0,
                                duration: 1,
                                delay: 1,
                                ease: "back.out(1.2)"
                            });

                            // 6. Reveal the "Next" button
                            gsap.to(nextBtn, {
                                opacity: 1,
                                y: 0,
                                duration: 0.8,
                                delay: 1.8,
                                ease: "power1.out",
                                onComplete: () => {
                                    nextBtn.style.pointerEvents = "auto";
                                    // Ensure inline transform doesn't override hover transitions forever
                                    nextBtn.style.transform = "";
                                }
                            });
                        }
                    });
                }
            });
        }
    });
});

// Click "Next" to cycle through messages
nextBtn.addEventListener('click', () => {
    if (currentMsgIndex >= messages.length - 1) return; // Finished

    // A little pop of magic!
    playSmallConfetti();

    const prevMsg = messages[currentMsgIndex];
    currentMsgIndex++;
    const nextMsg = messages[currentMsgIndex];

    const tl = gsap.timeline();

    // 1. Hide current message elegantly
    tl.to(prevMsg, {
        opacity: 0,
        y: -30,
        scale: 0.9,
        rotationX: 10,
        duration: 0.6,
        ease: "power2.in"
    });

    // 2. Show next message
    tl.to(nextMsg, {
        opacity: 1,
        y: 0,
        scale: 1,
        rotationX: 0,
        duration: 0.8,
        ease: "back.out(1.2)"
    }, "-=0.2"); // Overlap slightly to feel seamless

    // 3. Check if it's the last message
    if (currentMsgIndex === messages.length - 1) {
        // Swap Buttons elegantly
        gsap.to(nextBtn, {
            opacity: 0,
            y: 20,
            duration: 0.4,
            ease: "power2.in",
            onComplete: () => {
                nextBtn.style.display = 'none';
                surpriseBtn.style.display = 'block';

                gsap.fromTo(surpriseBtn,
                    { opacity: 0, y: 20 },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.8,
                        ease: "back.out(1.5)",
                        onComplete: () => {
                            surpriseBtn.style.transform = "";
                        }
                    }
                );
            }
        });
    }
});

function playSmallConfetti() {
    confetti({
        particleCount: 25,
        spread: 40,
        origin: { y: 0.6 },
        colors: ['#ff9a9e', '#fecfef', '#fceabb', '#f8b500']
    });
}

// Finale Confetti Explosion
surpriseBtn.addEventListener('click', (e) => {
    e.stopPropagation();

    const duration = 6 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 40, spread: 360, ticks: 60, zIndex: 100 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function () {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 60 * (timeLeft / duration);

        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.6, 0.9), y: Math.random() - 0.2 },
            colors: ['#ff7e5f', '#feb47b', '#fceabb', '#f8b500']
        });
    }, 250);
});

// --- Premium Interaction Effects ---

// 1. 3D Parallax Tilt Effect
document.addEventListener('mousemove', (e) => {
    // Only apply if main content is visible or intro is visible
    const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
    const yAxis = (window.innerHeight / 2 - e.pageY) / 25;

    // Tilt Gift Box
    gsap.to('.gift-icon-container', {
        rotationY: xAxis,
        rotationX: -yAxis,
        ease: 'power1.out',
        transformPerspective: 1000,
        transformOrigin: 'center'
    });

    // Tilt Glass Card
    gsap.to('.glass-card', {
        rotationY: xAxis,
        rotationX: -yAxis,
        ease: 'power1.out',
        transformPerspective: 1000,
        transformOrigin: 'center'
    });
});

// 2. Magnetic Buttons Effect
const buttons = document.querySelectorAll('.action-btn');
buttons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        gsap.to(btn, {
            x: x * 0.3,
            y: y * 0.3,
            duration: 0.3,
            ease: "power2.out"
        });
    });

    btn.addEventListener('mouseleave', () => {
        gsap.to(btn, {
            x: 0,
            y: 0,
            duration: 0.5,
            ease: "elastic.out(1, 0.3)"
        });
    });
});

// 3. Magical Cursor Trail
document.addEventListener('mousemove', (e) => {
    // Only create sparks sparingly for performance
    if (Math.random() > 0.5) return;

    const spark = document.createElement('div');
    spark.className = 'magic-spark';
    document.body.appendChild(spark);

    // Position at cursor
    spark.style.left = e.pageX + 'px';
    spark.style.top = e.pageY + 'px';

    // Animate falling and fading
    gsap.to(spark, {
        y: "+=50",
        x: "+=" + (Math.random() * 40 - 20),
        opacity: 0,
        scale: 0,
        duration: 1 + Math.random(),
        ease: "power1.out",
        onComplete: () => {
            spark.remove();
        }
    });
});

// 4. Shooting Stars Background Effect
function createShootingStar() {
    const star = document.createElement('div');
    star.className = 'shooting-star';
    document.body.appendChild(star);

    // Random starting position (top or left edge)
    const isTop = Math.random() > 0.5;
    const startX = isTop ? Math.random() * window.innerWidth : -100;
    const startY = isTop ? -100 : Math.random() * window.innerHeight;

    star.style.left = startX + 'px';
    star.style.top = startY + 'px';

    // Animate across screen
    const angle = Math.PI / 4; // 45 degrees
    const distance = Math.max(window.innerWidth, window.innerHeight) * 1.5;

    gsap.to(star, {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        duration: Math.random() * 1.5 + 1.5,
        ease: "power0.none",
        onComplete: () => {
            star.remove();
        }
    });

    // Schedule next shooting star
    setTimeout(createShootingStar, Math.random() * 4000 + 2000); // 2-6 seconds
}

// Start shooting stars
setTimeout(createShootingStar, 2000);
