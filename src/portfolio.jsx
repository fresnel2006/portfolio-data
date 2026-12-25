import { memo, useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import styles from "./Portfolio.module.css";
import portrait from './assets/portrait.webp';
import Badge from "./Badge.jsx";
import Icon from "./Icon.jsx";
import Logo from "./Logo.jsx";
import Cursor from "./Cursor.jsx";
import { Marquee, SplitText } from "./Effects.jsx";
import Swarm from "./Swarm.jsx";
import Voyage from "./Voyage.jsx";
import Etl from "./Etl.jsx";
import Footer from "./Footer.jsx";
import ScrollRail from "./ScrollRail.jsx";
import Journey from "./Journey.jsx";
import { CV, mailLink } from "./contact.js";
import { prefersReducedMotion } from "./motion.js";
import { Services } from "./Sections.jsx";
import Cleaning from "./Cleaning.jsx";
import Certifications from "./Certifications.jsx";
import { certTabs, certifications, orgLogos } from "./certs.jsx";

// ─── SVG inline réutilisables ────────────────────────────────────────────────

const PySparkSvg = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C8.5 2 6 4 6 4S3 3.5 2 6c1 0 2 .5 2.5 1.5C3.5 8.5 3 10 3 11c0 3.5 2.5 5.5 5 6.5L6 21h12l-2-3.5c2.5-1 5-3 5-6.5 0-1-.5-2.5-1.5-3.5C20 6.5 21 6 22 6c-1-2.5-4-2-4-2S15.5 2 12 2z" fill="#E25A1B" />
        <circle cx="9" cy="11" r="1.5" fill="white" opacity="0.9" />
        <circle cx="15" cy="11" r="1.5" fill="white" opacity="0.9" />
    </svg>
);

const PowerBISvg = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="2" y="14" width="4" height="8" rx="1" fill="#F2C811" />
        <rect x="8" y="9" width="4" height="13" rx="1" fill="#F2C811" opacity="0.8" />
        <rect x="14" y="4" width="4" height="18" rx="1" fill="#F2C811" opacity="0.6" />
        <rect x="20" y="7" width="2" height="15" rx="1" fill="#F2C811" opacity="0.4" />
    </svg>
);

// Devicon n'a pas de "supabase-plain" (icône carrée seule), uniquement un wordmark.
// On utilise donc un SVG inline (logo éclair Supabase) pour garantir l'affichage.
const SupabaseSvg = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M13.5 2 4 14.5h7.2L10.5 22 20 9.5h-7.2L13.5 2z" fill="#3ECF8E" />
    </svg>
);

// Devicon n'a pas d'icône DuckDB — SVG inline (le canard jaune du logo).
const DuckDbSvg = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <circle cx="10" cy="12" r="8" fill="#FFF000" stroke="#000000" strokeWidth="1" />
        <circle cx="15.2" cy="9.6" r="1.1" fill="#000000" />
        <path d="M17 11.5c2.2.6 4.2.1 5.2-1.4-.7 2.8-2.9 4.2-5.4 4.2" fill="#FFF000" stroke="#000000" strokeWidth="1" strokeLinejoin="round" />
    </svg>
);

// Pandas en deux tons, comme le vrai logo : les barres suivent la couleur du texte
const PandasSvg = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#fff" d="M16.922 0h2.623v18.104h-2.623zM12.796 5.903h2.623v5.446h-2.623zM12.796 17.1h2.623v5.446h-2.623zM4.456 5.896h2.622V24H4.455zM8.669 12.606h2.623v5.447H8.67zM8.669 1.419h2.623v5.446H8.67z" />
        <path fill="#ffca00" d="M8.669 8.455h2.623v2.57H8.67z" />
        <path fill="#e70488" d="M12.796 12.94h2.623v2.57h-2.623z" />
    </svg>
);

