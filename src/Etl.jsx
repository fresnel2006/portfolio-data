import { useEffect, useRef, useState } from "react";
import styles from "./Portfolio.module.css";
import Icon from "./Icon.jsx";
import { prefersReducedMotion } from "./motion.js";
import { useScene } from "./scene.js";

// ─── La chaîne ETL en 3D : les valeurs sales d'un projet traversent l'anneau et se rangent, propres, en tableau ───
// Les projets passent l'un après l'autre. Dès qu'on en choisit un, la chaîne reste dessus.

const TOOLS = { pyspark: "spark", pandas: "pandas", sql: "duckdb" };
const withTool = (project) => ({ ...project, tool: TOOLS[project.category] });

export default function Etl({ projects, picked, onPick, ready, children }) {
    const stageRef = useRef(null);
    const canvasRef = useRef(null);
    const topRef = useRef(null);
    const stepsRef = useRef(null);
    const navRef = useRef(null);
    const [enabled, setEnabled] = useState(() => !prefersReducedMotion());
    const [turn, setTurn] = useState(0);
    const index = picked ? projects.findIndex((p) => p.title === picked) : turn % projects.length;
    const project = projects[index], next = projects[(index + 1) % projects.length];

    const latest = useRef(null);
    useEffect(() => { latest.current = { project, next, picked }; });

    const engine = useScene({
        on: enabled && ready, order: 1, place: () => stageRef.current,
        make: async (isDead) => {
            const { createChain } = await import("./etl/engine.js");
            if (isDead()) return null;
            const show = () => made?.show(withTool(latest.current.project), withTool(latest.current.next));
            const made = await createChain({
                canvas: canvasRef.current, stage: stageRef.current, top: topRef.current, bottom: stepsRef.current, isDead,
                onProgress: (p) => navRef.current?.style.setProperty("--p", p.toFixed(3)),
                onPhase: (step) => { if (stepsRef.current) stepsRef.current.dataset.step = step; },
                onCycle: () => { if (latest.current.picked) show(); else setTurn((t) => t + 1); },
            });
            show();
            return made;
        },
        fail: () => setEnabled(false),     // sans WebGL2, la liste des projets suffit
    });

    useEffect(() => {
        engine.current?.show(withTool(project), withTool(next));
        const nav = navRef.current, b = nav?.children[index];
        if (b) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
    }, [engine, project, next, index]);

    if (!enabled) return <div className={styles.etlPlain}>{children}</div>;

    return (
        <div ref={stageRef} className={styles.etlStage}>
            <canvas ref={canvasRef} className={styles.etlCanvas} aria-hidden="true" />
            <div ref={topRef} className={styles.etlTop}>
                {children}
                <div className={styles.etlProject}>
                    <div key={project.title} className={styles.etlSwap}>
                        <h3>{project.title}</h3>
                        <p>{project.intro}</p>
                        <div className={styles.dashActions}>
                            {project.links.map(({ label, url }) => (
                                <a key={url} href={url} target="_blank" rel="noreferrer" className={styles.dashCode}>
                                    <Icon name="github" /> {project.links.length > 1 ? `Code ${label}` : "Voir le code"}
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <ol ref={stepsRef} className={styles.etlSteps}>
                <li><strong>Extraire</strong><span>{project.badge}</span></li>
                <li><strong>Transformer</strong><span>{project.tags.filter((t) => t !== "ETL").join(", ")}</span></li>
                <li><strong>Charger</strong><span>Prêt pour l'analyse</span></li>
            </ol>
            <div className={styles.voyageBar}>
                <div ref={navRef} className={`${styles.voyageNav} ${styles.etlNav}`}>
                    {projects.map((p, i) => (
                        <button key={p.title} type="button" data-on={i === index ? "" : undefined} aria-pressed={i === index} onClick={() => onPick(p.title)}>{p.short}</button>
                    ))}
                </div>
                <a href="#projets-detail" className={styles.voyageSkip}>Voir le détail</a>
            </div>
        </div>
    );
}
