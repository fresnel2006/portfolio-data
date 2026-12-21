import { useEffect, useRef } from "react";
import styles from "./Portfolio.module.css";
import { prefersReducedMotion } from "./motion.js";

// Effets visuels du portfolio : curseur, bandeau défilant et titres animés lettre par lettre.
// Tout est fait maison (aucun script externe) pour garder une CSP stricte.

// ─── Curseur personnalisé (souris uniquement) ────────────────────────────────

export function Cursor() {
    const dotRef = useRef(null);
    const ringRef = useRef(null);

    useEffect(() => {
        if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;
        const dot = dotRef.current;
        const ring = ringRef.current;
        let x = -100, y = -100, rx = -100, ry = -100, raf = 0;

        const onMove = (e) => {
            x = e.clientX;
            y = e.clientY;
            dot.style.transform = `translate(${x}px, ${y}px)`;
            const interactive = e.target.closest?.("a, button, [data-cursor]");
            ring.classList.toggle(styles.cursorHover, Boolean(interactive));
            dot.classList.add(styles.cursorVisible);
            ring.classList.add(styles.cursorVisible);
        };
        const onLeave = () => {
            dot.classList.remove(styles.cursorVisible);
            ring.classList.remove(styles.cursorVisible);
        };
        // L'anneau suit le point avec un léger retard
        const loop = () => {
            rx += (x - rx) * 0.16;
            ry += (y - ry) * 0.16;
            ring.style.transform = `translate(${rx}px, ${ry}px)`;
            raf = requestAnimationFrame(loop);
        };

        window.addEventListener("mousemove", onMove);
        document.addEventListener("mouseleave", onLeave);
        raf = requestAnimationFrame(loop);
        return () => {
            window.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseleave", onLeave);
            cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <>
            <div ref={ringRef} className={styles.cursorRing} aria-hidden="true" />
            <div ref={dotRef} className={styles.cursorDot} aria-hidden="true" />
        </>
    );
}

// ─── Bandeau de mots qui défile ──────────────────────────────────────────────

export function Marquee({ words }) {
    const renderRow = (prefix) =>
        words.map((w, i) => (
            <span key={`${prefix}-${w}`} className={styles.marqueeItem}>
                <span className={i % 2 ? styles.marqueeOutline : styles.marqueeFill}>{w}</span>
                <span className={styles.marqueeStar}>✦</span>
            </span>
        ));

    return (
        <div className={styles.marquee} aria-hidden="true">
            <div className={styles.marqueeTrack}>
                {renderRow("a")}
                {renderRow("b")}
            </div>
        </div>
    );
}

// ─── Titre animé lettre par lettre ───────────────────────────────────────────
// Chaque mot reste insécable : un titre ne se coupe jamais au milieu d'un mot.

export function SplitText({ text, delay = 0, step = 0.035 }) {
    let index = 0;
    return (
        <span className={styles.split} aria-label={text}>
            {text.split(" ").map((word, w) => (
                <span key={w} className={styles.splitWord} aria-hidden="true">
                    {[...word].map((ch, c) => {
                        const d = delay + index++ * step;
                        return <span key={c} className={styles.splitLetter} style={{ animationDelay: `${d}s` }}>{ch}</span>;
                    })}
                    {w < text.split(" ").length - 1 && " "}
                </span>
            ))}
        </span>
    );
}
