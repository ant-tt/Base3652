// emoji-rain.js  (ES MODULE)

export function startEmojiRain({ canvasId = "emojiRain", alphabet }) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext("2d");

    const rainEmojis = alphabet;
    const spriteCache = new Map();

    function createSprite(emoji, size) {
        const pad = Math.ceil(size * 0.35);
        const off = document.createElement("canvas");
        off.width = size + pad * 2;
        off.height = size + pad * 2;

        const c = off.getContext("2d");
        c.font = `${size}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
        c.textBaseline = "top";
        c.fillText(emoji, pad, pad);
        return off;
    }

    function getSprite(emoji, size) {
        const key = emoji + "#" + size;
        if (!spriteCache.has(key)) {
            spriteCache.set(key, createSprite(emoji, size));
        }
        return spriteCache.get(key);
    }

    let drops = [];
    let dropCount = 80;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        dropCount = Math.floor(canvas.width / 16);
        drops = [];

        for (let i = 0; i < dropCount; i++) {
            const size = 20 + Math.random() * 60;

            drops.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,

                vx: (Math.random() - 0.5) * 2.5,
                vy: 0.5 + Math.random() * 2,

                size,
                radius: size * 0.45,

                emoji: rainEmojis[Math.floor(Math.random() * rainEmojis.length)]
            });
        }
    }

    window.addEventListener("resize", resize);
    resize();

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const SEPARATION_STRENGTH = 0.05;

        for (let i = 0; i < drops.length; i++) {
            for (let j = i + 1; j < drops.length; j++) {
                const a = drops[i];
                const b = drops[j];

                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy);
                const minDist = a.radius + b.radius;

                if (dist < minDist && dist > 0) {
                    const overlap = minDist - dist;
                    const nx = dx / dist;
                    const ny = dy / dist;

                    const push = overlap * SEPARATION_STRENGTH;

                    a.x -= nx * push;
                    a.y -= ny * push;

                    b.x += nx * push;
                    b.y += ny * push;

                    a.vx -= nx * 0.9;
                    a.vy -= ny * 0.9;

                    b.vx += nx * 0.9;
                    b.vy += ny * 0.7;

                    // PLAY COLLISION SOUND
                    const base = document.getElementById("collisionSound");
                    const chance = Math.random();
                    if (base && chance < 0.01) {
                        const clone = base.cloneNode(true);
                        // remove when finished
                        clone.addEventListener("ended", () => {
                            clone.remove();
                        });

                        // safety cleanup
                        setTimeout(() => clone.remove(), 3000);

                        clone.play().catch(() => {});
                    }
                }
            }
        }

        for (let d of drops) {
            d.x += d.vx;
            d.y += d.vy;

            d.vy += 0.015;
            d.vx *= 0.995;

            if (d.x < 0) { d.x = 0; d.vx = Math.abs(d.vx); }
            if (d.x > canvas.width) { d.x = canvas.width; d.vx = -Math.abs(d.vx); }

            if (d.y > canvas.height + 150) {
                d.y = -120;
                d.x = Math.random() * canvas.width;

                const size = 20 + Math.random() * 60;
                d.size = size;
                d.radius = size * 0.45;

                d.vx = (Math.random() - 0.5) * 2.5;
                d.vy = 0.5 + Math.random() * 2;

                const newEmoji = rainEmojis[Math.floor(Math.random() * rainEmojis.length)];
                d.emoji = newEmoji;

                if (newEmoji === "😱") {
                    const scream = document.getElementById("screamSound");
                    if (scream) {
                        scream.currentTime = 0;
                        scream.play().catch(() => {});
                    }
                }
            }

            const sprite = getSprite(d.emoji, d.size);
            ctx.drawImage(sprite, d.x - sprite.width / 2, d.y - sprite.height / 2);
        }

        requestAnimationFrame(draw);
    }

    draw();
}