// Le vrai logo
// Apache Airflow est un "pinwheel" en papier à 4 pales pointant vers les
// coins (NO rouge, NE cyan, SE vert, SO bleu), chaque pale étant composée
// d'une moitié courbée foncée + un pli plus clair, avec un petit point
// sombre au centre. On reproduit cette forme précisément en inline.
const AIRFLOW_BLADE_MAIN = "M12 12 L3 3 C7 3 12 6 12 12 Z";
const AIRFLOW_BLADE_FOLD = "M12 12 L3 3 C6 6 9 9 12 12 Z";
const airflowBlades = [
    { rotate: 0, main: "#E8402D", fold: "#F4795C" },   // Nord-Ouest — rouge
    { rotate: 90, main: "#14C2D4", fold: "#6FE3EC" },  // Nord-Est — cyan
    { rotate: 180, main: "#1FBE58", fold: "#4ADE80" }, // Sud-Est — vert
    { rotate: 270, main: "#1279E0", fold: "#4CA6F0" }, // Sud-Ouest — bleu
];

const AirflowSvg = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        {airflowBlades.map(({ rotate, main, fold }) => (
            <g key={rotate} transform={`rotate(${rotate} 12 12)`}>
                <path d={AIRFLOW_BLADE_MAIN} fill={main} />
                <path d={AIRFLOW_BLADE_FOLD} fill={fold} />
            </g>
        ))}
        <circle cx="12" cy="12" r="1.3" fill="#3f3f3f" />
    </svg>
);

// ─── Étagère technos (Hero) : une seule source de vérité pour icône + nom,
// ce qui permet d'afficher un tooltip avec le nom au survol de chaque icône.
// DATA & CLOUD en premier, DEV après.
// Docker est désormais regroupé avec Supabase / Firebase / Git.
const techShelfItems = [
    // ── DATA & CLOUD (en premier) ──
    { label: "PySpark", cls: styles.textPyspark, render: () => <PySparkSvg className={styles.shelfSvgIcon} /> },
    { label: "Power BI", cls: styles.textPowerbi, render: () => <PowerBISvg className={styles.shelfSvgIcon} /> },
    { label: "DuckDB", cls: styles.textDuckdb, render: () => <DuckDbSvg className={styles.shelfSvgIcon} /> },
    { label: "Apache Airflow", cls: styles.textAirflow, render: () => <AirflowSvg className={styles.shelfSvgIcon} /> },
    { label: "Pandas", cls: styles.textPandas, render: () => <PandasSvg className={styles.shelfSvgIcon} /> },
    { label: "SQL", cls: styles.textSql, icon: "postgresql" },
    { label: "Python", cls: styles.textPython, icon: "python" },
    { label: "Supabase", cls: styles.textSupabase, render: () => <SupabaseSvg className={styles.shelfSvgIcon} /> },
    { label: "Firebase", cls: styles.textFirebase, icon: "firebase" },
    { label: "Git", cls: styles.textGit, icon: "git" },
    { label: "Docker", cls: styles.textDocker, icon: "docker" },
    // ── DÉVELOPPEMENT (en second) ──
    { label: "Flutter", cls: styles.textFlutter, icon: "flutter" },
    { label: "React", cls: styles.textReact, icon: "react" },
    { label: "Java", cls: styles.textJava, icon: "java" },
    { label: "Spring Boot", cls: styles.textSpring, icon: "spring" },
];

// ─── Composant Navbar ────────────────────────────────────────────────────────

function Navbar() {
    return (
        <header className={styles.navbar}>
            <div className={styles.navContainer}>
                <a href="#about" className={styles.navLogo} aria-label="TRAORE Ange Fresnel, haut de la page">
                    <Logo className={styles.logoMark} />
                    <span className={styles.logoText}>TRAORE Ange Fresnel</span>
                </a>
                <nav className={styles.navLinks}>
                    <a href="#about" className={styles.navLinkHidden}>À propos</a>
                    <a href="#experience" className={styles.navLinkHidden}>Expérience</a>
                    <a href="#dashboards" className={styles.navLinkHidden}>Dashboards</a>
                    <a href="#projects" className={styles.navLinkHidden}>ETL</a>
                    <a href="#cleaning" className={styles.navLinkHidden}>Nettoyage</a>
                    <a href="#skills" className={styles.navLinkHidden}>Compétences</a>
                    <a href="#certifications" className={styles.navLinkHidden}>Certifications</a>
                    <a href="https://github.com/fresnel2006" target="_blank" rel="noreferrer" className={styles.btnGithub}>
                        <Icon name="github" /> GitHub
                    </a>
                    <a {...mailLink()} className={styles.btnPrimarySm}>Me contacter</a>
                </nav>
            </div>
        </header>
    );
}

