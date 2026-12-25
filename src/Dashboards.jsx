import { useEffect, useRef, useState } from "react";
import styles from "./Portfolio.module.css";
import Icon from "./Icon.jsx";
import Lightbox from "./Lightbox.jsx";
import { clamp, prefersReducedMotion } from "./motion.js";
import { allPages, consolesReport, ivoire, marchesReport, sneakersReport } from "./reports.js";

// ─── Un rapport : ses pages, son image détourée et ses boutons ───────────────

function Report({ report, active, onSelect, onOpen, children }) {
    const { pages, tabs, cut, ground, patch, size = [1433, 806] } = report;
    const ref = useRef(null);
    const [live, setLive] = useState(false);
    const [near, setNear] = useState(false);
    const [loaded, setLoaded] = useState({});

    // Une page n'apparaît qu'une fois sa capture chargée : l'image et les chiffres restent ensemble
    let shown = active;
    while (shown > 0 && !loaded[pages[shown].id]) shown--;

    // Les captures se chargent un peu avant d'arriver au rapport
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setNear(true);
            observer.disconnect();
        }, { rootMargin: "1500px 0px" });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    // L'image se décolle du rapport quand il est bien visible
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setLive(true);
            observer.disconnect();
        }, { threshold: 0.45 });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={`${styles.report} ${live ? styles.reportLive : ""} ${patch ? styles.reportLight : ""}`}
            style={{ aspectRatio: size.join(" / "), "--ground": ground, "--cut-x": `${cut[0]}%`, "--cut-y": `${cut[1]}%`, "--n": pages.length }}
        >
            {children}
            <button
                type="button"
                className={styles.reportOpen}
                data-cursor="Agrandir"
                onClick={() => onOpen(pages[active])}
                aria-label={`Agrandir : ${pages[active].title}`}
            >
                {pages.map((p, i) => (
                    <img
                        key={p.id}
                        src={near ? p.src : undefined}
                        width={size[0]}
                        height={size[1]}
                        decoding="sync"
                        onLoad={() => setLoaded((l) => ({ ...l, [p.id]: true }))}
                        alt={i === active ? `Rapport Power BI : ${p.title}` : ""}
                        className={`${styles.reportPage} ${i <= shown ? styles.reportPageOn : ""}`}
                    />
                ))}
            </button>

            {patch && (
                <span
                    aria-hidden="true"
                    className={styles.reportPatch}
                    style={{ left: `${patch[0]}%`, top: `${patch[1]}%`, width: `${patch[2]}%`, height: `${patch[3]}%` }}
                />
            )}

            {pages.map(({ id, light, object: o }, i) => (
                <span
                    key={id}
                    aria-hidden="true"
                    className={`${styles.reportObject} ${i === shown ? styles.reportObjectOn : ""}`}
                    style={{
                        left: `${o.x}%`, top: `${o.y}%`, width: `${o.w}%`,
                        "--i": i, "--light": light,
                        "--pop-x": o.pop[0], "--pop-y": o.pop[1], "--pop-s": o.pop[2], "--pop-r": o.pop[3],
                        "--drift-x": o.drift[0], "--drift-y": o.drift[1], "--drift-r": o.drift[2],
                    }}
                >
                    <span className={styles.reportDrift}><img src={o.src} alt="" loading="lazy" /></span>
                </span>
            ))}

            {/* Zones cliquables posées exactement sur les boutons du rapport */}
            {tabs && pages.map((p, i) => (
                <button
                    key={p.id}
                    type="button"
                    className={styles.reportTab}
                    style={{ left: `${tabs.x[i]}%`, top: `${tabs.y}%`, width: `${tabs.w}%`, height: `${tabs.h}%` }}
                    aria-label={`Afficher la page ${p.tab}`}
                    aria-current={i === active ? "page" : undefined}
                    onClick={() => onSelect(i)}
                />
            ))}
        </div>
    );
}

