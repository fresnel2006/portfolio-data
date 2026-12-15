import { useEffect, useRef, useState } from "react";
import styles from "./Portfolio.module.css";
import { clamp, prefersReducedMotion } from "./motion.js";

// Captures des rapports Power BI, sans retouche
import covid from "./assets/dashboards/covid.png";
import hotels from "./assets/dashboards/hotels.png";
import peche from "./assets/dashboards/peche.png";
import cacao from "./assets/dashboards/cacao.png";
import sneakers from "./assets/dashboards/sneakers.png";
import xbox from "./assets/dashboards/xbox.png";
import playstation from "./assets/dashboards/playstation.png";
import nintendo from "./assets/dashboards/nintendo.png";

// Les images détourées de ces mêmes rapports, posées par-dessus la capture
import covidObjet from "./assets/dashboards/objets/covid.webp";
import hotelsObjet from "./assets/dashboards/objets/hotels.webp";
import pecheObjet from "./assets/dashboards/objets/peche.webp";
import cacaoObjet from "./assets/dashboards/objets/cacao.webp";
import sneakersObjet from "./assets/dashboards/objets/sneakers.webp";
import xboxObjet from "./assets/dashboards/objets/xbox.webp";
import playstationObjet from "./assets/dashboards/objets/playstation.webp";
import nintendoObjet from "./assets/dashboards/objets/nintendo.webp";

const GH = "https://github.com/fresnel2006";
const CONSOLES_REPO = `${GH}/nettoyage-consoles-jeux-video`;

// Positions en % de la page Power BI :
//   cut    zone réservée à l'image (bord droit, bord haut)
//   tabs   boutons de navigation du rapport (x de chacun, puis y, largeur, hauteur)
//   object image détourée : place d'origine (x, y, w), décollage (pop), mouvement au défilement (drift)

const ivoire = {
    name: "Côte d'Ivoire en données",
    ground: "#1e1e1e",
    cut: [46.4, 22],
    tabs: { x: [46.88, 59.79, 72.71, 85.63], y: 5.56, w: 12.08, h: 5.74 },
    pages: [
        {
            id: "covid",
            tab: "COVID-19",
            title: "La COVID-19 en Côte d'Ivoire",
            src: covid,
            repo: `${GH}/data-covid`,
            light: "232 96 90",
            object: { src: covidObjet, x: 5.17, y: 27.96, w: 37.4, pop: ["-5%", "1%", 1.14, "-8deg"], drift: ["0%", "0%", "44deg"] },
            headline: "11 135 nouveaux cas en mars 2021, le mois le plus touché.",
            note: "Cas, décès et vaccination de mars 2020 à septembre 2022. Source : Our World in Data.",
            kpis: [["Cas confirmés", "87,13K"], ["Décès", "823"], ["Personnes vaccinées", "10,72M"]],
        },
        {
            id: "hotels",
            tab: "Hôtels",
            title: "Hôtels et restauration en Côte d'Ivoire",
            src: hotels,
            repo: `${GH}/data-hotels-et-restaurations-en-cote-d-ivoire`,
            light: "90 169 232",
            object: { src: hotelsObjet, x: 3.13, y: 40.37, w: 41.67, pop: ["-3%", "2%", 1.12, "0deg"], drift: ["-7%", "0%", "0deg"] },
            headline: "Abidjan réunit 65 % des 7 222 établissements recensés.",
            note: "Hôtels, restaurants et cafés par catégorie et par ville. Source : contributeurs OpenStreetMap.",
            kpis: [["Établissements", "7,22K"], ["Restaurants", "3,94K"], ["Hôtels", "916"]],
        },
        {
            id: "peche",
            tab: "Pêche",
            title: "La pêche industrielle ivoirienne",
            src: peche,
            repo: `${GH}/data-chiffres-sur-la-peche-indistruelle-de-cote-d-ivoire`,
            light: "60 196 167",
            object: { src: pecheObjet, x: 2.95, y: 49.66, w: 42, pop: ["-6%", "0%", 1.14, "-4deg"], drift: ["-18%", "0%", "-5deg"] },
            headline: "Les captures ont été divisées par deux entre 2003 et 2012.",
            note: "Captures, valeur et espèces de 2003 à 2012. Les marées de 2009 et 2012 manquent dans la source.",
            kpis: [["Captures (tonnes)", "133,12K"], ["Valeur (millions FCFA)", "46,74K"], ["Marées", "16,51K"]],
        },
        {
            id: "cacao",
            tab: "Cacao",
            title: "Les exportations de cacao ivoirien",
            src: cacao,
            repo: `${GH}/analyse-cacao-cote-divoire`,
            light: "217 160 102",
            object: { src: cacaoObjet, x: 3.13, y: 37.07, w: 41.67, pop: ["-3%", "2%", 1.12, "0deg"], drift: ["0%", "0%", "12deg"] },
            headline: "Un quart du cacao exporté part aux Pays-Bas.",
            note: "Volumes et pays de destination de 2016 à 2024. Source : Trase.",
            kpis: [["Tonnes exportées", "15,97M"], ["Pays de destination", "77"], ["Groupes de négoce", "198"]],
        },
    ],
};

const sneakersReport = {
    name: "Analyse des ventes de sneakers 2017",
    ground: "#3a3a3a",
    cut: [39.6, 14.6],
    pages: [
        {
            id: "sneakers",
            title: "Analyse des ventes de sneakers 2017",
            src: sneakers,
            repo: `${GH}/nettoyage-donnees-stockx`,
            light: "214 32 36",
            object: { src: sneakersObjet, x: 2.33, y: 16.53, w: 35.59, pop: ["-11%", "8%", 1.2, "-5deg"], drift: ["0%", "-5%", "10deg"] },
            figures: [["533,21K", "yeezy"], ["268,96K", "off-white"]],
            label: "Chiffre d'affaires par marque",
            text: "1 000 ventes StockX, par région et par modèle. Plus d'une sur cinq part en Californie, et la Yeezy Zebra est la paire la plus vendue.",
        },
    ],
};

