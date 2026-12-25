// La chaîne ETL en 3D : les valeurs sales d'un projet flottent dans un tourbillon, traversent l'anneau une par une,
// en ressortent propres, se rangent en tableau puis se chargent dans la base. Ce sont les valeurs des vrais fichiers.
// WebGL2, sans bibliothèque.
import { clamp, lens, mix, mul, pose, smooth } from "../voyage/camera.js";
import { glyph, inflate, signs } from "../voyage/relief.js";
import { SOLID_F, SOLID_V } from "../voyage/shaders.js";
import { createPace, createTools, fit, wait } from "../webgl.js";
import { createFilm } from "./film.js";
import { chamfer, crowd, disc, slab, strip, torus } from "./forms.js";
import * as S from "./shaders.js";

const SIGNS = "0123456789.,\"$";
const HIGH = 0.4, GAP_ROW = 0.465;                       // hauteur d'une valeur, pas entre deux lignes du tableau
const START = 1.4, STAGGER = 0.95, IN = 1.15, OUT = 1.25; // secondes : départ, écart, avant l'anneau, après
const HOLD = 2.6, LOAD = 0.8, NEXT = 0.14, LEAVE = LOAD + NEXT * 5;
const DIST = 9.5;                                        // de l'oeil à l'anneau
const YAW = -0.42, PITCH = 0.1;
const DISC = 0.66, STEP = 0.42, WRAP = 0.1;              // la base : rayon, pas entre deux disques, écart avec les lignes
const BLOCKS = 40, TICKS = 180, SPARKS = 240, SHARDS = 18;

// Où chaque valeur attend son tour : [s, hauteur, profondeur, lacet, tangage, roulis]
const WAIT = [
    [-3.0, 0.66, 0.9, 0.34, 0.16, -0.13], [-3.7, -0.78, 1.0, 0.2, -0.16, 0.15], [-5.5, 0.42, 0.7, 0.44, 0.14, 0.11],
    [-6.3, -0.6, 1.0, 0.3, 0.2, -0.17], [-4.6, -0.12, -0.5, 0.3, -0.2, 0.2],
];
const WAIT_TALL = [
    [-0.95, 0.35, 0.5, 0.3, 0.2, -0.16], [-1.35, -0.5, 0.1, -0.3, -0.2, 0.2], [-1.75, 0.4, -0.4, 0.3, 0.2, 0.18],
    [-2.05, -0.35, -0.6, -0.2, 0.25, -0.24], [-1.5, 0.75, -0.9, 0.25, -0.3, 0.3],
];

