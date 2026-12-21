// Portrait d'ouverture : des centaines de petits curseurs arrivent des bords, forment la photo
// de profil, puis s'écartent pour laisser place au site.

const FORM = 0.95;   // temps pour que le portrait soit formé (s)
const HOLD = 0.4;    // temps où on le regarde
const LEAVE = 0.55;  // dispersion
const SHADES = 14;
const CROP = [40, 300, 590, 737]; // visage dans la photo d'origine (x, y, largeur, hauteur)
const PHOTO_W = 853;

// Dégradé du portrait pop art du site : noir > vert > vert clair > blanc
const RAMP = [[10, 40, 32], [16, 125, 92], [80, 210, 155], [236, 255, 245]];
const shade = (v) => {
    const i = Math.min(2, Math.floor(v * 3)), f = v * 3 - i;
    return RAMP[i].map((c, k) => Math.round(c + (RAMP[i + 1][k] - c) * f)).join(", ");
};

const drawSprites = () => Array.from({ length: SHADES }, (_, i) => {
    const c = document.createElement("canvas"), ctx = c.getContext("2d");
    c.width = c.height = 32;
    ctx.fillStyle = `rgb(${shade(i / (SHADES - 1))})`;
    ctx.beginPath();
    ctx.moveTo(6, 2);
    ctx.lineTo(6, 28);
    ctx.lineTo(13, 21.5);
    ctx.lineTo(24.5, 21);
    ctx.closePath();
    ctx.fill();
    return c;
});

export function createPortrait(src, W, H) {
    const height = Math.min(H * 0.72, W * 1.02, 540), cell = W < 700 ? 4.4 : 6.3;
    const rows = Math.round(height / cell), cols = Math.round((rows * CROP[2]) / CROP[3]);
    const dots = [], sprites = drawSprites(), img = new Image();
    let start = -1, gone = -1;

    img.onload = () => {
        const c = document.createElement("canvas"), ctx = c.getContext("2d", { willReadFrequently: true });
        c.width = cols;
        c.height = rows;
        const k = img.width / PHOTO_W;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, CROP[0] * k, CROP[1] * k, CROP[2] * k, CROP[3] * k, 0, 0, cols, rows);
        const { data } = ctx.getImageData(0, 0, cols, rows);
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const i = (y * cols + x) * 4;
            const light = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
            // Bords fondus dans le noir, en ovale
            const u = (x / cols) * 2 - 1, v = (y / rows) * 2 - 1, edge = 1 - (Math.abs(u) ** 2.6 + Math.abs(v) ** 2.6);
            if (edge < 0.04 + Math.random() * 0.1) continue;
            const tone = Math.min(1, Math.max(0, light - 0.05) ** 0.58 * 1.08) * Math.min(1, 0.35 + edge * 1.6);
            const a = Math.random() * Math.PI * 2, far = Math.hypot(W, H) * (0.5 + Math.random() * 0.25);
            const tx = W / 2 + (x - cols / 2) * cell, ty = H / 2 + (y - rows / 2) * cell;
            dots.push({
                tx, ty,
                fx: W / 2 + Math.cos(a) * far, fy: H / 2 + Math.sin(a) * far,
                // Point de passage décalé : les trajets tournent autour du centre
                mx: W / 2 + Math.cos(a + 1.5) * far * 0.42, my: H / 2 + Math.sin(a + 1.5) * far * 0.42,
                size: cell * (0.95 + tone * 0.75),
                sprite: sprites[Math.round(tone * (SHADES - 1))],
                wait: Math.random() * 0.3,
                out: Math.atan2(ty - H / 2, tx - W / 2) + (Math.random() - 0.5) * 0.9,
                speed: 0.5 + Math.random() * 0.9,
            });
        }
    };
    img.src = src;

    return {
        half: [(cols * cell) / 2, height / 2],
        // Le site peut se construire : portrait vu, ou photo trop lente à arriver
        done: (clock) => (start < 0 ? clock > 1.6 : clock > start + FORM + HOLD),
        leave(clock) { if (gone < 0) gone = clock; },
        over: (clock) => gone >= 0 && clock > gone + LEAVE,
        draw(ctx, clock) {
            if (!dots.length) return;
            if (start < 0) start = clock;
            const out = gone < 0 ? 0 : (clock - gone) / LEAVE;
            ctx.globalAlpha = Math.max(0, 1 - out);
            for (const d of dots) {
                const k = Math.min(1, Math.max(0, (clock - start - d.wait) / (FORM - 0.3)));
                if (!k) continue;
                const t = 1 - (1 - k) ** 3, u = 1 - t;
                let x = u * u * d.fx + 2 * u * t * d.mx + t * t * d.tx;
                let y = u * u * d.fy + 2 * u * t * d.my + t * t * d.ty;
                if (out > 0) {
                    const push = out * out * d.speed * W * 0.55;
                    x += Math.cos(d.out) * push;
                    y += Math.sin(d.out) * push;
                }
                ctx.drawImage(d.sprite, x - d.size / 2, y - d.size / 2, d.size, d.size);
            }
            ctx.globalAlpha = 1;
        },
    };
}