// Sous le rapport : le chemin de la donnée, du fichier brut au dashboard
function Pipeline({ page }) {
    return (
        <ol className={styles.dashPipeline} aria-label={`Pipeline : ${page.title}`} style={{ "--light": page.light }}>
            {page.pipeline.map(({ name, detail, icon }) => (
                <li key={name}>
                    <Icon name={icon} />
                    <div><strong>{name}</strong><span>{detail}</span></div>
                </li>
            ))}
        </ol>
    );
}

function Menu({ pages, active, onSelect, className }) {
    return (
        <div className={`${styles.reportMenu} ${className}`}>
            {pages.map((p, i) => (
                <button key={p.id} type="button" aria-current={i === active ? "page" : undefined} onClick={() => onSelect(i)}>
                    {p.tab}
                </button>
            ))}
        </div>
    );
}

function Actions({ page, onOpen }) {
    return (
        <div className={styles.dashActions}>
            <a href={page.repo} target="_blank" rel="noreferrer" className={styles.dashCode}>
                <Icon name="github" /> Voir le code sur GitHub
            </a>
            <button type="button" onClick={() => onOpen(page)}>
                <Icon name="expand" /> Agrandir
            </button>
        </div>
    );
}

// L'image suit légèrement la souris, ce qui donne la profondeur
const followPointer = (e) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", ((e.clientX - box.left) / box.width * 2 - 1).toFixed(3));
    e.currentTarget.style.setProperty("--my", ((e.clientY - box.top) / box.height * 2 - 1).toFixed(3));
};

// Appelle update au rythme de l'écran pendant le défilement
function useScrollUpdate(update) {
    const latest = useRef(update);
    useEffect(() => { latest.current = update; });
    useEffect(() => {
        let raf = 0;
        const request = () => {
            if (!raf) raf = requestAnimationFrame(() => { raf = 0; latest.current(); });
        };
        request();
        window.addEventListener("scroll", request, { passive: true });
        window.addEventListener("resize", request);
        return () => {
            window.removeEventListener("scroll", request);
            window.removeEventListener("resize", request);
            cancelAnimationFrame(raf);
        };
    }, []);
}

// ─── Rapport phare : il reste fixe et le défilement tourne ses pages ─────────

function PinnedReport({ report, onOpen }) {
    const trackRef = useRef(null);
    const stageRef = useRef(null);
    const [active, setActive] = useState(0);
    const { pages } = report;
    const page = pages[active];

    // Distance de défilement pendant laquelle le rapport reste fixe (0 sur un écran très bas)
    const runLength = () => trackRef.current.offsetHeight - stageRef.current.offsetHeight;

    useScrollUpdate(() => {
        const run = runLength();
        if (run < 1) return;
        const p = clamp(-trackRef.current.getBoundingClientRect().top / run, 0, 1);
        stageRef.current.style.setProperty("--p", p.toFixed(4));
        setActive(Math.min(pages.length - 1, Math.floor(p * pages.length)));
    });

    const goTo = (i) => {
        const run = runLength();
        if (run < 1) { setActive(i); return; }
        const box = trackRef.current.getBoundingClientRect();
        const pinned = box.top <= 0 && box.bottom >= window.innerHeight;
        window.scrollTo({
            top: window.scrollY + box.top + run * (i + 0.5) / pages.length,
            // Déjà fixe : la page change sur place, sans faire défiler celles du milieu
            behavior: pinned || prefersReducedMotion() ? "instant" : "smooth",
        });
    };

    return (
        <div ref={trackRef} className={styles.reportTrack} style={{ "--n": pages.length }}>
            <div ref={stageRef} className={styles.reportStage} role="group" aria-label={report.name} onPointerMove={followPointer}>
                <Report report={report} active={active} onSelect={goTo} onOpen={onOpen} />
                <Menu pages={pages} active={active} onSelect={goTo} className={styles.reportMenuSmall} />
                <div className={styles.reportCaption}>
                    <p key={page.headline} className={styles.reportHeadline}>{page.headline}</p>
                    <Actions page={page} onOpen={onOpen} />
                    <p key={page.note} className={styles.reportNote}>{page.note}</p>
                    <dl key={page.id} className={`${styles.dashFacts} ${styles.reportKpis}`}>
                        {page.kpis.map(([term, value]) => (
                            <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
                        ))}
                    </dl>
                    <Pipeline key={`${page.id}-pipeline`} page={page} />
                </div>
            </div>
        </div>
    );
}

