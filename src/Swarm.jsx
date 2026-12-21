import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./Portfolio.module.css";

// Un essaim de curseurs construit la page : il tourne au centre de l'écran à l'ouverture,
// puis chaque curseur trace le cadre d'un élément et le contenu apparaît dedans.
// La même chose se répète pour chaque section au défilement.
// Tout est dessiné sur un canvas posé par-dessus : la mise en page n'est jamais modifiée.

const SWARM = 2;        // durée du vol au centre (s)
const DRAW = 0.42;      // tracé du cadre
const FILL = 0.5;       // arrivée du contenu
const FADE = 0.4;       // disparition du cadre
const MAX_WAIT = 0.45;  // au-delà, un élément se construit sans attendre un curseur
const GREEN = "16, 185, 129";
const BLUE = "96, 165, 250";

const pick = (names) => names.map((n) => `.${styles[n]}`).join(", ");

// Texte : dévoilé de gauche à droite, comme s'il était écrit
const TEXTS = pick([
    "navLogo", "monoLabel", "heroDescription", "sectionTag", "sectionTitle", "sectionSubtitle",
    "dashTitle", "reportCaption", "dashSwap", "wipeFooter", "timelineItem",
]) + `, .${styles.skillsCategory} > h3, .${styles.footerContent} > *, .${styles.dashHeader} > p, .${styles.wipeHeader} > p`;
// Bloc : un aplat, puis le contenu
const BLOCKS = pick([
    "navLinks", "heroBadges", "heroActions", "miniTechShelf", "heroImageWrapper", "marquee",
    "report", "reportMenu", "dashActions", "dashPipeline", "wipeStage", "serviceRow",
    "techBadgePro", "techBadgeSimple", "certFilters", "stackInner", "certItem", "certSummaryCard",
]);
// Titre d'accueil : il garde sa propre animation lettre par lettre
const LETTERS = pick(["heroLine"]);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const show = (el) => el.removeAttribute("data-swarm");

