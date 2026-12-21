import { useEffect, useRef, useState } from "react";
import styles from "./Portfolio.module.css";
import Avatar from "./Avatar.jsx";
import { clamp, prefersReducedMotion } from "./motion.js";
import { drawBack, drawFront, drawStrap, loadImage } from "./badge/art.js";
import { createRig, sub } from "./badge/physics.js";
import { createRenderer } from "./badge/render.js";
import { DEPTH } from "./badge/shaders.js";

// Le portrait devient un badge accroché à un cordon : on l'attrape, on le tire, on le lance.
// La carte d'origine reste dans la page (place réservée, lecteurs d'écran) et réapparaît
// telle quelle si WebGL manque ou si le visiteur préfère moins d'animations.

function mountBadge(canvas, card, view) {
    let L = null, rig = null, key = "";
    let raf = 0, last = 0, near = true, fallen = false, slow = 0, ratio = 0;
    let hover = false, mouse = null, reveal = 0, press = null, eatClick = false;

    // Suit la mise en page : la carte cachée donne la position et la taille au repos
    const measure = () => {
        const r = card.getBoundingClientRect(), w = document.documentElement.clientWidth;
        const cx = r.left + r.width / 2 + window.scrollX, cy = r.top + r.height / 2 + window.scrollY;
        const next = [r.width, r.height, cx, cy, w].map(Math.round).join();
        if (next === key || !r.width) return;
        key = next;

        const { width, height } = r, scale = width / 400, top = cy - height / 2, slot = 27 * scale;
        // Sur grand écran le cordon descend de derrière la barre du haut ; en colonne, d'un peu au-dessus
        const wide = window.matchMedia("(min-width: 1024px)").matches;
        const from = wide ? 20 : Math.max(top - 200, 0), offset = wide ? 0 : from;
        const h = Math.ceil(top + height * 1.12 + 190 - offset);
        L = {
            w, h, cx, cy: offset - cy, scale, width, height, slot,
            slotW: 31 * scale, border: 9 * scale, radius: 24 * scale, strap: 38 * scale,
        };
        canvas.style.top = `${offset}px`;
        canvas.style.height = `${h}px`;
        canvas.style.maskImage = wide ? "" : "linear-gradient(transparent 6px, #000 90px)";
        ratio = Math.min(window.devicePixelRatio || 1, 2);
        view.resize(w, h, ratio);
        view.layout(L);
        const face = rig?.face || 0;
        rig = createRig({ anchor: [cx, offset - from, 0], drop: top - from + slot, link: 58 * scale, width, height, slot });
        if (!fallen) rig.fall();
        rig.face = face;
        if (press) press.held = false;
    };

    // ── Pointeur ──
    const toCanvas = (e) => {
        const r = canvas.getBoundingClientRect();
        return [e.clientX - r.left, r.top - e.clientY];
    };
    // Point de l'écran ramené à la profondeur z
    const atDepth = ([x, y], z) => {
        const k = 1 - z / DEPTH;
        return [L.cx + (x - L.cx) * k, L.cy + (y - L.cy) * k, z];
    };
    const onCard = (s) => {
        const a = rig.localOf([L.cx, L.cy, DEPTH]), d = sub(rig.localOf([s[0], s[1], 0]), a);
        if (Math.abs(d[2]) < 1) return null;
        const t = -a[2] / d[2], p = [a[0] + d[0] * t, a[1] + d[1] * t, 0];
        return t > 0 && Math.abs(p[0]) < L.width / 2 && Math.abs(p[1]) < L.height / 2 ? p : null;
    };
    const onStrap = (s) => {
        let best = 0, reach = 24;
        rig.nodes.forEach((o, i) => {
            const k = 1 - o.p[2] / DEPTH;
            const d = Math.hypot(L.cx + (o.p[0] - L.cx) / k - s[0], (L.cy + (o.p[1] - L.cy) / k - s[1]) * 0.8);
            if (i > 1 && d < reach) { reach = d; best = i; }
        });
        return best;
    };
    const free = (e) => fallen && !e.target.closest?.(`.${styles.navbar}, dialog`);

    const setHover = (on, s) => {
        hover = on;
        canvas.style.pointerEvents = on || press ? "auto" : "none";
        canvas.style.cursor = press ? "grabbing" : "grab";
        rig.tilt = on
            ? [clamp((s[0] - rig.card.p[0]) / L.width, -0.5, 0.5) * -0.5, clamp((s[1] - rig.card.p[1]) / L.height, -0.5, 0.5) * -0.9]
            : [0, 0];
    };

    // Vérifié aussi à chaque image : le badge peut passer sous une souris immobile
    const checkHover = () => {
        if (press) return;
        const s = mouse && toCanvas({ clientX: mouse[0], clientY: mouse[1] });
        const on = Boolean(s && (onCard(s) || onStrap(s)));
        if (on || hover) setHover(on, s);
    };

    const grab = (s) => {
        const p = onCard(s), node = p ? 0 : onStrap(s);
        if (!p && !node) return false;
        const target = p ? rig.worldOf(p) : rig.nodes[node].p;
        press.z = target[2];
        rig.grab = p ? { local: p, target } : { node, target };
        return true;
    };

    const onMove = (e) => {
        if (!L) return;
        const s = toCanvas(e);
        if (press) {
            if (e.pointerId !== press.id) return;
            const dx = Math.abs(s[0] - press.s[0]), dy = Math.abs(s[1] - press.s[1]);
            press.moved = press.moved || Math.hypot(dx, dy) > 6;
            // Au doigt : un glissement de côté attrape le badge, un glissement vertical défile la page
            if (!press.held && press.moved && dx > dy) press.held = grab(press.s);
            if (press.held) {
                press.z += (30 - press.z) * 0.12;
                rig.grab.target = rig.limit(atDepth(s, press.z));
            }
            return;
        }
        mouse = e.pointerType === "touch" || !free(e) ? null : [e.clientX, e.clientY];
        checkHover();
    };
    const onDown = (e) => {
        if (!L || press || e.button || !free(e)) return;
        const s = toCanvas(e);
        if (!onCard(s) && !onStrap(s)) return;
        press = { id: e.pointerId, s, moved: false, held: false, z: 0 };
        if (e.pointerType === "touch") {
            // Doigt posé un instant sans bouger : le badge suit dans toutes les directions
            press.timer = setTimeout(() => { if (press && !press.moved) press.held = grab(s); }, 140);
        } else {
            press.held = grab(s);
            setHover(true, s);
        }
    };
    const onUp = (e) => {
        if (!press || e.pointerId !== press.id) return;
        clearTimeout(press.timer);
        const tap = e.type === "pointerup" && !press.moved;
        rig.grab = null;
        press = null;
        if (tap) {
            // Un simple clic retourne le badge
            const turn = rig.face ? -1 : 1;
            rig.face = rig.face ? 0 : Math.PI;
            rig.card.w = rig.card.w.map((c, i) => c + rig.axis[i] * turn * 9);
        }
        // Pas de clic fantôme sur un lien qui serait sous le badge
        eatClick = e.type === "pointerup";
        setTimeout(() => { eatClick = false; }, 0);
        if (e.pointerType === "touch") setHover(false);
    };
    const onClick = (e) => { if (eatClick) { e.preventDefault(); e.stopPropagation(); } };
    const onTouch = (e) => { if (press?.held && e.cancelable) e.preventDefault(); };
    const noSelect = (e) => { if (press) e.preventDefault(); };

    // ── Boucle, seulement quand le badge est proche de l'écran ──
    const frame = (now) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        measure();
        fallen = Boolean(L);
        if (fallen) {
            rig.advance(dt);
            checkHover();
            reveal += ((hover || press?.held ? 1 : 0) - reveal) * (1 - Math.exp(-dt * 5));
            view.draw(rig, reveal);
            // Machine lente : on baisse la définition plutôt que la fluidité
            slow = slow * 0.95 + (dt > 0.028 ? 0.05 : 0);
            if (slow > 0.6 && ratio > 0.8) {
                ratio *= 0.75;
                slow = 0;
                view.resize(L.w, L.h, ratio);
            }
        }
        raf = near ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
        if (raf || !near) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
    };
    const watcher = new IntersectionObserver(([e]) => { near = e.isIntersecting; wake(); }, { rootMargin: "250px" });
    watcher.observe(card);

    const events = [
        ["pointermove", onMove], ["pointerdown", onDown], ["pointerup", onUp], ["pointercancel", onUp],
        ["click", onClick, true], ["touchmove", onTouch, { passive: false }], ["selectstart", noSelect],
    ];
    events.forEach(([type, fn, options]) => window.addEventListener(type, fn, options));

    const stop = () => {
        cancelAnimationFrame(raf);
        clearTimeout(press?.timer);
        watcher.disconnect();
        events.forEach(([type, fn, options]) => window.removeEventListener(type, fn, options));
        view.destroy();
    };
    return { stop, print: view.print };
}