// ─── Autres rapports : le texte d'un côté, la capture de l'autre ─────────────

function SideReport({ report, flip, onOpen }) {
    const rowRef = useRef(null);
    const [active, setActive] = useState(0);
    const { pages } = report;
    const page = pages[active];

    useScrollUpdate(() => {
        const box = rowRef.current.getBoundingClientRect();
        const p = clamp((window.innerHeight / 2 - box.top - box.height / 2) / window.innerHeight, -0.5, 0.5);
        rowRef.current.style.setProperty("--q", p.toFixed(4));
    });

    return (
        <article ref={rowRef} className={`${styles.dashRow} ${flip ? styles.dashRowFlip : ""}`} onPointerMove={followPointer}>
            <div>
                <h3 className={styles.dashTitle}>{page.title}</h3>
                {pages.length > 1 && <Menu pages={pages} active={active} onSelect={setActive} className={styles.reportMenuRow} />}
                <div key={page.id} className={styles.dashSwap}>
                    {page.label && <p className={styles.dashLabel}>{page.label}</p>}
                    {page.figures.map(([value, label]) => (
                        <p key={label} className={`${styles.dashFigure} ${page.figures.length > 1 ? styles.dashFigurePair : ""}`}>
                            <strong>{value}</strong>
                            <span>{label}</span>
                        </p>
                    ))}
                    {page.facts && (
                        <dl className={styles.dashFacts}>
                            {page.facts.map(([term, value]) => (
                                <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
                            ))}
                        </dl>
                    )}
                    <p className={styles.dashText}>{page.text}</p>
                </div>
                <Actions page={page} onOpen={onOpen} />
            </div>

            <Report report={report} active={active} onSelect={setActive} onOpen={onOpen}>
                {/* Halo : la capture elle-même, floutée derrière */}
                {pages.map((p, i) => (
                    <img key={p.id} className={`${styles.dashGlow} ${i === active ? styles.dashGlowOn : ""}`} src={p.src} alt="" aria-hidden="true" loading="lazy" />
                ))}
            </Report>
            <Pipeline page={page} />
        </article>
    );
}

// ─── La section classique : elle remplace la visite 3D sans WebGL2 ou avec les animations réduites ─

export default function Dashboards() {
    const [opened, setOpened] = useState(null);
    const open = (page) => setOpened(allPages.indexOf(page));

    return (
        <section id="dashboards" className={styles.sectionDash}>
            <div className={styles.dashIntro}>
                <div className={`${styles.sectionHeader} ${styles.revealVisible} ${styles.sectionHeaderLeft} ${styles.dashHeader}`}>
                    <div>
                        <span className={styles.sectionTag}>Data visualisation</span>
                        <h2 className={styles.sectionTitle}>Dashboards Power BI</h2>
                    </div>
                    <p>
                        Sous chaque dashboard, le chemin de la donnée, du fichier brut à Power BI, et le code de
                        nettoyage sur GitHub. Les boutons des rapports fonctionnent, essayez-les.
                    </p>
                </div>
            </div>

            <PinnedReport report={ivoire} onOpen={open} />

            {/* Attribution demandée par les licences des photos */}
            <p className={styles.dashCredits}>
                Photos détourées : coronavirus, CDC, domaine public. Hôtel Ivoire, Willstephe Vaho,{" "}
                <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a>.
                Sardinelle, NOAA, domaine public. Cabosse, Roger Culos, Muséum de Toulouse,{" "}
                <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>.
            </p>

            <SideReport report={marchesReport} flip onOpen={open} />
            <SideReport report={sneakersReport} onOpen={open} />
            <SideReport report={consolesReport} flip onOpen={open} />

            {opened !== null && <Lightbox index={opened} onChange={setOpened} onClose={() => setOpened(null)} />}
        </section>
    );
}
