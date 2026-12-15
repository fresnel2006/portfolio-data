import { useEffect, useState } from "react";
import styles from "./Portfolio.module.css";
import { RevealWords } from "./Effects.jsx";
import { prefersReducedMotion } from "./motion.js";

const GH = "https://github.com/fresnel2006";

// ─── Projet vedette : cacao ivoirien & déforestation ─────────────────────────

const CACAO_REPO = `${GH}/analyse-cacao-cote-divoire`;

// Somme de la colonne "volume" par année, calculée sur le CSV Trase du dépôt (tonnes)
const cacaoVolumes = [
    { year: 2016, tonnes: 1486403 },
    { year: 2017, tonnes: 1998240 },
    { year: 2018, tonnes: 1412330 },
    { year: 2019, tonnes: 2006406 },
    { year: 2020, tonnes: 1904048 },
    { year: 2021, tonnes: 1979405 },
    { year: 2022, tonnes: 1886302 },
    { year: 2023, tonnes: 1765143 },
    { year: 2024, tonnes: 1536045 },
];
const cacaoMax = Math.max(...cacaoVolumes.map((d) => d.tonnes));
const formatMt = (t) => (t / 1e6).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatT = (t) => t.toLocaleString("fr-FR");

const cacaoSteps = [
    { icon: "fa-solid fa-file-csv", title: "Lecture directe", text: "Un CSV de 38 Mo interrogé en SQL, sans base à installer." },
    { icon: "fa-solid fa-spell-check", title: "Normalisation", text: "Départements, coopératives, exportateurs et pays harmonisés." },
    { icon: "fa-solid fa-filter", title: "Contrôle qualité", text: "Doublons, valeurs inconnues et montants négatifs écartés." },
    { icon: "fa-solid fa-tree", title: "Déforestation", text: "Données prêtes pour étudier la déforestation liée au cacao." },
];

const cacaoFlow = [
    { label: "CSV Trase", sub: "Données brutes", icon: "fa-solid fa-file-csv", cls: styles.textSupabase },
    { label: "DuckDB", sub: "Requêtes SQL", icon: "fa-solid fa-database", cls: styles.textDuckdb },
    { label: "Pandas", sub: "Table nettoyée", icon: "devicon-pandas-plain", cls: styles.textPandas },
    { label: "Jupyter", sub: "Exploration", icon: "devicon-jupyter-plain", cls: styles.textJupyter },
];

function CacaoChart() {
    return (
        <figure className={styles.chart}>
            <figcaption className={styles.chartTitle}>
                Cacao ivoirien exporté par an
                <span>en millions de tonnes</span>
            </figcaption>
            <ul className={styles.chartPlot}>
                {cacaoVolumes.map(({ year, tonnes }, i) => (
                    <li
                        key={year}
                        className={styles.chartCol}
                        tabIndex={0}
                        aria-label={`${year} : ${formatT(tonnes)} tonnes`}
                    >
                        <span className={styles.chartTip} aria-hidden="true">{formatT(tonnes)} t</span>
                        <span className={styles.chartValue} aria-hidden="true">{formatMt(tonnes)}</span>
                        <span
                            className={styles.chartBar}
                            style={{ height: `${(tonnes / cacaoMax) * 70}%`, transitionDelay: `${i * 0.06}s` }}
                        />
                        <span className={styles.chartYear} aria-hidden="true">{year}</span>
                    </li>
                ))}
            </ul>
            <p className={styles.chartSource}>Source : Trase, calculé sur le CSV du projet.</p>
        </figure>
    );
}

