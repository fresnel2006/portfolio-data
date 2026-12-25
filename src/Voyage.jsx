import { lazy, memo, Suspense, useRef, useState } from "react";
import styles from "./Portfolio.module.css";
import Icon from "./Icon.jsx";
import Lightbox from "./Lightbox.jsx";
import { prefersReducedMotion } from "./motion.js";
import { allPages } from "./reports.js";
import { useScene } from "./scene.js";
import { STOPS, TRACK } from "./voyage/stops.js";

const Dashboards = lazy(() => import("./Dashboards.jsx"));

// ─── La visite : mes dashboards sortent un par un d'un tourbillon de particules ───
// Le tourbillon est dessiné en WebGL (voyage/engine.js), et les captures y volent. À l'arrêt, les captures
// et les textes sont du vrai HTML : ils restent nets, lisibles et cliquables.

export default memo(function Voyage({ ready }) {
    const sectionRef = useRef(null);
    const stageRef = useRef(null);
    const canvasRef = useRef(null);
    const navRef = useRef(null);
    const captions = useRef([]);
    const screens = useRef([]);
    const [failed, setFailed] = useState(prefersReducedMotion);
    const [opened, setOpened] = useState(null);

    const onStop = (i) => {
        const nav = navRef.current;
        if (!nav) return;
        [...nav.children].forEach((b, k) => b.toggleAttribute("data-on", k === i));
        const b = nav.children[i];
        nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
    };
    const engine = useScene({
        on: ready && !failed, order: 0, place: () => sectionRef.current,
        make: async (isDead) => {
            const { createVoyage } = await import("./voyage/engine.js");
            if (isDead()) return null;
            return createVoyage({
                canvas: canvasRef.current, section: sectionRef.current, stage: stageRef.current,
                captions: captions.current, screens: screens.current, onStop, isDead,
            });
        },
        fail: () => setFailed(true),     // sans WebGL2, la section classique montre les mêmes dashboards
    });

    if (failed) return <Suspense fallback={null}><Dashboards /></Suspense>;
    const go = (i) => { if (engine.current) window.scrollTo({ top: engine.current.scrollFor(i) }); };

    return (
        <section id="voyage" ref={sectionRef} className={styles.voyage} style={{ "--length": TRACK.length + 1 }} aria-label="Visite de mes projets">
            {/* Les liens "Dashboards" du site mènent ici */}
            <span id="dashboards" className={styles.voyageAnchor} />
            <div ref={stageRef} className={styles.voyageStage}>
                <canvas ref={canvasRef} className={styles.voyageCanvas} aria-hidden="true" />

                {STOPS.map((stop, i) => stop.page && (
                    <button
                        key={stop.id}
                        ref={(el) => { screens.current[i] = el; }}
                        type="button"
                        className={styles.voyageScreen}
                        data-cursor="Agrandir"
                        aria-label={`Agrandir : ${stop.title}`}
                        onClick={() => setOpened(allPages.indexOf(stop.page))}
                    >
                        <img alt="" draggable="false" />
                    </button>
                ))}

                {STOPS.map((stop, i) => (
                    <article key={stop.id} ref={(el) => { captions.current[i] = el; }} className={`${styles.voyageCaption} ${stop.page ? "" : styles.voyageWide}`}>
                        {stop.unit && <p className={styles.voyageUnit}><span className={styles.voyageHidden}>{stop.number} </span>{stop.unit}</p>}
                        <h3>{stop.title}</h3>
                        <p className={styles.voyageText}>{stop.text}</p>
                        {stop.facts?.length > 0 && (
                            <dl className={styles.voyageFacts}>
                                {stop.facts.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
                            </dl>
                        )}
                        {stop.steps && (
                            <ul className={styles.voyageSteps} aria-label="Du fichier brut au dashboard">
                                {stop.steps.map(({ name, detail, icon }) => (
                                    <li key={name}><Icon name={icon} /><span><strong>{name}</strong> <small>{detail}</small></span></li>
                                ))}
                            </ul>
                        )}
                        {stop.repo && (
                            <div className={styles.dashActions}>
                                <a href={stop.repo} target="_blank" rel="noreferrer" className={styles.dashCode}>
                                    <Icon name="github" /> Voir le code
                                </a>
                                {stop.page && (
                                    <button type="button" onClick={() => setOpened(allPages.indexOf(stop.page))}>
                                        <Icon name="expand" /> Agrandir
                                    </button>
                                )}
                                {stop.more && <a href="#projects">Voir mes projets ETL</a>}
                            </div>
                        )}
                        {stop.credit && (
                            <p className={styles.voyageCredit}>
                                Photo : {stop.credit[0]}, {stop.credit[1][1]
                                    ? <a href={stop.credit[1][1]} target="_blank" rel="noreferrer">{stop.credit[1][0]}</a>
                                    : stop.credit[1][0]}
                            </p>
                        )}
                    </article>
                ))}

                <div className={styles.voyageBar}>
                    <div ref={navRef} className={styles.voyageNav}>
                        {STOPS.map((stop, i) => <button key={stop.id} type="button" onClick={() => go(i)}>{stop.name}</button>)}
                    </div>
                    <a href="#projects" className={styles.voyageSkip}>Passer la visite</a>
                </div>
            </div>
            {opened !== null && <Lightbox index={opened} onChange={setOpened} onClose={() => setOpened(null)} />}
        </section>
    );
});
