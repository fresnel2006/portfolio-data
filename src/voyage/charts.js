// Les graphiques en volume qui flottent dans le tourbillon : barres, anneau, courbe, base de données, tableau.
// Un décor, sans chiffre : les vraies données sont dans les captures.
import { GAP, clamp, mix, mul, pose, smooth } from "./camera.js";

// ─── Formes simples : position, normale, uv ──────────────────────────────────

const face = (out, n, a, b, c, d) => { for (const p of [a, b, c, a, c, d]) out.push(...p, ...n, 0.5, 0.5); };

// Un cube posé sur y = 0
function box() {
    const o = [], h = 0.5;
    face(o, [0, 0, 1], [-h, 0, h], [h, 0, h], [h, 1, h], [-h, 1, h]);
    face(o, [0, 0, -1], [-h, 0, -h], [h, 0, -h], [h, 1, -h], [-h, 1, -h]);
    face(o, [1, 0, 0], [h, 0, h], [h, 0, -h], [h, 1, -h], [h, 1, h]);
    face(o, [-1, 0, 0], [-h, 0, h], [-h, 0, -h], [-h, 1, -h], [-h, 1, h]);
    face(o, [0, 1, 0], [-h, 1, h], [h, 1, h], [h, 1, -h], [-h, 1, -h]);
    face(o, [0, -1, 0], [-h, 0, h], [h, 0, h], [h, 0, -h], [-h, 0, -h]);
    return o;
}

// Une part d'anneau (ou un disque si le trou vaut 0), épaisse, de l'angle a à l'angle b
function slice(a, b, hole, thick) {
    const o = [], z = thick / 2, steps = Math.max(Math.ceil((b - a) * 7), 2), at = (r, t, y) => [r * Math.cos(t), r * Math.sin(t), y];
    for (let k = 0; k < steps; k++) {
        const s = mix(a, b, k / steps), e = mix(a, b, (k + 1) / steps), m = (s + e) / 2;
        face(o, [0, 0, 1], at(hole, s, z), at(1, s, z), at(1, e, z), at(hole, e, z));
        face(o, [0, 0, -1], at(hole, s, -z), at(1, s, -z), at(1, e, -z), at(hole, e, -z));
        face(o, at(1, m, 0), at(1, s, -z), at(1, e, -z), at(1, e, z), at(1, s, z));
        if (hole) face(o, at(-1, m, 0), at(hole, s, -z), at(hole, e, -z), at(hole, e, z), at(hole, s, z));
    }
    if (b - a < 6.28) {
        face(o, [Math.sin(a), -Math.cos(a), 0], at(hole, a, -z), at(1, a, -z), at(1, a, z), at(hole, a, z));
        face(o, [-Math.sin(b), Math.cos(b), 0], at(hole, b, -z), at(1, b, -z), at(1, b, z), at(hole, b, z));
    }
    return o;
}

function ball() {
    const o = [], at = (u, v) => { const t = u * Math.PI / 4, p = v * Math.PI / 6 - Math.PI / 2; return [Math.cos(t) * Math.cos(p), Math.sin(p), Math.sin(t) * Math.cos(p)]; };
    for (let v = 0; v < 6; v++) for (let u = 0; u < 8; u++) {
        for (const p of [at(u, v), at(u + 1, v), at(u + 1, v + 1), at(u, v), at(u + 1, v + 1), at(u, v + 1)]) o.push(...p, ...p, 0.5, 0.5);
    }
    return o;
}

// ─── Assemblages : [forme, teinte, matrice] ──────────────────────────────────

// Teintes : 0 la couleur du moment, 1 presque blanc, 2 foncé
const local = (x, y, z, sx, sy, sz, turn = 0) => {
    const c = Math.cos(turn), s = Math.sin(turn);
    return new Float32Array([sx * c, sx * s, 0, 0, -sy * s, sy * c, 0, 0, 0, 0, sz, 0, x, y, z, 1]);
};
const CUTS = [[0.08, 2.5, 0], [2.58, 4.1, 1], [4.18, 5.3, 2], [5.38, 6.28, 0]];
const HEIGHTS = [0.45, 0.8, 0.6, 1.1, 1.4], POINTS = [0, 0.5, 0.3, 0.85, 0.7, 1.3];

const MODELS = {
    bars: (time) => [
        ["box", 2, local(0, -0.76, 0, 2, 0.06, 0.5)],
        ...HEIGHTS.map((h, i) => ["box", i === 4 ? 1 : 0, local((i - 2) * 0.38, -0.7, 0, 0.27, h * (0.8 + 0.2 * Math.sin(time * 1.1 + i * 1.3)), 0.27)]),
    ],
    donut: (time) => CUTS.map(([a, b, tint], i) => {
        const m = (a + b) / 2, out = 0.05 + (i === 1 ? 0.09 + 0.07 * Math.sin(time * 1.2) : 0);
        return [`slice${i}`, tint, local(Math.cos(m) * out, Math.sin(m) * out, 0, 0.9, 0.9, 0.9)];
    }),
    line: (time) => {
        const spot = (i) => [(i - 2.5) * 0.42, POINTS[i] * 1.05 - 0.65 + 0.06 * Math.sin(time * 1.3 + i)];
        return POINTS.flatMap((_, i) => {
            const [x, y] = spot(i), dot = ["ball", 1, local(x, y, 0, 0.1, 0.1, 0.1)];
            if (i === POINTS.length - 1) return [dot];
            const [a, b] = spot(i + 1), long = Math.hypot(a - x, b - y);
            return [dot, ["box", 0, local(x, y, 0, 0.075, long, 0.16, Math.atan2(b - y, a - x) - Math.PI / 2)]];
        });
    },
    base: () => [0, 1, 2].map((i) => ["disc", i === 2 ? 1 : 0, new Float32Array([0.72, 0, 0, 0, 0, 0, 0.72, 0, 0, 0.72, 0, 0, 0, (i - 1) * 0.5, 0, 1])]),
    table: (time) => {
        const lit = Math.floor(time * 0.8) % 9;
        return [["box", 1, local(0, 0.5, 0, 1.76, 0.3, 0.14)], ...Array.from({ length: 9 }, (_, i) => ["box", i === lit ? 1 : i % 3 ? 2 : 0, local((i % 3 - 1) * 0.6, 0.08 - Math.floor(i / 3) * 0.38, 0, 0.56, 0.3, 0.14)])];
    },
};