export function CacaoProject() {
    return (
        <section id="featured" className={styles.sectionFeatured}>
            <div className={styles.sectionHeader}>
                <span className={styles.sectionTag}>Projet phare</span>
                <h2 className={styles.sectionTitle}>Cacao ivoirien & déforestation</h2>
                <p className={styles.sectionSubtitle}>
                    Exploration des exportations de cacao de Côte d'Ivoire : départements,
                    coopératives, exportateurs, pays de destination et déforestation liée.
                </p>
            </div>

            <div className={`${styles.featuredCard} ${styles.reveal}`}>
                <div className={`${styles.browserFrame} ${styles.notebook}`}>
                    <div className={styles.browserBar}>
                        <span className={styles.browserDots}><i /><i /><i /></span>
                        <span className={styles.browserUrl}><i className="fa-solid fa-database"></i> duckdb · cote_divoire_cocoa</span>
                    </div>
                    <pre className={styles.sqlCode}>
                        <b>select</b> year, <b>sum</b>(volume){"\n"}
                        <b>from</b> <em>'cote_divoire_cocoa_v1_2_0.csv'</em>{"\n"}
                        <b>group by</b> year <b>order by</b> year;
                    </pre>
                    <CacaoChart />
                </div>

                <div className={styles.featuredBody}>
                    <div className={styles.featuredIntro}>
                        <h3>Le problème</h3>
                        <RevealWords text="Le cacao fait vivre de nombreuses coopératives, mais il pèse aussi sur la forêt. Les données existent, dans un fichier trop lourd et trop irrégulier pour être lu tel quel. Ce projet le nettoie et le rend interrogeable en SQL." />
                        <div className={styles.featuredActions}>
                            <a href={CACAO_REPO} target="_blank" rel="noreferrer" className={styles.btnPrimary}>
                                <i className="devicon-github-original"></i> Code source
                            </a>
                            <a href={`${CACAO_REPO}/blob/main/main.ipynb`} target="_blank" rel="noreferrer" className={styles.btnSecondary}>
                                <i className="fa-solid fa-book-open"></i> Lire le notebook
                            </a>
                        </div>
                    </div>
                    <div className={styles.espacesGrid}>
                        {cacaoSteps.map(({ icon, title, text }) => (
                            <div key={title} className={styles.espaceItem}>
                                <i className={icon}></i>
                                <div>
                                    <h4>{title}</h4>
                                    <p>{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className={styles.archWrapper}>
                    <span className={styles.archLabel}>Pipeline</span>
                    <div className={styles.archFlow}>
                        {cacaoFlow.map(({ label, sub, icon, cls }, idx) => (
                            <div key={label} className={styles.archStep}>
                                <div className={styles.archNode}>
                                    <i className={`${icon} ${cls}`}></i>
                                    <div>
                                        <strong>{label}</strong>
                                        <span>{sub}</span>
                                    </div>
                                </div>
                                {idx < cacaoFlow.length - 1 && <span className={styles.archArrow}>→</span>}
                            </div>
                        ))}
                    </div>
                    <div className={styles.featuredStats}>
                        <div><strong>151 261</strong><span>lignes dans le fichier</span></div>
                        <div><strong>9</strong><span>années, de 2016 à 2024</span></div>
                        <div><strong>38 Mo</strong><span>lus directement en SQL</span></div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// ─── Avant / après : transformations issues des scripts sur GitHub ───────────

const cleanings = [
    {
        id: "stockx",
        name: "StockX",
        type: "Pandas",
        file: "nettoyage-donnees-stockx/main.py",
        url: `${GH}/nettoyage-donnees-stockx`,
        caption: "Les prix et les pointures deviennent de vrais nombres, les dates de vraies dates.",
        rows: [
            { field: "Sale Price", raw: '"$1,097"', clean: "1097.0", rule: "texte → nombre" },
            { field: "Brand", raw: '" Yeezy"', clean: '"yeezy"', rule: "espaces et casse" },
            { field: "Order Date", raw: '"9/1/17"', clean: "2017-09-01", rule: "texte → date" },
        ],
    },
    {
        id: "hotels",
        name: "Hôtels de Côte d'Ivoire",
        type: "PySpark",
        file: "data-hotels-et-restaurations-en-cote-d-ivoire/main.py",
        url: `${GH}/data-hotels-et-restaurations-en-cote-d-ivoire`,
        caption: "Des villes écrites en cyrillique, des accents à normaliser et des valeurs manquantes.",
        rows: [
            { field: "ville", raw: '"абиджан"', clean: '"abidjan"', rule: "cyrillique traduit" },
            { field: "catégorie", raw: '"Hôtel "', clean: '"hotel"', rule: "accents et espaces" },
            { field: "rue", raw: "null", clean: '"non specifie"', rule: "valeur manquante" },
        ],
    },
    {
        id: "clients",
        name: "Fichier clients",
        type: "Pandas",
        file: "clients_dirty_data/main.py",
        url: `${GH}/clients_dirty_data`,
        caption: "Fautes de frappe, indicatifs téléphoniques et âges impossibles corrigés.",
        rows: [
            { field: "ville", raw: '"Abidjann"', clean: '"abidjan"', rule: "faute de frappe" },
            { field: "telephone", raw: '"+225 07 00-00 00 00"', clean: '"0700000000"', rule: "format unique" },
            { field: "age", raw: '"150"', clean: "<NA>", rule: "valeur impossible" },
        ],
    },
    {
        id: "consoles",
        name: "Consoles de jeux",
        type: "Pandas",
        file: "nettoyage-consoles-jeux-video/main.py",
        url: `${GH}/nettoyage-consoles-jeux-video`,
        caption: "Prix, ventes et périodes remis au propre, puis séparés par constructeur.",
        rows: [
            { field: "Total Systems Sold", raw: '" 1,000,000 "', clean: "1000000", rule: "texte → entier" },
            { field: "Original Price", raw: '" $611.21 "', clean: "611.21", rule: "devise retirée" },
            { field: "Time period", raw: '"2020?present"', clean: '"2020-2026"', rule: "période lisible" },
        ],
    },
];

export function CleaningShowcase() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const current = cleanings[active];

    // Défilement automatique d'un jeu de données à l'autre
    useEffect(() => {
        if (paused || prefersReducedMotion()) return;
        const id = setInterval(() => setActive((a) => (a + 1) % cleanings.length), 5500);
        return () => clearInterval(id);
    }, [paused, active]);

    return (
        <section id="cleaning" className={styles.sectionShowcase}>
            <div className={styles.sectionHeader}>
                <span className={styles.sectionTag}>Avant / après</span>
                <h2 className={styles.sectionTitle}>Du brut au propre</h2>
                <p className={styles.sectionSubtitle}>Exemples des règles de nettoyage appliquées par mes scripts.</p>
            </div>

            <div
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                <div className={styles.showcaseTabs}>
                    {cleanings.map((c, i) => (
                        <button
                            key={c.id}
                            aria-pressed={i === active}
                            className={`${styles.showcaseTab} ${i === active ? styles.showcaseTabActive : ""}`}
                            onClick={() => setActive(i)}
                        >
                            <strong>{c.name}</strong>
                            <span>{c.type}</span>
                        </button>
                    ))}
                </div>

                <div className={styles.showcaseStage}>
                    <div className={styles.showcaseLaptop}>
                        <div className={styles.browserBar}>
                            <span className={styles.browserDots}><i /><i /><i /></span>
                            <span className={styles.browserUrl}><i className="fa-solid fa-code"></i> {current.file}</span>
                        </div>
                        <div className={styles.cleanTable} key={current.id}>
                            <div className={styles.cleanHead} aria-hidden="true">
                                <span>colonne</span><span>brut</span><span /><span>propre</span>
                            </div>
                            {current.rows.map(({ field, raw, clean, rule }, i) => (
                                <div key={field} className={styles.cleanRow} style={{ animationDelay: `${0.15 + i * 0.18}s` }}>
                                    <div className={styles.cleanField}>{field}<small>{rule}</small></div>
                                    <code className={styles.cleanRaw}>{raw}</code>
                                    <span className={styles.archArrow}>→</span>
                                    <code className={styles.cleanOk}>{clean}</code>
                                </div>
                            ))}
                            <span className={styles.showcaseScan} />
                        </div>
                    </div>
                </div>

                <div className={`${styles.showcaseFooter} ${styles.cleanFooter}`}>
                    <p className={styles.showcaseCaption}>
                        <span>{String(active + 1).padStart(2, "0")} / {String(cleanings.length).padStart(2, "0")}</span>
                        {current.caption}
                    </p>
                    <a href={current.url} target="_blank" rel="noreferrer" className={styles.btnSecondary}>
                        Voir le script <i className="fa-solid fa-arrow-up-right-from-square"></i>
                    </a>
                </div>
            </div>
        </section>
    );
}

// ─── Ce que je fais : lignes qui se remplissent au survol ────────────────────

const services = [
    {
        name: "Nettoyer",
        pitch: "Rendre fiables des données qui ne le sont pas.",
        text: "Doublons, types, dates, fautes de frappe et valeurs impossibles, avec Pandas et PySpark.",
        example: "StockX · Finance & RH · Fichier clients",
    },
    {
        name: "Transformer",
        pitch: "Passer du fichier brut à une table exploitable.",
        text: "Traitements PySpark, requêtes SQL et DuckDB, jusqu'aux bases PostgreSQL et Supabase.",
        example: "Crimes à Los Angeles · Décès 2025 · Hôtels de Côte d'Ivoire",
    },
    {
        name: "Analyser",
        pitch: "Faire parler la donnée pour décider.",
        text: "Indicateurs en SQL, exploration dans Jupyter et restitution en tableaux de bord avec Power BI.",
        example: "Cacao & déforestation · RH et projets",
    },
];

export function Services() {
    return (
        <section id="services" className={styles.sectionServices}>
            <div className={`${styles.sectionHeader} ${styles.sectionHeaderLeft}`}>
                <span className={styles.sectionTag}>Ce que je fais</span>
                <h2 className={styles.sectionTitle}>De la collecte à la décision</h2>
            </div>
            <div className={styles.serviceList}>
                {services.map(({ name, pitch, text, example }, i) => (
                    <div key={name} className={styles.serviceRow} data-cursor>
                        <span className={styles.serviceNum}>{String(i + 1).padStart(2, "0")}</span>
                        <h3 className={styles.serviceName}>{name}</h3>
                        <div className={styles.serviceText}>
                            <strong>{pitch}</strong>
                            <p>{text}</p>
                            <span>{example}</span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
