
/* ==========================================
   KATHAVERSE - PARTICLE FORMATION V2
   INTRO SHOW ONLY ON FIRST VISIT
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const intro = document.getElementById("kathaverse-intro");

    if (!intro) return;

    // CHECK INTRO STATUS
    if (localStorage.getItem("kathaverseIntroPlayed") === "true") {
        intro.remove();
        return;
    }

    // SAVE INTRO STATUS
    localStorage.setItem("kathaverseIntroPlayed", "true");

    const canvas = document.getElementById("intro-particles");
    const ctx = canvas ? canvas.getContext("2d") : null;

    const enterButton = document.getElementById("enter-kathaverse");
    const skipButton = document.getElementById("skip-intro");

    let closed = false;
    let animationFrame;
    let autoCloseTimer;
    let particles = [];
    let targets = [];
    let startTime = performance.now();

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function resizeCanvas() {
        if (!canvas || !ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;

        canvas.style.width = window.innerWidth + "px";
        canvas.style.height = window.innerHeight + "px";

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        createTargets();
    }

    // GENERATE K-SHAPED PARTICLE TARGET
    function createTargets() {

        if (!canvas || !ctx) return;

        targets = [];

        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight * 0.39;

        const size = Math.min(
            90,
            window.innerWidth * 0.15
        );

        const left = centerX - size * 0.55;
        const right = centerX + size * 0.55;
        const top = centerY - size;
        const bottom = centerY + size;

        // Vertical Line of K
        for (let i = 0; i <= 40; i++) {

            const y = top + (bottom - top) * i / 40;

            targets.push({
                x: left,
                y: y
            });
        }

        // Upper Diagonal
        for (let i = 0; i <= 25; i++) {

            const t = i / 25;

            targets.push({
                x: left + (right - left) * t,
                y: centerY - (size * t)
            });
        }

        // Lower Diagonal
        for (let i = 0; i <= 25; i++) {

            const t = i / 25;

            targets.push({
                x: left + (right - left) * t,
                y: centerY + (size * t)
            });
        }

        // Fuller Particle Formation
        const base = [...targets];

        base.forEach(function (point) {

            targets.push({
                x: point.x + (Math.random() - 0.5) * 7,
                y: point.y + (Math.random() - 0.5) * 7
            });

        });

        // CREATE PARTICLES
        if (particles.length === 0) {

            particles = targets.map(function (target) {

                return {
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    targetX: target.x,
                    targetY: target.y,
                    size: Math.random() * 2.5 + 1,
                    speed: Math.random() * 0.035 + 0.025,
                    alpha: Math.random() * 0.6 + 0.4,
                    phase: Math.random() * Math.PI * 2
                };

            });

        } else {

            particles.forEach(function (particle, index) {

                const target = targets[index % targets.length];

                particle.targetX = target.x;
                particle.targetY = target.y;

            });

        }
    }

    // DRAW PARTICLE ANIMATION
    function drawParticles(time) {

        if (!ctx || closed || reducedMotion) return;

        ctx.clearRect(
            0,
            0,
            window.innerWidth,
            window.innerHeight
        );

        const elapsed = time - startTime;

        const formation = Math.min(
            1,
            Math.max(0, (elapsed - 700) / 1900)
        );

        particles.forEach(function (particle) {

            const floatX =
                Math.sin(time * 0.001 + particle.phase) * 3;

            const floatY =
                Math.cos(time * 0.0012 + particle.phase) * 3;

            const targetX = particle.targetX + floatX;
            const targetY = particle.targetY + floatY;

            particle.x +=
                (targetX - particle.x) * particle.speed * 1.5;

            particle.y +=
                (targetY - particle.y) * particle.speed * 1.5;

            const distance = Math.hypot(
                particle.x - targetX,
                particle.y - targetY
            );

            const opacity = particle.alpha *
                (0.45 + formation * 0.55) *
                Math.min(1, Math.max(0.2, distance / 30));

            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(202, 160, 255, ${opacity})`;

            ctx.shadowBlur = 12;
            ctx.shadowColor = "#a66bff";

            ctx.fill();

        });

        ctx.shadowBlur = 0;

        animationFrame = requestAnimationFrame(drawParticles);
    }

    // CLOSE INTRO
    function closeIntro() {

        if (closed) return;

        closed = true;

        clearTimeout(autoCloseTimer);

        cancelAnimationFrame(animationFrame);

        intro.classList.add("intro-hidden");

        setTimeout(function () {

            if (intro.parentNode) {
                intro.remove();
            }

        }, 850);
    }

    // ENTER BUTTON
    if (enterButton) {
        enterButton.addEventListener("click", closeIntro);
    }

    // SKIP BUTTON
    if (skipButton) {
        skipButton.addEventListener("click", closeIntro);
    }

    // START ANIMATION
    if (canvas && ctx && !reducedMotion) {

        resizeCanvas();

        animationFrame = requestAnimationFrame(drawParticles);

        window.addEventListener("resize", resizeCanvas);
    }

    // AUTO CLOSE AFTER 8 SECONDS
    autoCloseTimer = setTimeout(closeIntro, 8000);

});