// ─── Dans le tourbillon ──────────────────────────────────────────────────────

const ORDER = ["bars", "donut", "line", "base", "table"], SPAN = 24;

export function createCharts(gl, mesh, phone) {
    const make = (list) => mesh(new Float32Array(list), [3, 3, 2]);
    const shapes = { box: make(box()), ball: make(ball()), disc: make(slice(0, 6.2832, 0, 0.5)) };
    CUTS.forEach(([a, b], i) => { shapes[`slice${i}`] = make(slice(a, b, 0.55, 0.34)); });
    const count = phone ? 5 : 9;
    const items = Array.from({ length: count }, (_, i) => ({ model: ORDER[i % ORDER.length], z: (i * SPAN) / count, turn: i * 2.4, wide: 0.88 + 0.3 * ((i * 0.618) % 1), pace: i % 2 ? 1 : -1 }));

    const plain = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, plain);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));

    const tones = (light) => [light, light.map((c) => mix(c, 1, 0.78)), light.map((c) => c * 0.45)];
    const model = (u, M, name, time, tints, power) => {
        gl.uniform1f(u.uPower, clamp(power));
        gl.depthMask(power > 0.5);
        for (const [shape, tint, part] of MODELS[name](time)) {
            gl.uniform3fv(u.uLight, tints[tint]);
            gl.uniformMatrix4fv(u.uM, false, mul(M, part));
            gl.bindVertexArray(shapes[shape].vao);
            gl.drawArrays(gl.TRIANGLES, 0, shapes[shape].count);
        }
    };

    // Ceux d'un arrêt : ils arrivent du fond en tournant, se balancent à leur place, puis passent à côté de nous
    function place(u, { L, spots, first, d, clock, light, power, back }) {
        gl.bindTexture(gl.TEXTURE_2D, plain);
        gl.uniform1f(u.uBack, 1);
        spots.forEach(({ x, y, size }, n) => {
            const i = first + n, a = Math.abs(d), way = x < 0 ? -1 : 1, time = clock + i;
            const px = d < 0 ? x + 1.6 * Math.sin(a * 3) * way : x + 2.4 * a * way, py = y + 0.035 * Math.sin(time * 0.9) + (d < 0 ? 1.1 : 0.5) * a;
            const M = pose({
                x: px, y: py, z: -L.far + (d < 0 ? -GAP * 0.8 : GAP * 0.4) * a - back,
                yaw: 0.5 * Math.sin(time * 0.6) - way * 0.25 + d * 5, pitch: 0.2 + 0.1 * Math.sin(time * 0.5), roll: 0.07 * Math.sin(time * 0.45), size: size * 0.92,
            });
            model(u, M, ORDER[i % ORDER.length], time, tones(light), power);
        });
        gl.uniform3fv(u.uLight, light);
    }

    // Ceux qui dérivent avec le tourbillon.
    // zones : le texte et la capture de l'arrêt (centre, demi-tailles). Rien ne passe devant eux pendant la lecture.
    function drift(u, { L, travel, spin, bend, calm, clock, light, zones, power }) {
        const tints = tones(light);
        gl.bindTexture(gl.TEXTURE_2D, plain);
        gl.uniform1f(u.uBack, 1);
        items.forEach((it, i) => {
            const depth = 1.6 + ((((it.z - travel) % SPAN) + SPAN) % SPAN), far = Math.max(depth - L.far, 0) ** 2 * 0.004;
            const angle = it.turn + spin * 0.35, x = bend[0] * far + (L.tall ? 1.3 : 2.9) * it.wide * Math.cos(angle), y = bend[1] * far + (L.tall ? 2.4 : 1.5) * it.wide * Math.sin(angle);
            const size = (L.tall ? 0.34 : 0.46), reach = (size * 1.1 * L.focal) / depth, px = (x * L.focal * L.H) / L.W / depth, py = (y * L.focal) / depth;
            if (Math.abs(px) > 1 + reach || Math.abs(py) > 1 + reach) return;
            let show = power * smooth(2.2, 3.6, depth) * (1 - smooth(SPAN * 0.62, SPAN * 0.98, depth));
            for (const [cx, cy, w, h] of zones) {
                const over = Math.max(Math.abs(px - cx) - w - reach * 0.55, Math.abs(py - cy) - h - reach);
                show *= mix(1, smooth(-0.04, 0.06, over), calm);
            }
            if (show < 0.01) return;
            const M = pose({ x, y, z: -depth, yaw: it.pace * (0.55 * Math.sin(clock * 0.45 + i) + 0.35), pitch: 0.24 + 0.14 * Math.sin(clock * 0.5 + i * 2), roll: 0.14 * Math.sin(clock * 0.4 + i * 1.7), size });
            model(u, M, it.model, clock + i, tints, show);
        });
    }

    return { place, drift };
}