function createSwarm(canvas, { opening, onReveal, onDone }) {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        onReveal();
        onDone();
        return { skip() { }, destroy() { } };
    }

    const navbar = document.querySelector(`.${styles.navbar}`);
    let W = 0, H = 0, raf = 0, last = 0, clock = 0;
    let phase = opening ? "swarm" : "live";
    let openingJobs = null;
    let revealAt = Infinity;
    const jobs = [];
    const kinds = new Map();

    const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // ── Curseurs ──
    const cursors = Array.from({ length: W < 700 ? 11 : 20 }, (_, i) => ({
        i, x: -60, y: -60, px: -60, py: -60, rot: 0, mode: "away", seed: Math.random() * 6.28, until: 0,
    }));

    const placeOutside = (c, x, y) => {
        // Entre par le bord le plus proche de sa cible
        const side = [x, W - x, H - y].indexOf(Math.min(x, W - x, H - y));
        c.x = side === 0 ? -30 : side === 1 ? W + 30 : x + (Math.random() - 0.5) * 200;
        c.y = side === 2 ? H + 30 : y + (Math.random() - 0.5) * 240;
        c.px = c.x;
        c.py = c.y;
    };

    const fly = (c, x, y, dur, mode) => {
        const dx = x - c.x, dy = y - c.y, bend = (Math.random() - 0.5) * 0.7;
        Object.assign(c, {
            mode, t0: clock, dur, fx: c.x, fy: c.y,
            // Trajectoire courbe, jamais une ligne droite
            cx: c.x + dx / 2 - dy * bend, cy: c.y + dy / 2 + dx * bend, tx: x, ty: y,
        });
    };

    const alongCurve = (c) => {
        const k = clamp((clock - c.t0) / c.dur, 0, 1), t = easeInOut(k), u = 1 - t;
        c.x = u * u * c.fx + 2 * u * t * c.cx + t * t * c.tx;
        c.y = u * u * c.fy + 2 * u * t * c.cy + t * t * c.ty;
        return k === 1;
    };

    const swarmPoint = (c) => {
        // Deux groupes qui se croisent autour du centre
        const g = c.i % 2 ? 1 : -1, t = clock * 3.1 + g * 1.57 + (c.i / cursors.length) * 1.5;
        const r = Math.min(W, H) * 0.17 + Math.sin(c.seed + clock * 2.4) * 22;
        return [
            W / 2 + Math.cos(t) * r * 1.35 + Math.sin(c.seed * 7) * 20,
            H / 2 + Math.sin(t) * r * (0.75 + 0.25 * Math.sin(clock * 2)) + Math.cos(c.seed * 5) * 20,
        ];
    };

    const moveCursor = (c, dt) => {
        if (c.mode === "away") return;
        c.px = c.x;
        c.py = c.y;
        if (c.mode === "swarm") {
            const [x, y] = swarmPoint(c), k = 1 - Math.exp(-dt * (2 + clock * 5));
            c.x += (x - c.x) * k;
            c.y += (y - c.y) * k;
        } else if (c.mode === "fly") {
            alongCurve(c);
        } else if (c.mode === "rest") {
            c.x += Math.cos(c.seed + clock * 1.6) * 16 * dt;
            c.y += Math.sin(c.seed * 2 + clock * 1.9) * 16 * dt;
            if (clock > c.until) {
                const left = c.x < W / 2;
                fly(c, left ? -40 : W + 40, clamp(c.y + (Math.random() - 0.3) * 260, -20, H + 20), 0.9, "leave");
            }
        } else if (c.mode === "leave" && alongCurve(c)) {
            c.mode = "away";
        }
        // En vol la pointe suit la trajectoire, au travail le curseur se redresse
        const vx = c.x - c.px, vy = c.y - c.py;
        const free = c.mode === "swarm" || c.mode === "leave" || (c.mode === "fly" && clock - c.t0 < c.dur * 0.6);
        const goal = free && Math.hypot(vx, vy) > 0.4 ? Math.atan2(vy, vx) + 2.36 : 0;
        const diff = Math.atan2(Math.sin(goal - c.rot), Math.cos(goal - c.rot));
        c.rot += diff * (1 - Math.exp(-dt * 12));
    };

    const drawCursor = (c, color) => {
        if (c.mode === "away") return;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 16.5);
        ctx.lineTo(4.4, 12.4);
        ctx.lineTo(11.6, 12);
        ctx.closePath();
        ctx.fillStyle = color || "#fff";
        ctx.strokeStyle = "rgba(0, 0, 0, 0.75)";
        ctx.lineWidth = 1.2;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    };

    // ── Construction d'un élément ──
    const addJob = (el) => {
        const kind = kinds.get(el);
        if (!kind) return null;
        kinds.delete(el);
        observer.unobserve(el);
        const job = {
            el, kind, state: "queue",
            // Départs décalés, pour que les curseurs ne bougent pas tous ensemble
            t0: clock + Math.random() * (openingJobs === null && phase === "scatter" ? 0.6 : 0.2),
            inNav: navbar.contains(el),
            color: el.closest(`.${styles.sectionDash}`) ? BLUE : GREEN,
        };
        jobs.push(job);
        wake();
        return job;
    };

    const finish = (job) => {
        if (job.state === "done") return;
        show(job.el);
        job.state = "done";
        if (job.cursor) {
            job.cursor.mode = "rest";
            job.cursor.until = clock + 0.5 + Math.random() * 1.1;
            job.cursor = null;
        }
    };

    const revealContent = (job) => {
        show(job.el);
        if (job.kind === "letters") return;
        const text = job.kind === "text";
        job.el.animate(
            text
                ? { clipPath: ["inset(-10% 100% -10% 0)", "inset(-10% -2% -10% 0)"] }
                : { opacity: [0, 1] },
            { duration: FILL * 1000, easing: text ? "linear" : "ease-out" },
        );
    };

    const start = (job, r) => {
        if (clock < job.t0) return;
        let best = null, bestD = Infinity;
        const x = clamp(r.left, 0, W), y = clamp(r.top, 0, H);
        for (const c of cursors) {
            if (c.mode === "fly" || c.mode === "work" || c.mode === "swarm") continue;
            const d = c.mode === "away" ? 900 : Math.hypot(c.x - x, c.y - y);
            if (d < bestD) { best = c; bestD = d; }
        }
        if (!best && clock - job.t0 < MAX_WAIT) return;
        job.t0 = clock;
        if (!best) { job.state = "draw"; return; }
        if (best.mode === "away") placeOutside(best, x, y);
        const dist = Math.hypot(best.x - x, best.y - y);
        fly(best, x, y, clamp(dist / 1500, 0.22, 0.55), "fly");
        job.cursor = best;
        job.state = "fly";
    };

    const stepJob = (job) => {
        if (!job.el.isConnected) { finish(job); return; }
        const r = job.el.getBoundingClientRect();
        // Déjà sorti de l'écran : on affiche sans animer
        if (r.bottom < 0 || r.top > H || !r.width) { finish(job); return; }
        if (job.state === "queue") start(job, r);
        const c = job.cursor;
        const x = Math.max(r.left - 4, 1), y = r.top - 4;
        const w = Math.min(r.right + 4, W - 1) - x, h = r.height + 8;
        let k = 1, alpha = 1, fill = 0;

        if (job.state === "fly") {
            // La cible bouge si le visiteur défile
            c.tx = x;
            c.ty = clamp(y, 0, H);
            if (clock - c.t0 < c.dur) return;
            c.mode = "work";
            job.state = "draw";
            job.t0 = clock;
        }
        const t = clock - job.t0;
        if (job.state === "draw") {
            k = easeInOut(clamp(t / DRAW, 0, 1));
            fill = k;
            if (c) { c.x = x + w * k; c.y = clamp(y + h * k, 0, H - 4); }
            if (t >= DRAW) { job.state = "fill"; job.t0 = clock; revealContent(job); }
        } else if (job.state === "fill") {
            const f = clamp(t / FILL, 0, 1);
            fill = 1 - easeOut(f);
            if (c && job.kind === "text") {
                // Revient à gauche et pousse le texte
                c.x = x + w * f;
                c.y = clamp(y + h * 0.5, 0, H - 4);
            }
            if (t >= FILL) { finish(job); job.state = "fade"; job.t0 = clock; }
        } else if (job.state === "fade") {
            alpha = 1 - clamp(t / FADE, 0, 1);
            if (alpha === 0) job.state = "done";
        } else return;

        ctx.save();
        if (!job.inNav) {
            // Les cadres passent sous la barre de navigation, comme le contenu
            ctx.beginPath();
            ctx.rect(0, navbar.getBoundingClientRect().bottom, W, H);
            ctx.clip();
        }
        drawBox(job, x, y, w * k, h * k, alpha, fill);
        ctx.restore();
    };

    const drawBox = (job, x, y, w, h, alpha, fill) => {
        const { color, kind } = job;
        if (openingJobs?.includes(job) && w > 60) {
            // Repères d'alignement, à l'ouverture seulement
            ctx.fillStyle = `rgba(${color}, ${0.16 * alpha})`;
            ctx.fillRect(x, 0, 1, H);
            ctx.fillRect(0, y + h, W, 1);
        }
        if (kind === "block" && fill > 0) {
            ctx.fillStyle = `rgba(${color}, ${0.2 * fill})`;
            ctx.fillRect(x, y, w, h);
        }
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = `rgb(${color})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, Math.round(w), Math.round(h));
        ctx.fillStyle = "#fff";
        for (const [hx, hy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
            ctx.fillRect(hx - 2.5, hy - 2.5, 6, 6);
            ctx.strokeRect(hx - 2.5, hy - 2.5, 6, 6);
        }
        // Dimensions réelles du cadre, comme dans un outil de design
        if (w > 150 && h > 60) {
            const label = `${Math.round(w)} × ${Math.round(h)}`;
            ctx.font = "500 11px Poppins, sans-serif";
            const lw = ctx.measureText(label).width + 12, ly = Math.min(y + h + 7, H - 24);
            ctx.fillStyle = `rgb(${color})`;
            ctx.fillRect(x + w / 2 - lw / 2, ly, lw, 18);
            ctx.fillStyle = "#0b0b0b";
            ctx.fillText(label, x + w / 2 - lw / 2 + 6, ly + 13);
        }
        ctx.globalAlpha = 1;
    };

    // ── Ouverture ──
    const scatter = () => {
        if (phase !== "swarm") return;
        phase = "scatter";
        show(navbar);
        cursors.forEach((c) => { c.mode = "rest"; c.until = clock + 1 + Math.random(); });
        const visible = [...kinds.keys()].filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width && r.bottom > 0 && r.top < H;
        });
        openingJobs = visible.map(addJob).filter(Boolean);
        phase = "live";
        revealAt = clock + 0.75;
    };

    const endOpening = () => {
        openingJobs = null;
        onDone();
    };

    const frame = (now) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        clock += dt;
        ctx.clearRect(0, 0, W, H);

        if (phase === "swarm") {
            const a = Math.min(clock * 2, 1, (SWARM - clock) * 4);
            ctx.font = "700 30px Poppins, sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = `rgba(255, 255, 255, ${0.28 * clamp(a, 0, 1)})`;
            ctx.fillText("TA", W / 2, H / 2 + 10);
            ctx.textAlign = "left";
            if (clock >= SWARM) scatter();
        }
        if (clock >= revealAt) { revealAt = Infinity; onReveal(); }

        cursors.forEach((c) => moveCursor(c, dt));
        jobs.forEach(stepJob);
        for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].state === "done") jobs.splice(i, 1);
        if (openingJobs && revealAt === Infinity && openingJobs.every((j) => j.state === "done")) endOpening();
        cursors.forEach((c) => drawCursor(c, c.i % 5 === 0 ? `rgb(${GREEN})` : c.i % 5 === 2 ? `rgb(${BLUE})` : null));

        // Plus rien à dessiner : la boucle s'arrête jusqu'à la prochaine section
        const busy = phase === "swarm" || openingJobs || jobs.length || cursors.some((c) => c.mode !== "away");
        raf = busy ? requestAnimationFrame(frame) : 0;
    };

    const wake = () => {
        if (raf) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
    };

    // ── Quels éléments, et quand ──
    const observer = new IntersectionObserver((entries) => {
        if (phase !== "live") return;
        for (const e of entries) {
            if (!e.isIntersecting) continue;
            // Un grand bloc attend d'être assez visible pour qu'on le voie se construire
            const enough = kinds.get(e.target) !== "block" || e.intersectionRatio >= 0.25 || e.intersectionRect.height > H * 0.3;
            if (enough) addJob(e.target);
        }
    }, { threshold: [0, 0.25, 0.5] });

    const register = (selector, kind) => {
        document.querySelectorAll(selector).forEach((el) => {
            if (!opening && (kind === "letters" || el.getBoundingClientRect().top < H)) return;
            kinds.set(el, kind);
        });
    };
    register(TEXTS, "text");
    register(BLOCKS, "block");
    register(LETTERS, "letters");
    // Un élément contenu dans un autre se construit avec lui
    for (const el of [...kinds.keys()]) {
        for (let p = el.parentElement; p; p = p.parentElement) {
            if (kinds.has(p)) { kinds.delete(el); break; }
        }
    }
    kinds.forEach((kind, el) => {
        if (kind !== "letters") el.setAttribute("data-swarm", "wait");
        observer.observe(el);
    });

    if (opening) {
        navbar.setAttribute("data-swarm", "nav");
        cursors.forEach((c) => {
            const a = Math.random() * 6.28;
            c.x = W / 2 + Math.cos(a) * W * 0.62;
            c.y = H / 2 + Math.sin(a) * H * 0.7;
            c.mode = "swarm";
        });
        wake();
    }

    const skip = () => {
        scatter();
        if (!openingJobs) return;
        openingJobs.forEach(finish);
        revealAt = Infinity;
        onReveal();
        endOpening();
    };

    // Défiler pendant l'ouverture lance tout de suite la construction
    window.addEventListener("wheel", scatter, { passive: true });
    window.addEventListener("touchmove", scatter, { passive: true });
    window.addEventListener("keydown", skip);
    window.addEventListener("resize", resize);

    return {
        skip,
        destroy() {
            cancelAnimationFrame(raf);
            observer.disconnect();
            window.removeEventListener("wheel", scatter);
            window.removeEventListener("touchmove", scatter);
            window.removeEventListener("keydown", skip);
            window.removeEventListener("resize", resize);
            document.querySelectorAll("[data-swarm]").forEach(show);
        },
    };
}

export default function Swarm({ opening, onReveal, onDone }) {
    const canvasRef = useRef(null);
    const swarmRef = useRef(null);
    const [withOpening] = useState(opening);

    // Avant le premier affichage, pour que le contenu ne clignote pas
    useLayoutEffect(() => {
        const swarm = createSwarm(canvasRef.current, { opening: withOpening, onReveal, onDone });
        swarmRef.current = swarm;
        return () => swarm.destroy();
    }, [withOpening, onReveal, onDone]);

    // Une impression montre toujours la page entière
    useEffect(() => {
        const showAll = () => document.querySelectorAll("[data-swarm]").forEach(show);
        window.addEventListener("beforeprint", showAll);
        return () => window.removeEventListener("beforeprint", showAll);
    }, []);

    return (
        <>
            <canvas ref={canvasRef} className={styles.swarm} aria-hidden="true" />
            {opening && (
                <button type="button" className={styles.swarmSkip} onClick={() => swarmRef.current?.skip()}>Passer</button>
            )}
        </>
    );
}