const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });
const canAnimate = () => !prefersReducedMotion() && typeof WebGL2RenderingContext !== "undefined";

export default function Badge({ photo }) {
    const canvasRef = useRef(null);
    const sceneRef = useRef(null);
    const [enabled, setEnabled] = useState(canAnimate);

    useEffect(() => {
        if (!enabled) return;
        const canvas = canvasRef.current, giveUp = () => setEnabled(false);
        let badge = null, stopFonts = null, gone = false;

        const start = async () => {
            const img = await loadImage(photo);
            // Les textes d'abord : le badge se prépare une fois la page construite, par petites étapes
            while (!gone && canvas.closest("[data-swarm]")) await pause(60);
            await pause(150);
            if (gone) return;
            const paint = () => ({ ...drawFront(img), back: drawBack(), strap: drawStrap() });
            const art = paint();
            await pause(0);
            const view = gone ? null : await createRenderer(canvas, art);
            if (gone) { view?.destroy(); return; }
            if (!view) { giveUp(); return; }
            badge = mountBadge(canvas, sceneRef.current.querySelector(`.${styles.portraitCard}`), view);
            // La police peut arriver après : les textes imprimés sont alors redessinés
            const weights = [400, 500, 600, 700, 800], ready = () => weights.every((w) => document.fonts.check(`${w} 40px Poppins`));
            const update = async () => {
                const faces = await Promise.all(weights.map((w) => document.fonts.load(`${w} 40px Poppins`))).catch(() => []);
                if (gone || !faces.some((f) => f.length) || !ready()) return;
                document.fonts.removeEventListener("loadingdone", update);
                badge.print(paint());
            };
            stopFonts = () => document.fonts.removeEventListener("loadingdone", update);
            document.fonts.addEventListener("loadingdone", update);
            update();
        };
        start().catch(giveUp);
        canvas.addEventListener("webglcontextlost", giveUp);
        return () => {
            gone = true;
            canvas.removeEventListener("webglcontextlost", giveUp);
            stopFonts?.();
            badge?.stop();
        };
    }, [enabled, photo]);

    return (
        <>
            <div ref={sceneRef} className={`${styles.badgeScene} ${enabled ? styles.badgeRope : ""}`}>
                <Avatar photo={photo} />
            </div>
            {enabled && <canvas ref={canvasRef} className={styles.badgeCanvas} aria-hidden="true" data-cursor />}
            <span className={styles.flipHint}>
                <i className={enabled ? "fa-regular fa-hand" : "fa-solid fa-wand-magic-sparkles"}></i>
                {enabled ? "Tire sur le badge, clique pour le retourner" : "Passe la souris pour voir la vraie photo"}
            </span>
        </>
    );
}
