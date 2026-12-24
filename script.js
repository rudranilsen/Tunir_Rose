
const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

const intro = document.getElementById("intro");
const envelope = document.querySelector(".envelope");
const openBtn = document.getElementById("openBtn");
const replayBtn = document.getElementById("replayBtn");
const caption = document.getElementById("caption");
const captionTitle = document.getElementById("captionTitle");
const captionText = document.getElementById("captionText");
const progress = document.getElementById("progress");

let W, H, particles = [], rosePoints = [], fallingPetals = [];
let animationStart = 0;
let running = false;
let animationFrame;

const TAU = Math.PI * 2;

function resize() {
    W = canvas.width = window.innerWidth * devicePixelRatio;
    H = canvas.height = window.innerHeight * devicePixelRatio;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

    W = window.innerWidth;
    H = window.innerHeight;

    makeRose();
}

window.addEventListener("resize", resize);

function rand(min, max) {
    return Math.random() * (max - min) + min;
}

function makeRose() {
    rosePoints = [];

    const cx = W * 0.5;
    const cy = H * 0.36;
    const scale = Math.min(W, H) * 0.30;

    // Outer petals
    for (let i = 0; i < 8500; i++) {
        const angle = rand(0, TAU);
        const radius = Math.sqrt(Math.random());

        const wave = Math.sin(angle * 5 + radius * 5) * 0.12;
        const r = scale * (0.35 + radius * 0.65 + wave);

        const x = Math.cos(angle) * r * 0.88;
        const y = Math.sin(angle) * r * 0.58;

        rosePoints.push({
            x: cx + x,
            y: cy + y,
            color: Math.random() > 0.5 ? "#ff315c" : "#b90e39",
            size: rand(0.6, 1.7)
        });
    }

    // Inner curled petals
    for (let i = 0; i < 3500; i++) {
        const angle = rand(0, TAU);
        const r = rand(4, scale * 0.42);

        const curl = Math.sin(angle * 4 + r * 0.04);

        rosePoints.push({
            x: cx + Math.cos(angle) * r * 0.7,
            y: cy + Math.sin(angle) * r * 0.5 + curl * 5,
            color: Math.random() > 0.5 ? "#ff6b82" : "#e51d4c",
            size: rand(0.6, 1.6)
        });
    }

    // Rose center
    for (let i = 0; i < 1000; i++) {
        const angle = i * 0.19;
        const r = 2 + i * 0.018;

        rosePoints.push({
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r * 0.75,
            color: "#ffb0bb",
            size: rand(0.7, 1.5)
        });
    }

    // Stem
    const stemTop = cy + scale * 0.30;
    const stemBottom = H * 0.91;

    for (let i = 0; i < 1900; i++) {
        const t = Math.random();
        const y = stemTop + t * (stemBottom - stemTop);
        const x = cx + Math.sin(t * 3) * scale * 0.09;

        rosePoints.push({
            x: x + rand(-2, 2),
            y,
            color: Math.random() > 0.5 ? "#54d66d" : "#168a43",
            size: rand(0.7, 1.7)
        });
    }

    // Leaves
    for (const side of [-1, 1]) {
        const leafX = cx + side * scale * 0.45;
        const leafY = H * 0.70;

        for (let i = 0; i < 1000; i++) {
            const t = Math.random();
            const width = Math.sin(t * Math.PI) * scale * 0.20;

            rosePoints.push({
                x: leafX + side * (t - 0.5) * scale * 0.35 + rand(-width, width),
                y: leafY - t * scale * 0.28 + rand(-3, 3),
                color: Math.random() > 0.5 ? "#38c75b" : "#087d39",
                size: rand(0.7, 1.5)
            });
        }
    }

    makeParticles();
}

function makeParticles() {
    particles = [];

    for (const point of rosePoints) {
        particles.push({
            x: W / 2 + rand(-20, 20),
            y: H * 0.42 + rand(-20, 20),
            tx: point.x,
            ty: point.y,
            color: point.color,
            size: point.size,
            speed: rand(0.025, 0.075),
            delay: rand(0, 2.2)
        });
    }

    // Extra particles for the heart burst
    for (let i = 0; i < 1800; i++) {
        particles.push({
            x: W / 2,
            y: H * 0.42,
            tx: W / 2 + rand(-W * 0.7, W * 0.7),
            ty: H * 0.42 + rand(-H * 0.7, H * 0.7),
            color: Math.random() > 0.5 ? "#ff5276" : "#ffd0d9",
            size: rand(0.7, 2),
            speed: rand(0.02, 0.07),
            delay: 0,
            burst: true,
            angle: rand(0, TAU),
            distance: rand(100, 450)
        });
    }
}