export async function createChain({ canvas, stage, top, bottom, onProgress, onPhase, onCycle, isDead }) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL2 absent");
    // Sur une connexion lente la police arrive après : les textes sont alors redessinés
    const hasFont = async () => (await document.fonts.load("600 60px Poppins").catch(() => [])).length > 0;
    let lettered = await Promise.race([hasFont(), wait(1200)]) === true;

    const { program, ready, idle, attributes, mesh: shape, texture } = createTools(gl);
    const finish = {}, film = createFilm(gl, finish), pace = createPace(() => resize()), size = fit(canvas, stage);
    if (size) film.size(size.w, size.h);
    const grains = ["aP", "aSeed", "aLane"], full = (frag) => program(S.FULL_V, frag);
    const haze = program(S.HAZE_V, S.HAZE_F, ["aP"]), tile = program(S.TILE_V, S.TILE_F, ["aCorner", "aDir", "aRow"]);
    const hoop = program(S.HOOP_V, S.HOOP_F, ["aP", "aN", "aUv"]), block = program(S.BLOCK_V, S.BLOCK_F, ["aP", "aN"]);
    const dial = program(S.DIAL_V, S.DIAL_F, ["aP"]), veil = program(S.VEIL_V, S.VEIL_F, ["aP"]), base = program(S.BASE_V, S.BASE_F, ["aP", "aN"]);
    const ribbon = program(S.RIBBON_V, S.RIBBON_F, grains), dust = program(S.DUST_V, S.DUST_F, ["aSeed", "aLane"]);
    const shard = program(S.SHARD_V, S.SHARD_F, ["aP", "aN", "aSeed"]), digit = program(S.DIGIT_V, S.DIGIT_F, grains), spark = program(S.SPARK_V, S.RIBBON_F, ["aP", "aSeed"]);
    const solid = program(SOLID_V, SOLID_F, ["aP", "aN", "aUv"]);
    Object.assign(finish, { bright: full(S.BRIGHT_F), down: full(S.DOWN_F), up: full(S.UP_F), rays: full(S.RAYS_F), final: full(S.FINAL_F) });
    if (!(await ready([haze, tile, hoop, block, dial, veil, base, ribbon, dust, shard, digit, spark, solid, ...Object.values(finish)], isDead))) return null;

    // Une forme, et si besoin une foule d'exemplaires
    const mesh = ([verts, layout, index], crew, kinds = [4, 2]) => {
        const made = shape(verts, layout, index);
        if (!crew) return made;
        gl.bindVertexArray(made.vao);
        attributes(crew, kinds, layout.length, 1);
        gl.bindVertexArray(null);
        return { ...made, crew: crew.length / kinds.reduce((a, b) => a + b) };
    };
    const figures = texture(signs(SIGNS));

    // ── Les valeurs d'un projet, avant et après ──────────────────────────────

    const sheets = new Map();
    function sheetOf(project) {
        if (sheets.has(project.title)) return sheets.get(project.title);
        const pairs = project.dirty.filter(([, , raw]) => raw).map(([, , raw, clean]) => [raw, clean]).slice(0, 5);
        const CELL = 112, SIZE = 50, PAD = 34, WIDE = 1024, board = document.createElement("canvas"), ctx = board.getContext("2d");
        const font = (weight, size) => { ctx.font = `${weight} ${size}px Poppins, sans-serif`; };
        font(600, SIZE);
        const need = Math.max(...pairs.flat().map((s) => ctx.measureText(s).width)) + PAD * 2;
        // Toutes les valeurs d'un projet ont la même largeur : à la fin, elles forment un tableau
        const wide = clamp(need, 400, 820);
        board.width = WIDE;
        board.height = CELL * 2 * pairs.length;
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, board.width, board.height);
        ctx.fillStyle = "#fff";
        ctx.textBaseline = "middle";
        pairs.flat().forEach((s, i) => {
            const weight = i % 2 ? 600 : 500;
            font(weight, SIZE);
            const w = ctx.measureText(s).width, room = wide - PAD * 2;
            if (w > room) font(weight, (SIZE * room) / w);
            ctx.fillText(s, PAD, CELL * (i + 0.54));
            // Ce qui est faux est barré, comme dans la liste en dessous
            if (i % 2) return;
            ctx.fillStyle = "#777";
            ctx.fillRect(PAD, CELL * (i + 0.53), Math.min(w, room), 3);
            ctx.fillStyle = "#fff";
        });
        const area = (i) => [0, (CELL * i + 0.5) / board.height, wide / WIDE, (CELL * (i + 1) - 0.5) / board.height];
        const made = { map: texture(board), half: [(HIGH * wide) / CELL / 2, HIGH / 2, 0.05], areas: pairs.map((_, i) => [area(i * 2), area(i * 2 + 1)]) };
        sheets.set(project.title, made);
        return made;
    }

    const refit = async () => {
        if (lettered || dead || !(await hasFont()) || lettered || dead) return;
        lettered = true;
        const old = [...sheets.values()];
        sheets.clear();
        if (set) set.page = sheetOf(set.project);
        leaving = null;
        old.forEach(({ map }) => gl.deleteTexture(map));
    };

    const icons = new Map();
    async function loadIcon(cls) {
        if (icons.has(cls)) return;
        const it = { on: 0 };
        icons.set(cls, it);
        try {
            const cut = await glyph(cls);
            const map = texture(cut), { verts, index, ratio } = await inflate(cut);
            if (!dead) Object.assign(it, { map, ratio, solid: mesh([verts, [3, 3, 2], index]) });
        } catch { /* l'anneau reste sans icône */ }
    }

    // ── État ─────────────────────────────────────────────────────────────────

    let L = null, dead = false, visible = false, raf = 0, last = 0, clock = 0, fade = 0, open = 0;
    let set = null, leaving = null, asked = null, after = null, lead = 0, swing = 0, pulse = 0, kick = 0, since = 9, phase = -1;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, push: 0, force: 0, at: [0, 0] };
    const burst = new Float32Array([9, 9, 9]), heat = new Float32Array(5);

    function resize() {
        const { W, H, w, h, dpr } = fit(canvas, stage, pace.scale) ?? {};
        if (!W) return;
        film.size(w, h);
        const box = stage.getBoundingClientRect(), from = top.getBoundingClientRect().bottom - box.top, to = bottom.getBoundingClientRect().top - box.top;
        const tall = W < H * 0.95, room = to - from;
        const unit = tall ? Math.min(W / 3.9, room / 5.15) : Math.min(W / 11.6, room / 2.95);
        const cx = tall ? W / 2 : W * 0.44, cy = tall ? from + unit * 2.05 : Math.min(from + room * 0.52, to - unit * 1.56 - 10);
        const yaw = tall ? 0 : YAW, pitch = tall ? 0.42 : PITCH, M = pose({ x: 0, y: 0, z: -DIST, yaw, pitch });
        const at = (s, b, c) => (cx + ((M[0] * s + M[4] * b + M[8] * c) * unit * DIST) / -(M[2] * s + M[6] * b + M[10] * c + M[14]));
        // La base se cale contre le bord droit de l'écran, quelle que soit sa largeur
        const wrap = DISC + WRAP, deep = 0.3;
        let s = 2.5;
        while (!tall && s < 8 && at(s + wrap + 0.1, 0, deep) < W - W * 0.012) s += 0.02;
        let left = -3;
        while (!tall && left > -9 && at(left, 0, 1.15) > 40) left -= 0.02;
        const end = tall ? 1000 : s, span = tall ? [-3.6, 4.5] : [-9.5, end + wrap * 5.6];
        // Les textes de la page : la scène baisse d'un ton derrière eux
        const quiet = [...top.children].slice(0, 2).flatMap((el) => {
            const r = el.getBoundingClientRect(), x = r.left - box.left, y = r.top - box.top;
            return [(x * 2 + r.width) / W - 1, 1 - (y * 2 + r.height) / H, r.width / W, r.height / H];
        });
        L = {
            W, H, w, h, tall, unit, dpr, yaw, pitch, end, deep, left, span, quiet, near: tall ? 1 : clamp(cx / unit / 7.2, 0.6, 1), focal: (unit * DIST) / (H / 2), radius: tall ? 1.4 : 1.12,
            shift: [(cx / W) * 2 - 1, 1 - (cy / H) * 2], stop: [tall ? 0 : (at(end, 0, deep) / W) * 2 - 1, 1 - (cy / H) * 2], axis: tall ? [0, -1, 0] : [1, 0, 0],
            // Du repère de la chaîne (s, largeur, profondeur) à celui de la scène
            basis: new Float32Array(tall ? [0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
            lanes: tall ? [1.5, -0.55, 0.14] : [1.06, deep - wrap, 0.07], base: [end, deep, wrap, 0.6], speed: (tall ? 0.7 : 1.15) / (span[1] - span[0]),
            slot: 1.55, room: end - wrap - 1.55,
        };
    }
    resize();
    await idle(8);

    // ── Formes ───────────────────────────────────────────────────────────────

    const phone = window.innerWidth < 700, square = [[-1, -1, 1, -1, -1, 1, 1, 1], [2]];
    const plaque = mesh(slab()), flat = mesh(square), ring = mesh(torus(1, 0.07)), jaw = mesh(chamfer()), plate = mesh(disc());
    const arcs = [[1.33, 0.006, 0.3, 2.1, 0.42], [1.33, 0.006, 3.5, 5.3, 0.42]].map(([r, thin, a, b, turn]) => ({ ...mesh(torus(r, thin, a, b, 60, 6)), turn }));
    await idle(8);
    const threads = mesh(strip(13), crowd(phone ? 560 : 1200, 13, 3)), motes = mesh([crowd(phone ? 900 : 1700, 13, 3), [4, 2]]);
    const sheet = mesh(square, crowd(phone ? 120 : 420, phone ? 9 : 13, 1, Math.round((L.span[1] - L.span[0]) / 0.34)));
    const gerbe = mesh(strip(1), Array.from({ length: SPARKS * 4 }, Math.random), [4]), debris = mesh(chamfer(), Array.from({ length: SHARDS * 4 }, Math.random), [4]);
    await idle(8);
    if (isDead()) return null;

    // Place d'une valeur au temps t : elle attend, est aspirée dans l'anneau en tournant, puis prend sa ligne
    function tilePose(i, n, t, half) {
        const [s0, b0, c0, yaw, pitch, roll] = (L.tall ? WAIT_TALL : WAIT)[i], go = t - START - i * STAGGER;
        const q = clamp(go / IN), r = clamp((go - IN) / OUT), a = q * q, still = 1 - smooth(0, 0.8, q);
        const out = 1 - (1 - r) ** 2.6, settle = smooth(0.12, 1, r), row = (n - 1) / 2 - i, fit = L.tall ? Math.min(4.6 / n, 1.2) : Math.min(L.room / (half[0] * 2), 1);
        const come = 1 - (1 - clamp(t / 1.1 - i * 0.06)) ** 3, bob = still * 0.07;
        const far = Math.hypot(b0, c0) * (1 - smooth(0, 1, q)), turn = Math.atan2(b0, c0) - 2.4 * a;
        const slot = L.tall ? 1.12 + i * GAP_ROW * fit : L.slot + half[0] * fit;
        let b = far * Math.sin(turn) + bob * Math.sin(clock * 0.9 + i * 2), c = far * Math.cos(turn) + bob * Math.cos(clock * 0.7 + i * 2);
        // Elle passe devant celles qui sont déjà rangées
        if (!L.tall) { b += (row * GAP_ROW * fit - 0.1) * settle; c += 0.5 * Math.sin(Math.PI * r); }
        else c += 0.35 * settle;
        // Une valeur très longue rétrécit un peu, et reste entre le bord de l'écran et l'anneau
        const big = L.tall ? 1.05 : Math.min(1.42, (L.left * -0.31) / half[0]), wide = half[0] * big, from = L.tall ? s0 : clamp(s0 * L.near, L.left + wide, Math.max(-0.9 - wide, L.left + wide));
        const s = q < 1 ? mix(from - (1 - come) * 2.2, 0, a) : slot * out;
        const spin = still * 0.12, pull = Math.sin(Math.PI * q) * (q < 1 ? 1 : 0);
        return {
            s, b, c, passed: go > IN, loose: 1 - smooth(0.35, 0.95, q), power: come, lock: r < 1 ? 0 : Math.exp(-(go - IN - OUT) * 3.4), size: mix(1, fit, settle) + (big - 1) * still,     // plus grande tant qu'elle attend : on a le temps de la lire
            yaw: yaw * still + spin * Math.sin(clock * 0.6 + i * 1.7) + (L.tall ? 0 : 0.24 * settle),
            pitch: pitch * still + spin * Math.sin(clock * 0.5 + i) - 0.5 * pull + (L.tall ? -0.3 * (1 - still) : 0), roll: roll * still + spin * Math.sin(clock * 0.45 + i * 2.3) + 0.16 * pull,
        };
    }

    const lengthOf = (n) => START + (n - 1) * STAGGER + IN + OUT + HOLD;
    // Les disques qu'une valeur allume, de haut en bas
    const share = (i, n) => [Math.floor((i * 5) / n), Math.floor(((i + 1) * 5) / n)];

    function begin(project) {
        if (set) leaving = { ...set, gone: 0 };
        const page = sheetOf(project);
        set = { project, page, n: page.areas.length, t: 0, sent: false };
        loadIcon(project.tool);
    }

    // Une valeur s'en va : chargée dans la base si elle est propre, sinon elle repart d'où elle vient
    function depart(at, i, n, gone) {
        const e = clamp((gone - i * NEXT) / LOAD);
        if (!e) return at;
        const power = at.power * (1 - smooth(at.passed && !L.tall ? 0.8 : 0.2, 1, e));
        if (!at.passed || L.tall) return { ...at, s: at.s + e * e * (at.passed ? 3 : -1.4), power };
        const m = smooth(0, 1, e), [a, b] = share(i, n), y = (2 - (a + b - 1) / 2) * STEP * DISC;
        return { ...at, s: mix(at.s, L.end, m), b: mix(at.b, y, m), c: mix(at.c, L.deep, m) + 0.9 * Math.sin(Math.PI * m), size: at.size * mix(1, 0.2, m), yaw: at.yaw + m * 1.5, power };
    }

    // ── Une image ────────────────────────────────────────────────────────────

    function draw(dt) {
        const m = 1 - Math.exp(-dt * 4);
        mouse.x += (mouse.tx - mouse.x) * m;
        mouse.y += (mouse.ty - mouse.y) * m;
        mouse.push *= Math.exp(-dt * 1.4);
        mouse.force += (mouse.push - mouse.force) * m;
        kick += (pulse - kick) * (1 - Math.exp(-dt * 9));
        // La caméra glisse du brut vers le propre pendant le cycle, et pivote quand la section arrive à l'écran
        const goal = !set || L.tall ? 0 : mix(-0.1, 0.08, smooth(0, 1, set.t / lengthOf(set.n))), into = Math.max(lead, 0), past = Math.max(-lead, 0);
        swing += (goal - swing) * (1 - Math.exp(-dt * 0.9));
        const P = lens(L.focal, L.W / L.H);
        P[8] = -L.shift[0];
        P[9] = -L.shift[1];
        const world = pose({
            x: 0, y: 0, z: -DIST + kick * 0.16, yaw: L.yaw + swing + mouse.x * 0.08 + 0.025 * Math.sin(clock * 0.3) + (L.tall ? 0 : past * 0.3 - into * 0.55),
            pitch: L.pitch + mouse.y * 0.05 + into * 0.25 - past * 0.12,
        });
        const flow = mul(world, L.basis), seen = mul(P, flow);

        const start = ({ p, u }, vao) => {
            gl.useProgram(p);
            gl.bindVertexArray(vao);
            gl.uniformMatrix4fv(u.uPV, false, P);
            gl.uniformMatrix4fv(u.uFlow, false, flow);
            gl.uniformMatrix4fv(u.uSeen, false, seen);
            gl.uniform4fv(u["uQuiet[0]"], L.quiet);
            gl.uniform1f(u.uSway, 0.5 * Math.sin(clock * 0.2));
            gl.uniform1f(u.uWarm, 1);
            gl.uniform3f(u.uWay, flow[0], flow[1], flow[2]);
            gl.uniform1f(u.uTime, clock);
            gl.uniform1f(u.uPulse, pulse);
            gl.uniform1f(u.uOpen, open);
            gl.uniform1f(u.uRadius, L.radius);
            gl.uniform1f(u.uSpeed, L.speed);
            gl.uniform2fv(u.uSpan, L.span);
            gl.uniform3fv(u.uLanes, L.lanes);
            gl.uniform4fv(u.uBase, L.base);
            gl.uniform2f(u.uRes, L.w, L.h);
            gl.uniform3f(u.uMouse, ...mouse.at, mouse.force);
            gl.uniform1f(u.uPx, L.unit * L.dpr * DIST * 0.0095);
            gl.uniform1i(u.uMap, 0);
            return u;
        };
        const instances = (it, count) => gl.drawElementsInstanced(gl.TRIANGLES, it.count, gl.UNSIGNED_SHORT, 0, count);
        gl.activeTexture(gl.TEXTURE0);
        film.begin();
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        let u = start(haze, flat.vao);
        gl.uniform2fv(u.uAt, L.shift);
        gl.uniform2fv(u.uEnd, L.stop);
        gl.uniform1f(u.uTall, L.tall ? 1 : 0);
        gl.uniform2f(u.uSize, (L.unit * (L.tall ? 3 : 2.6)) / (L.W / 2), (L.unit * (L.tall ? 2 : 2.4)) / (L.H / 2));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        // Les objets pleins sont dessinés deux fois : pour l'image, puis pour la seule profondeur.
        // La lumière, ajoutée après, sait ainsi derrière quoi passer.
        const spun = (turn) => { const c = Math.cos(turn) * L.radius, s = Math.sin(turn) * L.radius; return mul(flow, new Float32Array([L.radius, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1])); };
        const still = spun(0);
        for (const [cls, it] of icons) it.on = clamp(it.on + (set?.project.tool === cls ? dt : -dt) * 2.2);
        const objects = (whole) => {
            // L'anneau, ses mâchoires et ses arcs
            let u = start(hoop, ring.vao);
            gl.uniformMatrix4fv(u.uM, false, still);
            gl.uniform1f(u.uGlow, 0);
            gl.drawElements(gl.TRIANGLES, ring.count, gl.UNSIGNED_SHORT, 0);
            if (whole) gl.uniform1f(u.uGlow, 1);
            for (const it of whole ? arcs : []) {
                gl.uniformMatrix4fv(u.uM, false, spun(it.turn * clock));
                gl.bindVertexArray(it.vao);
                gl.drawElements(gl.TRIANGLES, it.count, gl.UNSIGNED_SHORT, 0);
            }
            u = start(block, jaw.vao);
            gl.uniformMatrix4fv(u.uM, false, still);
            gl.uniform1f(u.uCount, BLOCKS);
            instances(jaw, BLOCKS);

            // La base
            if (!L.tall) {
                u = start(base, plate.vao);
                gl.uniform1f(u.uWarm, 0);
                gl.uniform1fv(u["uHeat[0]"], heat);
                const stand = (wide, high) => mul(world, new Float32Array([wide, 0, 0, 0, 0, high, 0, 0, 0, 0, wide, 0, L.end, 0, L.deep, 1]));
                gl.uniformMatrix4fv(u.uM, false, stand(DISC, DISC));
                gl.uniform1f(u.uGap, STEP);
                gl.uniform1f(u.uCore, 0);
                instances(plate, 5);
                gl.uniformMatrix4fv(u.uM, false, stand(DISC * 0.8, DISC * 5.2));
                gl.uniform1f(u.uGap, 0);
                gl.uniform1f(u.uCore, 1);
                instances(plate, 1);
            }

            // Les valeurs
            u = start(tile, plaque.vao);
            gl.uniformMatrix4fv(u.uWorld, false, world);
            gl.uniform3fv(u.uAxis, L.axis);
            gl.uniform3f(u.uRing, world[12], world[13], world[14]);
            const broken = [];
            for (const group of [leaving, set]) {
                if (!group) continue;
                const { page, n, t } = group, full = START + (n - 1) * STAGGER + IN + OUT;
                gl.bindTexture(gl.TEXTURE_2D, page.map);
                gl.uniform3fv(u.uHalf, page.half);
                // Le tableau est complet : un reflet passe sur les lignes
                gl.uniform1f(u.uShine, clamp((t - full - 0.1) / 0.9) * 2.4 - 0.7);
                for (let i = 0; i < n; i++) {
                    const here = tilePose(i, n, t, page.half), at = group === leaving ? depart(here, i, n, group.gone) : here;
                    if (at.power < 0.01) continue;
                    const [x, y] = L.tall ? [at.b, -at.s] : [at.s, at.b], put = pose({ x, y, z: at.c, yaw: at.yaw, pitch: at.pitch, roll: at.roll, size: at.size });
                    if (at.loose > 0.01) broken.push([put, page.half, at.loose, at.power]);
                    gl.uniformMatrix4fv(u.uPose, false, put);
                    gl.uniform4fv(u.uRaw, page.areas[i][0]);
                    gl.uniform4fv(u.uClean, page.areas[i][1]);
                    gl.uniform1f(u.uPower, at.power);
                    gl.uniform1f(u.uSeed, i * 7.3 + 1);
                    gl.uniform1f(u.uLock, at.lock);
                    gl.depthMask(at.power > 0.5);
                    gl.drawElements(gl.TRIANGLES, plaque.count, gl.UNSIGNED_SHORT, 0);
                }
            }
            gl.depthMask(true);
            if (whole) u = start(shard, debris.vao);
            if (whole) gl.uniformMatrix4fv(u.uWorld, false, world);
            for (const [put, half, loose, power] of whole ? broken : []) {
                gl.uniformMatrix4fv(u.uPose, false, put);
                gl.uniform3fv(u.uHalf, half);
                gl.uniform1f(u.uLoose, loose);
                gl.uniform1f(u.uPower, power);
                instances(debris, SHARDS);
            }

            // L'outil du projet, au-dessus de l'anneau. Sur téléphone la place est prise par le texte : il flotte à côté.
            for (const it of icons.values()) {
                if (!it.solid || it.on <= 0) continue;
                u = start(solid, it.solid.vao);
                gl.bindTexture(gl.TEXTURE_2D, it.map);
                const size = ((L.tall ? 0.5 : 0.6) * smooth(0, 1, it.on)) / Math.max(it.ratio, 1);
                const spot = L.tall ? { x: 1.45, y: -0.62, z: 0.6 } : { x: 0, y: L.radius * 1.42 + 0.4 + 0.04 * Math.sin(clock * 1.1), z: 0 };
                gl.uniformMatrix4fv(u.uM, false, mul(world, pose({ ...spot, yaw: 0.75 * Math.sin(clock * 0.7) - L.yaw + (1 - it.on) * 3, pitch: 0.1, size })));
                gl.uniform3f(u.uLight, 16 / 255, 185 / 255, 129 / 255);
                gl.uniform1f(u.uPower, 1);
                for (const side of [-1, 1]) {
                    gl.uniform1f(u.uBack, side);
                    gl.drawElements(gl.TRIANGLES, it.solid.count, gl.UNSIGNED_SHORT, 0);
                }
            }
        };
        objects(true);

        // Lumière : la graduation, le voile, les fils, la poussière, les chiffres et les étincelles
        gl.depthMask(false);
        u = start(dial, flat.vao);
        gl.uniformMatrix4fv(u.uM, false, still);
        gl.uniform1f(u.uCount, TICKS);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, TICKS);
        film.light();
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.colorMask(false, false, false, false);
        gl.disable(gl.BLEND);
        objects(false);
        gl.colorMask(true, true, true, true);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        u = start(veil, flat.vao);
        gl.uniform2f(u.uWave, 0.95 + since * 2.1, 0.9 * Math.exp(-since * 3.2));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        start(ribbon, threads.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, threads.count, threads.crew);
        start(dust, motes.vao);
        gl.drawArrays(gl.POINTS, 0, motes.count);
        u = start(digit, sheet.vao);
        gl.bindTexture(gl.TEXTURE_2D, figures);
        gl.uniform1f(u.uCount, SIGNS.length);
        gl.uniform1f(u.uSize, 0.078);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sheet.crew);
        if (since < 1.4) {
            u = start(spark, gerbe.vao);
            gl.uniform1fv(u["uBurst[0]"], burst);
            gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, SPARKS);
        }
        gl.depthMask(true);

        film.end({
            at: [L.shift[0] * 0.5 + 0.5, L.shift[1] * 0.5 + 0.5], aspect: L.W / L.H, fade,
            shock: [(L.radius * L.unit) / L.H * 0.6 + since * 1.25, Math.exp(-since * 4)],
        });
    }

    // Une valeur vient de passer l'anneau
    function strike() {
        pulse = 1;
        since = 0;
        burst.set([burst[1], burst[2], 0.001]);
    }

    function frame(ms) {
        raf = 0;
        if (dead || !visible || gl.isContextLost()) return;
        const gap = ms - last, dt = clamp(gap / 1000, 0.001, 0.05), box = stage.getBoundingClientRect();
        last = ms;
        pace.tick(ms, gap);
        clock += dt;
        lead = clamp(box.top / L.H, -1, 1);
        fade = Math.min(fade + dt * 1.6, 1);
        if (lead < 0.7) open = Math.min(open + dt / 1.5, 1);
        pulse *= Math.exp(-dt * 3.2);
        since += dt;
        for (let k = 0; k < 3; k++) burst[k] += dt;
        for (let k = 0; k < 5; k++) heat[k] *= Math.exp(-dt * 0.55);
        if (asked) { begin(asked); asked = null; }
        if (leaving) {
            const { n, page, t } = leaving, before = leaving.gone;
            leaving.gone += dt;
            for (let i = 0; i < n && !L.tall; i++) {
                const at = i * NEXT + LOAD * 0.86;
                if (before < at && leaving.gone >= at && tilePose(i, n, t, page.half).passed) heat.fill(1, ...share(i, n));
            }
            if (leaving.gone > LEAVE) leaving = null;
        }
        if (set) {
            const before = set.t, first = START + IN;
            set.t += dt;
            for (let i = 0; i < set.n; i++) { const at = first + i * STAGGER; if (before < at && set.t >= at) strike(); }
            const total = lengthOf(set.n), now = set.t < START + IN * 0.7 ? (leaving ? 2 : 0) : set.t < first + (set.n - 1) * STAGGER + 0.5 ? 1 : 2;
            onProgress(clamp(set.t / total));
            if (now !== phase) {
                phase = now;
                onPhase(now);
                // Pendant que le tableau est lu, les valeurs du projet suivant sont écrites d'avance
                if (now === 2 && after && !leaving) { sheetOf(after); loadIcon(after.tool); after = null; }
            }
            if (set.t > total && !set.sent) { set.sent = true; onCycle(); }
        }
        draw(dt);
        raf = requestAnimationFrame(frame);
    }
    const wake = () => {
        if (raf || dead || !visible) return;
        last = performance.now();
        pace.skip(last, 900);
        raf = requestAnimationFrame(frame);
    };

    const onMove = (e) => {
        if (e.pointerType !== "mouse") return;
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
        const box = visible && stage.getBoundingClientRect();
        if (!box) return;
        mouse.at = [((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2];
        mouse.push = 0.85;
    };
    // Hors de l'écran tout s'arrête, et l'anneau se remontera au retour
    const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (!visible) open = 0; wake(); }, { threshold: 0.02 });
    const sizes = new ResizeObserver(() => { if (!dead) { resize(); draw(0.001); } });
    window.addEventListener("pointermove", onMove, { passive: true });
    const onLost = (e) => e.preventDefault();
    canvas.addEventListener("webglcontextlost", onLost);
    document.fonts.addEventListener("loadingdone", refit);
    refit();

    // Premier dessin hors de vue : la carte graphique a tout préparé quand on arrive
    draw(0.001);
    canvas.style.visibility = "visible";
    watch.observe(stage);
    sizes.observe(stage);

    return {
        // next : le projet qui viendra sans doute après
        show(project, next) {
            asked = project;
            after = next;
            sheetOf(project);
            loadIcon(project.tool);
        },
        destroy() {
            dead = true;
            cancelAnimationFrame(raf);
            watch.disconnect();
            sizes.disconnect();
            window.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("webglcontextlost", onLost);
            document.fonts.removeEventListener("loadingdone", refit);
            gl.getExtension("WEBGL_lose_context")?.loseContext();
        },
    };
}
