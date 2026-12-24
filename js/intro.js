
/* ==========================================
   KATHAVERSE - PARTICLE FORMATION V2
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const intro = document.getElementById("kathaverse-intro");

    if (!intro) return;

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

    // Generate a K-shaped particle target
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

        // Vertical line of K
        for (let i = 0; i <= 40; i++) {
            const y = top + (bottom - top) * i / 40;
            targets.push({
                x: left,
                y: y
            });
        }

        // Upper diagonal
        for (let i = 0; i <= 25; i++) {
            const t = i / 25;
            targets.push({
                x: left + (right - left) * t,
                y: centerY - (size * t)
            });
        }

        // Lower diagonal
        for (let i = 0; i <= 25; i++) {
            const t = i / 25;
            targets.push({
                x: left + (right - left) * t,
                y: centerY + (size * t)
            });
        }

        // Create more points around K for fuller formation
        const base = [...targets];

        base.forEach(function (point) {
            targets.push({
                x: point.x + (Math.random() - .5) * 7,
                y: point.y + (Math.random() - .5) * 7
            });
        });

        // Create particles only once
        if (particles.length === 0) {
            particles = targets.map(function (target) {
                return {
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    targetX: target.x,
                    targetY: target.y,
                    size: Math.random() * 2.5 + 1,
                    speed: Math.random() * .035 + .025,
                    alpha: Math.random() * .6 + .4,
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

    function drawParticles(time) {
        if (!ctx || closed || reducedMotion) return;

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        const elapsed = time - startTime;

        // Particles begin forming K after 0.7 seconds
        const formation = Math.min(
            1,
            Math.max(0, (elapsed - 700) / 1900)
        );

        particles.forEach(function (particle) {

            const floatX = Math.sin(time * .001 + particle.phase) * 3;
            const floatY = Math.cos(time * .0012 + particle.phase) * 3;

            const targetX = particle.targetX + floatX;
            const targetY = particle.targetY + floatY;

            particle.x += (targetX - particle.x) * particle.speed * 1.5;
            particle.y += (targetY - particle.y) * particle.speed * 1.5;

            const distance = Math.hypot(
                particle.x - targetX,
                particle.y - targetY
            );

            const opacity = particle.alpha *
                (0.45 + formation * 0.55) *
                Math.min(1, Math.max(.2, distance / 30));

            ctx.beginPath();
            ctx.arc(
                particle.x,
                particle.y,
                particle.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = `rgba(202, 160, 255, ${opacity})`;
            ctx.shadowBlur = 12;
            ctx.shadowColor = "#a66bff";
            ctx.fill();
        });

        ctx.shadowBlur = 0;

        animationFrame = requestAnimationFrame(drawParticles);
    }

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

    if (enterButton) {
        enterButton.addEventListener("click", closeIntro);
    }

    if (skipButton) {
        skipButton.addEventListener("click", closeIntro);
    }

    if (canvas && ctx && !reducedMotion) {
        resizeCanvas();
        animationFrame = requestAnimationFrame(drawParticles);

        window.addEventListener("resize", resizeCanvas);
    }

    // Auto close after 8 seconds
    autoCloseTimer = setTimeout(closeIntro, 8000);

});
