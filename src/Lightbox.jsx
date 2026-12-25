import { useEffect, useRef } from "react";
import styles from "./Portfolio.module.css";
import Icon from "./Icon.jsx";
import { allPages } from "./reports.js";

// ─── Capture en grand ────────────────────────────────────────────────────────

export default function Lightbox({ index, onChange, onClose }) {
    const ref = useRef(null);
    const scrollRef = useRef(null);
    const page = allPages[index];
    const move = (step) => onChange((index + step + allPages.length) % allPages.length);

    // <dialog> gère le piège de focus, la touche Échap et le retour du focus
    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
            dialog.close();
        };
    }, []);

    // Sur mobile la capture dépasse de l'écran : on l'ouvre du côté des chiffres
    useEffect(() => {
        scrollRef.current.scrollLeft = scrollRef.current.scrollWidth * 0.39;
    }, [index]);

    const onKeyDown = (e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
    };

    return (
        <dialog
            ref={ref}
            className={styles.lightbox}
            aria-label={page.title}
            onCancel={(e) => { e.preventDefault(); onClose(); }}
            onKeyDown={onKeyDown}
            onClick={(e) => { if (!e.target.closest("button, img")) onClose(); }}
        >
            <div className={styles.lightboxBar}>
                <p>{page.title} <span>{index + 1} sur {allPages.length}</span></p>
                <button type="button" onClick={onClose}>Fermer</button>
            </div>
            <div className={styles.lightboxScroll} key={page.id} ref={scrollRef}>
                <img src={page.src} alt={`Rapport Power BI : ${page.title}`} />
            </div>
            <div className={styles.lightboxNav}>
                <button type="button" onClick={() => move(-1)}><Icon name="left" /> Précédent</button>
                <button type="button" onClick={() => move(1)}>Suivant <Icon name="right" /></button>
            </div>
        </dialog>
    );
}