const consolesReport = {
    name: "Ventes de consoles",
    ground: "#3a3a3a",
    cut: [46.8, 30],
    tabs: { x: [47.55, 65.16, 82.86], y: 7.04, w: 15.83, h: 6.85 },
    pages: [
        {
            id: "xbox",
            tab: "Xbox",
            title: "Consoles Xbox",
            src: xbox,
            repo: CONSOLES_REPO,
            light: "16 124 16",
            object: { src: xboxObjet, x: 10.44, y: 33.89, w: 26.87, pop: ["-32%", "14%", 1.34, "0deg"], drift: ["0%", "-8%", "0deg"] },
            figures: [["183,33M", "consoles vendues"]],
            facts: [["Modèles comparés", "5"], ["Prix de lancement", "299,99 $ à 499,99 $"]],
            text: "La Xbox 360 fait à elle seule 46 % des ventes.",
        },
        {
            id: "playstation",
            tab: "PlayStation",
            title: "Consoles PlayStation",
            src: playstation,
            repo: CONSOLES_REPO,
            light: "108 174 224",
            object: { src: playstationObjet, x: 7.3, y: 38.9, w: 32.8, pop: ["-21%", "10%", 1.36, "0deg"], drift: ["0%", "-8%", "0deg"] },
            figures: [["595,47M", "consoles vendues"]],
            facts: [["Modèles comparés", "8"], ["Prix de lancement", "249,99 $ à 599,99 $"]],
            text: "La PlayStation 2 mène avec 155 millions de consoles, soit 26 % des ventes.",
        },
        {
            id: "nintendo",
            tab: "Nintendo",
            title: "Consoles Nintendo",
            src: nintendo,
            repo: CONSOLES_REPO,
            light: "226 54 54",
            object: { src: nintendoObjet, x: 7.6, y: 36.75, w: 32.66, pop: ["-18%", "4%", 1.3, "0deg"], drift: ["0%", "-8%", "0deg"] },
            figures: [["595,00M", "consoles vendues"]],
            facts: [["Modèles comparés", "9"], ["Prix de lancement", "149,99 $ à 299,99 $"]],
            text: "La DS mène avec 154 millions de consoles, soit 26 % des ventes.",
        },
    ],
};

const allPages = [ivoire, sneakersReport, consolesReport].flatMap((r) => r.pages);

// ─── Un rapport : ses pages, son image détourée et ses boutons ───────────────

function Report({ report, active, onSelect, onOpen, children }) {
    const { pages, tabs, cut, ground } = report;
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
            className={`${styles.report} ${live ? styles.reportLive : ""}`}
            style={{ "--ground": ground, "--cut-x": `${cut[0]}%`, "--cut-y": `${cut[1]}%`, "--n": pages.length }}
        >
            {children}
            <button
                type="button"
                className={styles.reportOpen}
                onClick={() => onOpen(pages[active])}
                aria-label={`Agrandir : ${pages[active].title}`}
            >
                {pages.map((p, i) => (
                    <img
                        key={p.id}
                        src={near ? p.src : undefined}
                        width="1433"
                        height="806"
                        decoding="sync"
                        onLoad={() => setLoaded((l) => ({ ...l, [p.id]: true }))}
                        alt={i === active ? `Rapport Power BI : ${p.title}` : ""}
                        className={`${styles.reportPage} ${i <= shown ? styles.reportPageOn : ""}`}
                    />
                ))}
            </button>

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
            <button type="button" onClick={() => onOpen(page)}>
                <i className="fa-solid fa-expand"></i> Agrandir
            </button>
            <a href={page.repo} target="_blank" rel="noreferrer">
                <i className="devicon-github-original"></i> Voir le nettoyage
            </a>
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
            <div className={styles.dashInfo}>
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
        </article>
    );
}

// ─── Capture en grand ────────────────────────────────────────────────────────

function Lightbox({ index, onChange, onClose }) {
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
                <img src={page.src} width="1433" height="806" alt={`Rapport Power BI : ${page.title}`} />
            </div>
            <div className={styles.lightboxNav}>
                <button type="button" onClick={() => move(-1)}><i className="fa-solid fa-arrow-left"></i> Précédent</button>
                <button type="button" onClick={() => move(1)}>Suivant <i className="fa-solid fa-arrow-right"></i></button>
            </div>
        </dialog>
    );
}

export default function Dashboards() {
    const [opened, setOpened] = useState(null);
    const open = (page) => setOpened(allPages.indexOf(page));

    return (
        <section id="dashboards" className={styles.sectionDash}>
            <div className={styles.dashIntro}>
                <div className={`${styles.sectionHeader} ${styles.sectionHeaderLeft} ${styles.dashHeader}`}>
                    <div>
                        <span className={styles.sectionTag}>Data visualisation</span>
                        <h2 className={styles.sectionTitle}>Dashboards Power BI</h2>
                    </div>
                    <p>
                        Trois rapports faits avec Power BI, Power Query et DAX, sur des données que j'ai nettoyées
                        en Python et en SQL. Leurs boutons fonctionnent : cliquez dessus pour changer de page.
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

            <SideReport report={sneakersReport} onOpen={open} />
            <SideReport report={consolesReport} flip onOpen={open} />

            {opened !== null && <Lightbox index={opened} onChange={setOpened} onClose={() => setOpened(null)} />}
        </section>
    );
}