// ─── Composant Hero ──────────────────────────────────────────────────────────

function Hero({ ready, intro }) {
    const titleRef = useRef(null);

    // Les anneaux de lumière du titre suivent la souris
    useEffect(() => {
        let raf = 0;
        const onMove = (e) => {
            if (raf || e.pointerType === "touch") return;
            raf = requestAnimationFrame(() => {
                raf = 0;
                const el = titleRef.current, box = el?.getBoundingClientRect();
                if (!box || box.bottom < 0) return;
                el.style.setProperty("--x", `${Math.round(e.clientX - box.left - box.width / 2)}px`);
                el.style.setProperty("--y", `${Math.round(e.clientY - box.top - box.height / 2)}px`);
            });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); };
    }, []);

    return (
        <section id="about" className={`${styles.heroSection} ${ready ? styles.heroReady : ""}`}>
            <div className={styles.heroContainer}>
                <div>
                    <div className={styles.heroBadges}>
                        <div className={styles.badgeStatus}>
                            <span className={styles.statusDot}></span>
                            Disponible pour stages & projets
                        </div>
                        <a href="#dashboards" className={styles.badgeNew}>
                            <span>À voir</span> Dashboards Power BI →
                        </a>
                    </div>
                    <span className={styles.monoLabel}>{"// sql · pyspark · python - Abidjan"}</span>
                    <h1 ref={titleRef} className={styles.heroTitle}>
                        <span className={styles.heroLine}><SplitText text="Data Engineer" delay={0} step={0.018} /></span>
                        <span className={`${styles.heroLine} ${styles.heroAccent}`}><SplitText text="Data Analyst" delay={0.1} step={0.018} /></span>
                        <span className={styles.titleLight} aria-hidden="true" />
                    </h1>
                    <p className={styles.heroDescription}>
                        Passionné par la donnée, je suis en formation en informatique et je construis
                        des pipelines qui collectent, nettoient et transforment des données brutes
                        en informations exploitables, du requêtage SQL au traitement distribué
                        avec PySpark, jusqu'à la restitution via des tableaux de bord.
                    </p>
                    <div className={styles.heroActions}>
                        <a href={CV} download className={styles.btnPrimary}>
                            <svg className={styles.arrowIcon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 3v13m0 0 5.5-5.5M12 16l-5.5-5.5M4 21h16" />
                            </svg>
                            Télécharger mon CV
                        </a>
                        <a href="#dashboards" className={styles.btnSecondary}>Voir mes dashboards</a>
                        <a href="https://github.com/fresnel2006" target="_blank" rel="noreferrer" className={styles.btnSecondary}>
                            Voir GitHub
                            <svg className={styles.arrowIcon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                            </svg>
                        </a>
                    </div>
                </div>
                <div className={styles.heroImageWrapper}>
                    {/* Portrait accroché à un cordon : la photo passe en vert au survol */}
                    <Badge photo={portrait} intro={intro} />
                </div>
                <div className={styles.heroMore}>
                    <p>
                        Je m'appuie sur des bases de données et services cloud (Firebase, Supabase,
                        PostgreSQL) pour structurer et exposer la donnée de façon fiable, et je
                        développe aussi des interfaces web et mobiles quand il faut connecter
                        ces données à des produits complets.
                    </p>
                    <p>
                        Curieux, rigoureux et méthodique, je continue d'apprendre chaque jour
                        pour maîtriser tout l'écosystème data, de la collecte au traitement
                        jusqu'à l'analyse, et livrer des solutions qui aident vraiment
                        à la prise de décision.
                    </p>
                    {/* Étagère technos : chaque icône affiche son nom en tooltip au survol */}
                    <div className={styles.miniTechShelf}>
                        {techShelfItems.map(({ label, cls, render, icon }) => (
                            <div key={label} className={`${styles.shelfIcon} ${cls}`} data-tooltip={label}>
                                {render ? render() : <Icon name={icon} />}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

// ─── Composant Skills ────────────────────────────────────────────────────────

function Skills() {
    // ── Bloc DATA & CLOUD ──
    const dataSkills = [
        { label: "SQL", icon: "postgresql", colorCls: styles.textSql, level: "70%" },
    ];
    // Docker rejoint désormais ce groupe (badges simples, sans pourcentage)
    const dataTools = [
        { label: "Docker", icon: "docker", colorCls: styles.textDocker },
        { label: "Firebase", icon: "firebase", colorCls: styles.textFirebase },
        { label: "Git", icon: "git", colorCls: styles.textGit },
    ];

    // ── Bloc DÉVELOPPEMENT ──
    const devSkills = [
        { label: "Flutter", icon: "flutter", colorCls: styles.textFlutter, level: "80%" },
        { label: "React", icon: "react", colorCls: styles.textReact, level: "60%" },
        { label: "Spring Boot", icon: "spring", colorCls: styles.textSpring, level: "60%" },
    ];
    const devTools = [
    ];

    return (
        <section id="skills" className={styles.sectionTech}>
            <div className={`${styles.sectionHeader}`}>
                <span className={styles.sectionTag}>Expertise</span>
                <h2 className={styles.sectionTitle}>Compétences & Technologies</h2>
                <p className={styles.sectionSubtitle}>Niveau de maîtrise théorique et pratique basé sur mes projets.</p>
            </div>
            <div className={styles.skillsWrapper}>

                {/* ═══ BLOC DATA & CLOUD ═══ */}
                <div className={styles.skillsCategory}>
                    <h3>Data & Cloud</h3>
                    <div className={styles.badgeGrid}>
                        <div className={styles.techBadgePro}>
                            <div className={styles.badgeMain}>
                                <PySparkSvg className={styles.techSvgIcon} />
                                PySpark
                            </div>
                            <span className={`${styles.techLevel} ${styles.textPyspark}`}>70%</span>
                        </div>
                        <div className={styles.techBadgePro}>
                            <div className={styles.badgeMain}>
                                <PowerBISvg className={styles.techSvgIcon} />
                                Power BI
                            </div>
                            <span className={`${styles.techLevel} ${styles.textPowerbi}`}>40%</span>
                        </div>
                        <div className={styles.techBadgePro}>
                            <div className={styles.badgeMain}>
                                <DuckDbSvg className={styles.techSvgIcon} />
                                DuckDB
                            </div>
                            <span className={`${styles.techLevel} ${styles.textDuckdb}`}>70%</span>
                        </div>
                        <div className={styles.techBadgePro}>
                            <div className={styles.badgeMain}>
                                <PandasSvg className={styles.techSvgIcon} />
                                Pandas
                            </div>
                            <span className={`${styles.techLevel} ${styles.textPandas}`}>70%</span>
                        </div>
                        <div className={styles.techBadgePro}>
                            <div className={styles.badgeMain}>
                                <AirflowSvg className={styles.techSvgIcon} />
                                Airflow
                            </div>
                            <span className={`${styles.techLevel} ${styles.textAirflow}`}>40%</span>
                        </div>
                        {dataSkills.map(({ label, icon, colorCls, level }) => (
                            <div key={label} className={styles.techBadgePro}>
                                <div className={styles.badgeMain}>
                                    <Icon name={icon} className={colorCls} />
                                    {label}
                                </div>
                                <span className={`${styles.techLevel} ${colorCls}`}>{level}</span>
                            </div>
                        ))}
                    </div>
                    <div className={`${styles.badgeGridSimple} ${styles.mt12}`}>
                        <div className={styles.techBadgeSimple}>
                            <SupabaseSvg className={styles.techSvgIcon} />
                            Supabase
                        </div>
                        {dataTools.map(({ label, icon, colorCls }) => (
                            <div key={label} className={styles.techBadgeSimple}>
                                <Icon name={icon} className={colorCls} />
                                {label}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ═══ BLOC DÉVELOPPEMENT ═══ */}
                <div className={`${styles.skillsCategory} ${styles.mt12}`}>
                    <h3>Développement</h3>
                    <div className={styles.badgeGrid}>
                        {devSkills.map(({ label, icon, colorCls, level }) => (
                            <div key={label} className={styles.techBadgePro}>
                                <div className={styles.badgeMain}>
                                    <Icon name={icon} className={colorCls} />
                                    {label}
                                </div>
                                <span className={`${styles.techLevel} ${colorCls}`}>{level}</span>
                            </div>
                        ))}
                    </div>
                    <div className={`${styles.badgeGridSimple} ${styles.mt12}`}>
                        {devTools.map(({ label, icon, colorCls }) => (
                            <div key={label} className={styles.techBadgeSimple}>
                                <Icon name={icon} className={colorCls} />
                                {label}
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </section>
    );
}

// ─── Composant Projects ──────────────────────────────────────────────────────

const GH = "https://github.com/fresnel2006";

// dirty : [nombre, défaut, avant, après], tirés des fichiers et des scripts de chaque dépôt
const projects = [
    {
        title: "Marchés alimentaires de Côte d'Ivoire",
        short: "Marchés",
        category: "pyspark",
        badge: "111 marchés",
        intro: "Situer les marchés que le Programme alimentaire mondial suit dans le pays.",
        text: "Le fichier d'origine n'est pas prêt pour une carte : les coordonnées sont en texte et les noms ont des espaces et des majuscules en trop. Le script convertit latitudes et longitudes en nombres, écarte celles qui sortent des limites du globe et uniformise les noms.",
        tags: ["PySpark", "ETL", "Géodonnées"],
        links: [{ label: "GitHub", url: `${GH}/wfp-markets-civ` }],
        dirty: [
            ["111", "positions écrites en texte", "\"7.68\"", "7.68"],
            ["4", "zones avec une majuscule à chaque mot", "Vallee Du Bandama", "Vallee du bandama"],
            ["1", "marché précédé d'un espace", "\" Gbongaha\"", "Gbongaha"],
            ["0", "position hors du globe après contrôle", "", "rien à écarter"],
        ],
    },
    {
        title: "Hôtels & restaurants de Côte d'Ivoire",
        short: "Hôtels",
        category: "pyspark",
        badge: "7 222 lieux",
        intro: "Rendre exploitable un export cartographique des hôtels, restaurants, cafés et bars.",
        text: "La position de chaque lieu est enfouie dans un bloc de texte et quelques villes sont en cyrillique. Le script en sort la longitude et la latitude, traduit les villes, retire les accents et signale clairement les informations manquantes.",
        tags: ["PySpark", "Regex", "Géodonnées"],
        links: [{ label: "GitHub", url: `${GH}/data-hotels-et-restaurations-en-cote-d-ivoire` }],
        dirty: [
            ["7 222", "positions enfermées dans un bloc de texte", "\"coordinates\":[-3.9919196", "-3.9919196"],
            ["6 976", "lieux sans ville", "case vide", "non specifie"],
            ["2 887", "lignes avec des accents à uniformiser", "Hôtel", "hotel"],
            ["4", "villes écrites en cyrillique", "Абиджан", "abidjan"],
        ],
    },
    {
        title: "Crimes à Los Angeles depuis 2020",
        short: "Los Angeles",
        category: "pyspark",
        badge: "1 004 894 signalements",
        note: "Comptes faits sur la base publique de la ville.",
        intro: "Vérifier chaque signalement avant toute analyse.",
        text: "Un code faux ou un âge impossible suffit à fausser un résultat. Le script reconstruit les dates, contrôle les codes de secteur, de crime, de lieu et d'arme, écarte les âges hors de 0 à 110 ans et remplace les lettres codées par des mots lisibles.",
        tags: ["PySpark", "Python", "Data quality"],
        links: [{ label: "GitHub", url: `${GH}/crime-data-usa` }],
        dirty: [
            ["1 004 894", "dates au format américain", "11/07/2020 12:00:00 AM", "2020-11-07"],
            ["677 678", "signalements sans arme décrite", "case vide", "no description"],
            ["138", "âges impossibles, de -4 à 120 ans", "-4", "vide"],
            ["115", "codes de sexe inconnus", "H", "vide"],
        ],
    },
    {
        title: "Décès 2025 en France",
        short: "Décès 2025",
        category: "pyspark",
        badge: "Fichier texte brut",
        intro: "Transformer un fichier texte sans en-tête en vrai tableau.",
        text: "Sur chaque ligne, le lieu, la date et les identifiants sont collés les uns aux autres. Des expressions régulières repèrent chaque partie et la rangent dans sa colonne, puis la date devient une vraie date, prête à être filtrée ou comptée.",
        tags: ["PySpark", "Regex", "Parsing"],
        links: [{ label: "GitHub", url: `${GH}/data-deces-2025-france` }],
        dirty: [
            ["0", "nom de colonne dans le fichier", "aucun en-tête", "5 colonnes nommées"],
            ["4", "informations collées après le nom", "identifiant + lieu + date + numéro", "une colonne chacune"],
            ["8", "chiffres collés pour chaque date", "AAAAMMJJ", "AAAA-MM-JJ"],
            ["1", "étoile entre le nom et les prénoms", "NOM*PRENOMS", "nom prenoms"],
        ],
    },
    {
        title: "Pêche industrielle & Covid-19",
        short: "Pêche et Covid-19",
        category: "pyspark",
        badge: "743 lignes de pêche, 928 jours de Covid-19",
        intro: "Remettre en état deux séries de données ivoiriennes.",
        text: "Pour la pêche, de 1999 à 2012, les libellés abrégés sont écrits en toutes lettres et les valeurs converties en nombres. Pour le Covid-19, de mars 2020 à septembre 2022, un fichier de 67 colonnes retrouve de vrais nombres et de vraies dates.",
        tags: ["PySpark", "Python", "Typage"],
        links: [{ label: "Pêche", url: `${GH}/data-chiffres-sur-la-peche-indistruelle-de-cote-d-ivoire` }, { label: "Covid-19", url: `${GH}/data-covid` }],
        dirty: [
            ["743", "valeurs de pêche lues comme du texte", "\"4691.606\"", "4691.606"],
            ["5", "façons d'écrire le prix moyen", "Prix moy/kg", "prix moyen par kg"],
            ["62", "colonnes Covid-19 lues comme du texte", "\"38.714\"", "38.714"],
            ["24 784", "cases Covid-19 vides, sur 62 176", "", "laissées vides, rien n'est inventé"],
        ],
    },
    {
        title: "Sneakers : Nike & StockX",
        short: "Sneakers",
        category: "pandas",
        badge: "1 000 ventes StockX, 110 lignes Nike",
        intro: "Préparer des ventes de sneakers pour comparer prix de revente et prix d'origine.",
        text: "Sur StockX, les prix arrivent en texte avec le signe dollar et les dates au format américain : tout est converti. Côté Nike, les colonnes sans information utile sont retirées. Chaque script enregistre un CSV propre.",
        tags: ["Pandas", "Python", "CSV"],
        links: [{ label: "Nike", url: `${GH}/nettoyage-ventes-nike` }, { label: "StockX", url: `${GH}/nettoyage-donnees-stockx` }],
        dirty: [
            ["2 000", "prix StockX avec le signe dollar", "$1,097", "1097.0"],
            ["2 000", "dates au format américain", "9/1/17", "2017-09-01"],
            ["780", "marques précédées d'un espace", "\" Yeezy\"", "yeezy"],
            ["92", "prix catalogue Nike à zéro", "0", "colonne retirée"],
        ],
    },
    {
        title: "Dépenses finance & données RH",
        short: "Finance et RH",
        category: "pandas",
        badge: "1 360 dépenses, 1 200 lignes RH",
        intro: "Nettoyer deux fichiers volontairement sales, comme on en reçoit en entreprise.",
        text: "Côté finance, Pandas écarte les montants invalides, uniformise devises, services et statuts de paiement, lit des dates écrites dans plusieurs formats, puis retire doublons et lignes incomplètes. Côté RH, PySpark met au propre les noms des employés.",
        tags: ["Pandas", "PySpark", "NumPy"],
        links: [{ label: "GitHub", url: `${GH}/nettoyage-finance-rh` }],
        dirty: [
            ["4", "formats de date mélangés", "10 Mar 2026", "2026-03-10"],
            ["46", "façons d'écrire 8 services", "\"Direction \", DIRECTION", "direction"],
            ["69", "montants vides ou en lettres", "inconnu", "ligne retirée"],
            ["56", "dépenses en double", "deux lignes identiques", "une seule"],
            ["40", "noms d'employés entourés d'espaces", "\"  Rémy Marie   \"", "rémy marie"],
        ],
    },
    {
        title: "RH : employés, projets & affectations",
        short: "Employés",
        category: "sql",
        badge: "252 employés, 40 projets, 496 affectations",
        intro: "Interroger trois fichiers CSV en SQL, sans installer de base de données.",
        text: "DuckDB lit directement les fichiers. Les requêtes uniformisent noms, services et statuts, convertissent les budgets en nombres et comptent les employés sans ville, pour savoir ce qui manque avant d'analyser.",
        tags: ["DuckDB", "SQL", "Python"],
        links: [{ label: "GitHub", url: `${GH}/analyse-rh-projets-duckdb` }],
        dirty: [
            ["14", "façons d'écrire 8 services", "SUPPORT CLIENT", "support client"],
            ["20", "façons d'écrire 10 villes", "Daloa, daloa", "daloa"],
            ["6", "employés sans ville", "case vide", "comptés à part"],
            ["40", "budgets à convertir", "19000000", "19000000.0"],
        ],
    },
];

const projectTabs = [
    { label: "Tout", value: "all" },
    { label: "PySpark", value: "pyspark" },
    { label: "Pandas", value: "pandas" },
    { label: "SQL", value: "sql" },
];

const categoryLabels = { pyspark: "PySpark", pandas: "Pandas", sql: "SQL" };

// "743 lignes de pêche, 928 jours de Covid-19" : chaque nombre s'affiche en grand, avec ce qu'il compte dessous
const countsOf = (badge) => badge.split(", ").map((part) => part.match(/^(\d[\d\s]*)\s(.+)$/)?.slice(1) ?? [part]);

const Projects = memo(function Projects({ ready }) {
    const [filter, setFilter] = useState("all");
    const [active, setActive] = useState(projects[0].title);
    const [picked, setPicked] = useState(null);
    const anchor = useRef(null);
    const shown = filter === "all" ? projects : projects.filter((p) => p.category === filter);

    const choose = (value) => {
        setFilter(value);
        setActive((value === "all" ? projects : projects.filter((p) => p.category === value))[0].title);
    };
    // Sur téléphone le détail s'ouvre sous la ligne : elle reste sous le doigt quand l'autre se ferme
    const open = (title, button) => {
        anchor.current = { button, top: button.getBoundingClientRect().top };
        setActive(title);
    };
    useLayoutEffect(() => {
        if (!anchor.current) return;
        const { button, top } = anchor.current, shift = button.getBoundingClientRect().top - top;
        anchor.current = null;
        if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" });
    }, [active]);

    return (
        <section id="projects">
            <Etl projects={projects} picked={picked} ready={ready} onPick={(title) => { setPicked(title); setFilter("all"); setActive(title); }}>
                <div className={`${styles.sectionHeader} ${styles.etlHeader}`}>
                    <span className={styles.sectionTag}>Extraire, transformer, charger</span>
                    <h2 className={styles.sectionTitle}>Mes projets ETL</h2>
                    <p className={styles.sectionSubtitle}>De vraies valeurs de mes fichiers : elles arrivent sales, le script les corrige, elles ressortent rangées.</p>
                </div>
            </Etl>

            <div id="projets-detail" className={styles.sectionProjects}>
                <div className={`${styles.reportMenu} ${styles.reportMenuRow} ${styles.wipeMenu} ${styles.projMenu}`}>
                    {projectTabs.map(({ label, value }) => {
                        const count = value === "all" ? projects.length : projects.filter((p) => p.category === value).length;
                        return <button key={value} type="button" aria-pressed={filter === value} onClick={() => choose(value)}>{label} ({count})</button>;
                    })}
                </div>

                <ol className={styles.projList}>
                    {shown.map(({ title, category, badge, intro, text, tags, links, dirty, note }, i) => (
                        <li key={title}>
                            <button
                                type="button"
                                className={`${styles.projHead} ${title === active ? styles.projHeadOn : ""}`}
                                aria-expanded={title === active}
                                onClick={(e) => open(title, e.currentTarget)}
                                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setActive(title); }}
                                onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(title); }}
                            >
                                <span className={styles.projNum}>{String(i + 1).padStart(2, "0")}</span>
                                <span className={styles.projName}>{title.replace(/-(?=\d)/, "-\u2060")}</span>
                                <span className={styles.projKind}>{categoryLabels[category]}</span>
                            </button>
                            {title === active && (
                                <div className={styles.projDetail}>
                                    <dl className={styles.projCounts}>
                                        {countsOf(badge).map(([value, what]) => (
                                            <div key={value}>{what && <dt>{what}</dt>}<dd data-words={what ? undefined : ""}>{value}</dd></div>
                                        ))}
                                    </dl>
                                    <p className={styles.projIntro}>{intro}</p>
                                    <p className={styles.projText}>{text}</p>
                                    {dirty && (
                                        <>
                                            <p className={styles.projDirtyTitle}>Ce qui était sale</p>
                                            <dl className={styles.projDirty}>
                                                {dirty.map(([count, what, raw, clean], n) => (
                                                    <div key={what} style={{ "--n": n }}>
                                                        <dt><b>{count}</b><span>{what}</span></dt>
                                                        <dd>{raw && <del>{raw}</del>}<ins>{clean}</ins></dd>
                                                    </div>
                                                ))}
                                            </dl>
                                            {note && <p className={styles.projNote}>{note}</p>}
                                        </>
                                    )}
                                    <div className={styles.projFoot}>
                                        <div className={styles.dashActions}>
                                            {links.map(({ label, url }) => (
                                                <a key={url} href={url} target="_blank" rel="noreferrer" className={styles.dashCode}>
                                                    <Icon name="github" />
                                                    {links.length > 1 ? `Code ${label}` : "Voir le code"}
                                                </a>
                                            ))}
                                        </div>
                                        <p>{tags.map((t) => <span key={t}>{t}</span>)}</p>
                                    </div>
                                </div>
                            )}
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
});

// ─── Composant racine ────────────────────────────────────────────────────────

const marqueeWords = ["Data", "SQL", "PySpark", "Pandas", "DuckDB", "Airflow", "Python", "Power BI"];

// Ces parties ne changent jamais : gardées telles quelles, l'ouverture du site ne les recalcule pas
const navbar = <Navbar />;
const intro = (
    <>
        <Marquee words={marqueeWords} />
        <Journey />
    </>
);
const skills = (
    <>
        <Cleaning />
        <Services />
        <Skills />
    </>
);

export default function Portfolio() {
    // L'ouverture avec les curseurs se joue à chaque arrivée sur la page
    const [loading, setLoading] = useState(() => !prefersReducedMotion());
    const [ready, setReady] = useState(!loading);

    // Le titre s'anime quand les curseurs ont tracé son cadre
    const reveal = useCallback(() => setReady(true), []);

    const finishLoading = useCallback(() => setLoading(false), []);

    useEffect(() => {
        if (!prefersReducedMotion()) document.documentElement.style.scrollBehavior = "smooth";

        // Apparition des cartes et des titres de section au défilement
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add(styles.revealVisible);
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: "150% 0px 150% 0px" });
        document
            .querySelectorAll(`.${styles.reveal}, .${styles.sectionHeader}, .${styles.serviceRow}`)
            .forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return (
        <>
            <Cursor ready={!loading} />
            {navbar}
            <Hero ready={ready} intro={loading} />
            {/* Qui je suis, puis ce que j'ai fait : l'expérience, le résultat, et comment il est construit */}
            {intro}
            <Voyage ready={!loading} />
            <Projects ready={!loading} />
            {skills}
            <Certifications
                items={certifications} tabs={certTabs} logos={orgLogos} ready={!loading}
                subtitle={`${certifications.length} certifications obtenues en Data Engineering, Web, Mobile & Cloud`}
            />
            <Footer ready={!loading} />
            <ScrollRail visible={ready} />
            {!prefersReducedMotion() && <Swarm opening={loading} onReveal={reveal} onDone={finishLoading} />}
        </>
    );
}