function drawEnvelope(time) {
    const cx = W / 2;
    const cy = H * 0.42;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.shadowBlur = 25;
    ctx.shadowColor = "#e83b60";

    ctx.fillStyle = "#a92848";
    ctx.fillRect(-85, -35, 170, 105);

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#d44765";
    ctx.beginPath();
    ctx.moveTo(-85, -35);
    ctx.lineTo(0, 20);
    ctx.lineTo(85, -35);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#8f1c3a";
    ctx.beginPath();
    ctx.moveTo(-85, 70);
    ctx.lineTo(0, 10);
    ctx.lineTo(85, 70);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ff8fa8";
    ctx.font = "38px Arial";
    ctx.textAlign = "center";
    ctx.fillText("♥", 0, 35);

    ctx.restore();
}

function drawParticles(time) {
    const elapsed = time - animationStart;
    const cx = W / 2;
    const cy = H * 0.42;

    ctx.clearRect(0, 0, W, H);

    // Stage 1: Envelope
    if (elapsed < 1.5) {
        drawEnvelope(elapsed);
        return;
    }

    // Stage 2: Heart particle explosion
    if (elapsed < 3.2) {
        const amount = (elapsed - 1.5) / 1.7;

        for (const p of particles) {
            if (!p.burst) continue;

            const distance = p.distance * amount;

            const x = cx + Math.cos(p.angle) * distance;
            const y = cy + Math.sin(p.angle) * distance;

            ctx.fillStyle = p.color;
            ctx.globalAlpha = 1 - amount * 0.35;
            ctx.beginPath();
            ctx.arc(x, y, p.size, 0, TAU);
            ctx.fill();
        }

        ctx.globalAlpha = 1;
        return;
    }

    // Stage 3: Rose formation
    const bloomTime = elapsed - 3.2;

    for (const p of particles) {
        if (p.burst) continue;

        const progress = Math.max(0, Math.min(1, (bloomTime - p.delay) / 3.8));

        p.x += (p.tx - p.x) * p.speed * (0.5 + progress);
        p.y += (p.ty - p.y) * p.speed * (0.5 + progress);

        ctx.globalAlpha = 0.35 + progress * 0.65;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = progress > 0.7 ? 5 : 0;
        ctx.shadowColor = p.color;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TAU);
        ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    if (elapsed > 7.5) {
        drawFallingPetals(time);
    }
}

function drawFallingPetals(time) {
    if (Math.random() < 0.08) {
        fallingPetals.push({
            x: rand(W * 0.2, W * 0.8),
            y: -10,
            size: rand(4, 9),
            speed: rand(0.5, 1.5),
            rotation: rand(0, TAU),
            color: Math.random() > 0.5 ? "#ff5276" : "#e92550"
        });
    }

    for (const p of fallingPetals) {
        p.y += p.speed;
        p.x += Math.sin(time * 0.001 + p.rotation) * 0.7;
        p.rotation += 0.01;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.8;

        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, TAU);
        ctx.fill();

        ctx.restore();
    }

    fallingPetals = fallingPetals.filter(p => p.y < H + 20);
}

function animate(time) {
    if (!running) return;

    drawParticles(time);

    const elapsed = time - animationStart;

    if (elapsed < 1.5) {
        progress.textContent = "01 / 04";
    } else if (elapsed < 3.2) {
        progress.textContent = "02 / 04";
    } else if (elapsed < 7.5) {
        progress.textContent = "03 / 04";
    } else {
        progress.textContent = "04 / 04";
        caption.classList.remove("hidden");
        replayBtn.classList.remove("hidden");
        captionTitle.textContent = "A rose for you.";
        captionText.textContent = "Some things are better shown than said.";
    }

    animationFrame = requestAnimationFrame(animate);
}

function startAnimation() {
    cancelAnimationFrame(animationFrame);

    running = false;
    fallingPetals = [];

    makeRose();

    caption.classList.add("hidden");
    replayBtn.classList.add("hidden");
    progress.classList.remove("hidden");

    animationStart = performance.now();
    running = true;

    requestAnimationFrame(animate);
}

openBtn.addEventListener("click", () => {
    envelope.classList.add("open");
    intro.classList.add("fade-out");

    setTimeout(() => {
        intro.classList.add("hidden");
        startAnimation();
    }, 900);
});

replayBtn.addEventListener("click", () => {
    startAnimation();
});

resize();
