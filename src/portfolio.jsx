import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import styles from "./Portfolio.module.css";
import photo from './assets/ma photo.jpg';
import Badge from "./Badge.jsx";
import Cursor from "./Cursor.jsx";
import { Marquee, SplitText } from "./Effects.jsx";
import Swarm from "./Swarm.jsx";
import ScrollRail from "./ScrollRail.jsx";
import Journey from "./Journey.jsx";
import { prefersReducedMotion } from "./motion.js";
import { Services } from "./Sections.jsx";
import Cleaning from "./Cleaning.jsx";
import Dashboards from "./Dashboards.jsx";
// ─── Données ────────────────────────────────────────────────────────────────

const orgLogos = {
    Coursera: (
        <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="16" fill="#0056D2" />
            <path d="M16 8a8 8 0 100 16A8 8 0 0016 8zm0 2.5a5.5 5.5 0 110 11 5.5 5.5 0 010-11zm0 2a3.5 3.5 0 100 7 3.5 3.5 0 000-7z" fill="#fff" />
        </svg>
    ),
    IBM: (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#1F70C1" /><text x="4" y="22" fontFamily="Arial" fontWeight="900" fontSize="14" fill="white">IBM</text></svg>
    ),
    Google: (
        <svg width="18" height="18" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#fff" /><path d="M28 16.18c0-.63-.06-1.25-.16-1.84H16v3.48h6.72a5.74 5.74 0 01-2.49 3.77v3.13h4.03C26.6 22.63 28 19.65 28 16.18z" fill="#4285F4" /><path d="M16 28c3.38 0 6.22-1.12 8.29-3.04l-4.03-3.13c-1.12.75-2.55 1.19-4.26 1.19-3.27 0-6.04-2.21-7.03-5.18H4.84v3.23A12.98 12.98 0 0016 28z" fill="#34A853" /><path d="M8.97 17.84A7.8 7.8 0 018.56 16c0-.64.11-1.26.41-1.84V10.9H4.84A13 13 0 004 16c0 2.09.5 4.07 1.38 5.84l4.59-4z" fill="#FBBC05" /><path d="M16 10.02c1.84 0 3.5.63 4.8 1.87l3.6-3.6A12.96 12.96 0 0016 4 12.98 12.98 0 004.84 10.9l4.13 3.26C9.97 11.2 12.73 10.02 16 10.02z" fill="#EA4335" /></svg>
    ),
    Microsoft: (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="15" height="15" x="1" y="1" fill="#F25022" /><rect width="15" height="15" x="17" y="1" fill="#7FBA00" /><rect width="15" height="15" x="1" y="17" fill="#00A4EF" /><rect width="15" height="15" x="17" y="17" fill="#FFB900" /></svg>
    ),
    Meta: (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0866FF" /><path d="M7 20c0 2.2 1.1 3.5 2.9 3.5 1.4 0 2.2-.7 3.4-2.6l1.1-1.8.6 1c1.1 1.9 1.9 2.7 3.3 2.7 1.8 0 2.9-1.3 2.9-3.5 0-1.5-.7-2.7-2-3.6l-.7-.4.7-.5c1-.8 1.6-1.8 1.6-3 0-2.1-1.3-3.3-3.2-3.3-1.2 0-2 .5-3 2L16 12l-.6-1c-.9-1.5-1.8-2-3-2-1.9 0-3.2 1.2-3.2 3.3 0 1.2.6 2.2 1.6 3l.7.5-.7.4C9.5 17.2 7 18.3 7 20z" fill="white" /></svg>
    ),
    LearnQuest: (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#FF6B35" /><text x="5" y="21" fontFamily="Arial" fontWeight="700" fontSize="11" fill="white">LQ</text></svg>
    ),
    Edureka: (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#29A8E0" /><text x="4" y="21" fontFamily="Arial" fontWeight="700" fontSize="10" fill="white">edu</text></svg>
    ),
    EDUCBA: (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#1E3A5F" /><text x="3" y="20" fontFamily="Arial" fontWeight="700" fontSize="9" fill="#F5A623">EDU</text></svg>
    ),
    SkillUp: (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#6C3AC7" /><text x="3" y="21" fontFamily="Arial" fontWeight="700" fontSize="10" fill="white">SU</text></svg>
    ),
    Packt: (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#EB7035" /><text x="3" y="21" fontFamily="Arial" fontWeight="700" fontSize="9" fill="white">PKT</text></svg>
    ),
    "Johns Hopkins": (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#002D72" /><text x="5" y="21" fontFamily="Arial" fontWeight="700" fontSize="11" fill="#9E8A40">JH</text></svg>
    ),
    "Duke University": (
        <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#003087" /><text x="3" y="21" fontFamily="Arial" fontWeight="700" fontSize="10" fill="#C84B12">Duke</text></svg>
    ),
};

const defaultLogo = (
    <svg width="18" height="18" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#222" /><text x="5" y="21" fontFamily="Arial" fontWeight="700" fontSize="11" fill="#aaa">?</text></svg>
);

// ─── Certifications : DATA & CLOUD en premier, DEV après ────────────────────
const certifications = [
    // SQL (Data)
    { title: "Joints SQL", org: "Coursera", date: "Apr 2026", category: "sql", badge: "SQL", url: "https://www.coursera.org/account/accomplishments/records/L3F7102BB09G" },
    { title: "Bases de données et SQL pour la science des données", org: "IBM", date: "Apr 2026", category: "sql", badge: "SQL", url: "https://www.coursera.org/account/accomplishments/records/O67Q78EDCJ6L" },
    { title: "Comprendre la syntaxe SQL de base", org: "Coursera", date: "Apr 2026", category: "sql", badge: "SQL", url: "https://www.coursera.org/account/accomplishments/records/ISGDE4U9RNQQ" },
    { title: "Analyse de données avec SQL", org: "Coursera", date: "Apr 2026", category: "sql", badge: "SQL", url: "https://www.coursera.org/account/accomplishments/records/MKKZXZJ9WFNT" },
    { title: "Fondations SQL", org: "Microsoft", date: "Nov 2025", category: "sql", badge: "SQL", url: "https://www.coursera.org/account/accomplishments/records/O37T7NBNHQG9" },
    // PySpark (Data)
    { title: "Analyse de données avec PySpark", org: "Coursera", date: "Apr 2026", category: "pyspark", badge: "PySpark", url: "https://www.coursera.org/account/accomplishments/records/Q8CG52OJ6KRJ" },
    { title: "Introduction à PySpark", org: "Edureka", date: "Apr 2026", category: "pyspark", badge: "PySpark", url: "https://www.coursera.org/account/accomplishments/records/MQREA033HWI3" },
    { title: "Prédiction de l'admission avec PySpark ML", org: "Coursera", date: "Feb 2026", category: "pyspark", badge: "ML", url: "https://www.coursera.org/account/accomplishments/records/Q4M9M3HVR5YU" },
    { title: "PySpark & Python : Guide pratique", org: "EDUCBA", date: "Feb 2026", category: "pyspark", badge: "PySpark", url: "https://www.coursera.org/account/accomplishments/records/9KUQA9QYH7FS" },
    { title: "Fondations PySpark", org: "Coursera", date: "Feb 2026", category: "pyspark", badge: "Data", url: "https://www.coursera.org/account/accomplishments/records/1G8YM43NJCAO" },
    // Pandas / Analyse de données Python (Data)
    { title: "Analyse de données Python : Pandas & NumPy", org: "Coursera", date: "Jul 2026", category: "pyspark", badge: "Data Analysis", url: "https://coursera.org/verify/RUN6PIE8S6TH" },
    { title: "Fondations de l'analyse de données avec Pandas et Python", org: "Packt", date: "Jul 2026", category: "pyspark", badge: "Data Analysis", url: "https://coursera.org/verify/WRL6NOV5PTFF" },
    // Cloud & Data Infra
    { title: "Fondements de la base de données Oracle", org: "LearnQuest", date: "Apr 2026", category: "cloud", badge: "Database", url: "https://www.coursera.org/account/accomplishments/records/SIF9HZJYXQJK" },
    { title: "Microsoft Azure SQL", org: "Microsoft", date: "Apr 2026", category: "cloud", badge: "Cloud", url: "https://www.coursera.org/account/accomplishments/records/7GJA7ZOMXM0I" },
    { title: "Introduction au génie logiciel", org: "IBM", date: "Nov 2025", category: "cloud", badge: "Software", url: "https://www.coursera.org/account/accomplishments/records/NNGWRYNINLR3" },
    { title: "Créez votre premier programme Python", org: "Coursera", date: "Nov 2025", category: "cloud", badge: "Python", url: "https://www.coursera.org/account/accomplishments/records/L080KBTRNY2X" },
    { title: "Introduction au développement Android", org: "Meta", date: "Nov 2025", category: "cloud", badge: "Mobile", url: "https://www.coursera.org/account/accomplishments/records/7UB2GXHKMNEA" },
    // Flutter (Dev)
    { title: "Flutter et Dart : iOS, Android & Mobile", org: "IBM", date: "Nov 2025", category: "flutter", badge: "Mobile", url: "https://www.coursera.org/account/accomplishments/records/YSMCFTL77M6W" },
    { title: "Notifications et publication d'applications", org: "SkillUp", date: "Nov 2025", category: "flutter", badge: "Mobile", url: "https://www.coursera.org/account/accomplishments/records/7KOK2KN2BYX4" },
    { title: "Gestion avancée de l'UI et de l'état", org: "Packt", date: "Nov 2025", category: "flutter", badge: "Flutter", url: "https://www.coursera.org/account/accomplishments/records/QUF2Z3C3U23U" },
    // Web (Dev)
    { title: "Principes de conception UX", org: "Google", date: "Nov 2025", category: "web", badge: "UX/UI", url: "https://www.coursera.org/account/accomplishments/records/2KIF87JJK4S2" },
    { title: "Conception d'interfaces UI/UX", org: "IBM", date: "Nov 2025", category: "web", badge: "Design", url: "https://www.coursera.org/account/accomplishments/records/91FAMH0J96G7" },
    { title: "Introduction au développement web", org: "Microsoft", date: "Nov 2025", category: "web", badge: "Web", url: "https://www.coursera.org/account/accomplishments/records/EQ6K7AJ8RCYZ" },
    { title: "Introduction à FastAPI", org: "Duke University", date: "Nov 2025", category: "web", badge: "Backend", url: "https://www.coursera.org/account/accomplishments/records/6HZ5OE8E7OAV" },
    { title: "Introduction à CSS3", org: "Johns Hopkins", date: "Nov 2025", category: "web", badge: "Frontend", url: "https://www.coursera.org/account/accomplishments/records/3DK1ZKHBPO43" },
    // Java (Dev)
    { title: "Spring Framework pour Java", org: "SkillUp", date: "Nov 2025", category: "java", badge: "Backend", url: "https://www.coursera.org/account/accomplishments/records/C8ZAICLR4OP7" },
    { title: "Spring MVC, Spring Boot et REST", org: "LearnQuest", date: "Nov 2025", category: "java", badge: "Java", url: "https://www.coursera.org/account/accomplishments/records/57DQ2Y13GZEZ" },
];

// Catégories regroupées sous l'onglet "Développement Mobile/Web"
const devWebCategories = ["flutter", "web", "java"];

const certFilters = {
    all: () => true,
    sql: (c) => c.category === "sql",
    pyspark: (c) => c.category === "pyspark",
    cloud: (c) => c.category === "cloud",
    devweb: (c) => devWebCategories.includes(c.category),
};

const countCerts = (value) => certifications.filter(certFilters[value]).length;

const filterTabs = [
    { label: "Tout", value: "all" },
    { label: "SQL", value: "sql" },
    { label: "PySpark & Pandas", value: "pyspark" },
    { label: "Cloud", value: "cloud" },
    { label: "Développement Mobile/Web", value: "devweb" },
];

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

// La police devicon (CDN "plain/original") n'embarque pas la version colorée
// à 2 tons de Pandas dans sa fonte compilée — on charge donc le SVG source
// directement en <img> pour garantir l'affichage.
const PandasSvg = ({ className }) => (
    <img
        src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.18.0/icons/pandas/pandas-original.svg"
        alt="Pandas"
        className={className}
    />
);

// L'icône devicon-apacheairflow-plain est trop générique. Le vrai logo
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
    { label: "SQL", cls: styles.textSql, icon: "devicon-postgresql-plain" },
    { label: "Python", cls: styles.textPython, icon: "devicon-python-plain" },
    { label: "Supabase", cls: styles.textSupabase, render: () => <SupabaseSvg className={styles.shelfSvgIcon} /> },
    { label: "Firebase", cls: styles.textFirebase, icon: "devicon-firebase-plain" },
    { label: "Git", cls: styles.textGit, icon: "devicon-git-plain" },
    { label: "Docker", cls: styles.textDocker, icon: "devicon-docker-plain" },
    // ── DÉVELOPPEMENT (en second) ──
    { label: "Flutter", cls: styles.textFlutter, icon: "devicon-flutter-plain" },
    { label: "React", cls: styles.textReact, icon: "devicon-react-original" },
    { label: "Java", cls: styles.textJava, icon: "devicon-java-plain" },
    { label: "Spring Boot", cls: styles.textSpring, icon: "devicon-spring-plain" },
];

// ─── Composant Navbar ────────────────────────────────────────────────────────

function Navbar() {
    return (
        <header className={styles.navbar}>
            <div className={styles.navContainer}>
                <div className={styles.navLogo}>
                    <div className={styles.avatarPlaceholder}>TA</div>
                    <span className={styles.logoText}>Traore Ange Fresnel</span>
                </div>
                <nav className={styles.navLinks}>
                    <a href="#about" className={styles.navLinkHidden}>À propos</a>
                    <a href="#skills" className={styles.navLinkHidden}>Compétences</a>
                    <a href="#dashboards" className={styles.navLinkHidden}>Dashboards</a>
                    <a href="#cleaning" className={styles.navLinkHidden}>Nettoyage</a>
                    <a href="#projects" className={styles.navLinkHidden}>Projets</a>
                    <a href="#certifications" className={styles.navLinkHidden}>Certifications</a>
                    <a href="#experience" className={styles.navLinkHidden}>Expérience</a>
                    <a href="https://github.com/fresnel2006" target="_blank" rel="noreferrer" className={styles.btnGithub}>
                        <i className="devicon-github-original"></i> GitHub
                    </a>
                    <ContactLink className={styles.btnPrimarySm} />
                </nav>
            </div>
        </header>
    );
}

// Sur ordinateur, un nouveau message s'ouvre dans Gmail. Sur téléphone, c'est l'application de mail.
const EMAIL = "traoreangefresnel@gmail.com";
const SUBJECT = encodeURIComponent("Contact depuis votre portfolio data");

function ContactLink({ className }) {
    const gmail = window.matchMedia("(pointer: fine)").matches;
    return gmail ? (
        <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=${SUBJECT}`} target="_blank" rel="noreferrer" className={className}>Me contacter</a>
    ) : (
        <a href={`mailto:${EMAIL}?subject=${SUBJECT}`} className={className}>Me contacter</a>
    );
}

// ─── Composant Hero ──────────────────────────────────────────────────────────

function Hero({ ready, intro }) {
    return (
        <section id="about" className={`${styles.heroSection} ${ready ? styles.heroReady : ""}`}>
            <div className={styles.heroContainer}>
                <div className={styles.heroInfo}>
                    <div className={styles.heroBadges}>
                        <div className={styles.badgeStatus}>
                            <span className={styles.statusDot}></span>
                            Disponible pour stages & projets
                        </div>
                        <a href="#dashboards" className={styles.badgeNew}>
                            <span>À voir</span> Dashboards Power BI →
                        </a>
                    </div>
                    <span className={styles.monoLabel}>{"// sql · pyspark · python — Abidjan"}</span>
                    <h1 className={styles.heroTitle}>
                        <span className={styles.heroLine}><SplitText text="Data Engineer" delay={0} step={0.018} /></span>
                        <span className={`${styles.heroLine} ${styles.heroAccent}`}><SplitText text="Data Analyst" delay={0.1} step={0.018} /></span>
                    </h1>
                    <p className={styles.heroDescription}>
                        Passionné par la donnée, je suis en formation en informatique et je construis
                        des pipelines qui collectent, nettoient et transforment des données brutes
                        en informations exploitables, du requêtage SQL au traitement distribué
                        avec PySpark, jusqu'à la restitution via des tableaux de bord.<br /><br />
                        Je m'appuie sur des bases de données et services cloud (Firebase, Supabase,
                        PostgreSQL) pour structurer et exposer la donnée de façon fiable, et je
                        développe aussi des interfaces web et mobiles quand il faut connecter
                        ces données à des produits complets.<br /><br />
                        Curieux, rigoureux et méthodique, je continue d'apprendre chaque jour
                        pour maîtriser tout l'écosystème data, de la collecte au traitement
                        jusqu'à l'analyse, et livrer des solutions qui aident vraiment
                        à la prise de décision.
                    </p>
                    <div className={styles.heroActions}>
                        <a href="#dashboards" className={styles.btnSecondary}>Voir mes dashboards</a>
                        <a href="https://github.com/fresnel2006" target="_blank" rel="noreferrer" className={styles.btnPrimary}>
                            Voir GitHub
                            <svg className={styles.arrowIcon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                            </svg>
                        </a>
                    </div>
                    {/* Étagère technos : chaque icône affiche son nom en tooltip au survol */}
                    <div className={styles.miniTechShelf}>
                        {techShelfItems.map(({ label, cls, render, icon }) => (
                            <div key={label} className={`${styles.shelfIcon} ${cls}`} data-tooltip={label}>
                                {render ? render() : <i className={icon}></i>}
                            </div>
                        ))}
                    </div>
                </div>
                <div className={styles.heroImageWrapper}>
                    {/* Portrait pop art accroché à un cordon : la vraie photo apparaît au survol */}
                    <Badge photo={photo} intro={intro} />
                    <a href="/CV_Ange_Fresnel_TRAORE_Data.pdf" download className={`${styles.btnPrimary} ${styles.btnCv}`}>
                        <svg className={styles.arrowIcon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 3v13m0 0 5.5-5.5M12 16l-5.5-5.5M4 21h16" />
                        </svg>
                        Télécharger mon CV
                    </a>
                </div>
            </div>
        </section>
    );
}

// ─── Composant Skills ────────────────────────────────────────────────────────

function Skills() {
    // ── Bloc DATA & CLOUD ──
    const dataSkills = [
        { label: "SQL", iconCls: "devicon-postgresql-plain", colorCls: styles.textSql, level: "70%" },
    ];
    // Docker rejoint désormais ce groupe (badges simples, sans pourcentage)
    const dataTools = [
        { label: "Docker", iconCls: "devicon-docker-plain", colorCls: styles.textDocker },
        { label: "Firebase", iconCls: "devicon-firebase-plain", colorCls: styles.textFirebase },
        { label: "Git", iconCls: "devicon-git-plain", colorCls: styles.textGit },
    ];

    // ── Bloc DÉVELOPPEMENT ──
    const devSkills = [
        { label: "Flutter", iconCls: "devicon-flutter-plain", colorCls: styles.textFlutter, level: "80%" },
        { label: "React", iconCls: "devicon-react-original", colorCls: styles.textReact, level: "60%" },
        { label: "Spring Boot", iconCls: "devicon-spring-plain", colorCls: styles.textSpring, level: "60%" },
    ];
    const devTools = [
        { label: "JEE", iconCls: "devicon-java-plain", colorCls: styles.textJava },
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
                        {dataSkills.map(({ label, iconCls, colorCls, level }) => (
                            <div key={label} className={styles.techBadgePro}>
                                <div className={styles.badgeMain}>
                                    <i className={`${iconCls} ${colorCls}`}></i>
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
                        {dataTools.map(({ label, iconCls, colorCls }) => (
                            <div key={label} className={styles.techBadgeSimple}>
                                <i className={`${iconCls} ${colorCls}`}></i>
                                {label}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ═══ BLOC DÉVELOPPEMENT ═══ */}
                <div className={`${styles.skillsCategory} ${styles.mt12}`}>
                    <h3>Développement</h3>
                    <div className={styles.badgeGrid}>
                        {devSkills.map(({ label, iconCls, colorCls, level }) => (
                            <div key={label} className={styles.techBadgePro}>
                                <div className={styles.badgeMain}>
                                    <i className={`${iconCls} ${colorCls}`}></i>
                                    {label}
                                </div>
                                <span className={`${styles.techLevel} ${colorCls}`}>{level}</span>
                            </div>
                        ))}
                    </div>
                    <div className={`${styles.badgeGridSimple} ${styles.mt12}`}>
                        {devTools.map(({ label, iconCls, colorCls }) => (
                            <div key={label} className={styles.techBadgeSimple}>
                                <i className={`${iconCls} ${colorCls}`}></i>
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

// samples : [colonne, avant, après], tirés des fichiers et des scripts de chaque dépôt
const projects = [
    {
        title: "Marchés alimentaires de Côte d'Ivoire",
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
    {
        title: "Applications web & mobiles",
        category: "dev",
        badge: "Mon autre portfolio",
        intro: "Construire aussi les applications autour de la donnée.",
        text: "Plateformes web en React, applications mobiles en Flutter et API en FastAPI : mes projets de développeur ont leur propre portfolio.",
        tags: ["React", "Flutter", "FastAPI", "Firebase"],
        links: [{ label: "Voir le portfolio dev", url: "https://portfolio-dev-flame-eta.vercel.app", live: true }],
    },
];

const projectTabs = [
    { label: "Tout", value: "all" },
    { label: "PySpark", value: "pyspark" },
    { label: "Pandas", value: "pandas" },
    { label: "SQL", value: "sql" },
    { label: "Dev", value: "dev" },
];

const categoryLabels = { pyspark: "PySpark", pandas: "Pandas", sql: "SQL", dev: "Dev" };

function Projects() {
    const [filter, setFilter] = useState("all");
    const [active, setActive] = useState(projects[0].title);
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
        <section id="projects" className={styles.sectionProjects}>
            <div className={styles.sectionHeader}>
                <span className={styles.sectionTag}>Archives</span>
                <h2 className={styles.sectionTitle}>Autres projets</h2>
                <p className={styles.sectionSubtitle}>Nettoyage, typage et requêtes SQL, tous disponibles sur GitHub.</p>
            </div>

            <div className={styles.certFilters}>
                {projectTabs.map(({ label, value }) => {
                    const count = value === "all" ? projects.length : projects.filter((p) => p.category === value).length;
                    return (
                        <button
                            key={value}
                            className={`${styles.certFilterBtn} ${filter === value ? styles.certFilterBtnActive : ""}`}
                            onClick={() => choose(value)}
                        >
                            {label} ({count})
                        </button>
                    );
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
                            <span className={styles.projName}>{title}</span>
                            <span className={styles.projKind}>{categoryLabels[category]}</span>
                        </button>
                        {title === active && (
                            <div className={styles.projDetail}>
                                <p className={styles.projBadge}>{badge}</p>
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
                                <div className={styles.projectTags}>{tags.map((t) => <span key={t}>{t}</span>)}</div>
                                <div className={styles.dashActions}>
                                    {links.map(({ label, url, live }) => (
                                        <a key={url} href={url} target="_blank" rel="noreferrer" className={styles.dashCode}>
                                            <i className={live ? "fa-solid fa-arrow-up-right-from-square" : "devicon-github-original"}></i>
                                            {live ? label : links.length > 1 ? `Code ${label}` : "Voir le code sur GitHub"}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </li>
                ))}
            </ol>
        </section>
    );
}

// ─── Composant Certifications ────────────────────────────────────────────────

function Certifications() {
    const [activeFilter, setActiveFilter] = useState("all");

    const filtered = certifications.filter(certFilters[activeFilter]);

    return (
        <section id="certifications" className={styles.sectionCertifications}>
            <div className={styles.sectionHeader}>
                <span className={styles.sectionTag}>Validations</span>
                <h2 className={styles.sectionTitle}>Certifications Professionnelles</h2>
                <p className={styles.sectionSubtitle}>{certifications.length} certifications obtenues en Data Engineering, Web, Mobile & Cloud</p>
            </div>

            <div className={styles.certFilters}>
                {filterTabs.map(({ label, value }) => (
                    <button
                        key={value}
                        className={`${styles.certFilterBtn} ${activeFilter === value ? styles.certFilterBtnActive : ""}`}
                        onClick={() => setActiveFilter(value)}
                    >
                        {label} ({countCerts(value)})
                    </button>
                ))}
            </div>

            <div className={styles.certsGrid}>
                {filtered.map((cert, idx) => (
                    <a
                        key={idx}
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.certItem}
                        data-cursor="Voir le certificat"
                        style={{ animationDelay: `${idx * 0.05}s` }}
                    >
                        <div className={styles.certItemHeader}>
                            <div className={styles.certOrg}>
                                <span className={styles.certOrgLogo}>{orgLogos[cert.org] || defaultLogo}</span>
                                {cert.org}
                            </div>
                            <div className={styles.certDate}>{cert.date}</div>
                        </div>
                        <h3 className={styles.certTitle}>{cert.title}</h3>
                        <div className={styles.certItemFooter}>
                            <div className={styles.certBadgeItem}>{cert.badge}</div>
                            <span className={styles.certVerifyLink}>
                                Vérifier{" "}
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="M7 17L17 7M7 7h10v10" />
                                </svg>
                            </span>
                        </div>
                    </a>
                ))}
            </div>
        </section>
    );
}

// ─── Composant Footer ────────────────────────────────────────────────────────

function Footer() {
    return (
        <footer id="contact" className={styles.mainFooter}>
            <div className={styles.footerContent}>
                <h2>Construisons quelque chose d'exceptionnel.</h2>
                <p>Ouvert aux collaborations techniques, opportunités de stage et projets stimulants.</p>
                <ContactLink className={styles.emailLink} />
                <a href={`mailto:${EMAIL}`} className={styles.emailPlain}>{EMAIL}</a>
            </div>
            <div className={styles.footerBottom}>
                <p>© 2026 Traore Ange Fresnel. Tous droits réservés.</p>
                <div className={styles.footerSocials}>
                    <a href="https://github.com/fresnel2006" target="_blank" rel="noreferrer">GitHub</a>
                    <a href="https://linkedin.com/in/traore-ange-fresnel-a8324535b" target="_blank" rel="noreferrer">LinkedIn</a>
                </div>
            </div>
            <div className={styles.footerGiant} aria-hidden="true">Fresnel</div>
        </footer>
    );
}

// ─── Composant racine ────────────────────────────────────────────────────────

const marqueeWords = ["Data", "SQL", "PySpark", "Pandas", "DuckDB", "Airflow", "Python", "Power BI"];

export default function Portfolio() {
    // L'ouverture avec les curseurs se joue à chaque arrivée sur la page
    const [loading, setLoading] = useState(() => !prefersReducedMotion());
    const [ready, setReady] = useState(!loading);

    // Le titre s'anime quand les curseurs ont tracé son cadre
    const reveal = useCallback(() => setReady(true), []);

    const finishLoading = useCallback(() => setLoading(false), []);

    // Les polices et icônes sont chargées dans index.html (versions figées + SRI)
    useEffect(() => {
        // Styles globaux body/html
        document.body.style.fontFamily = "'Poppins', sans-serif";
        document.body.style.backgroundColor = "#0b0b0b";
        document.body.style.color = "#a3a3a3";
        document.body.style.lineHeight = "1.6";
        document.documentElement.style.scrollBehavior = "smooth";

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
            <Navbar />
            <Hero ready={ready} intro={loading} />
            <Marquee words={marqueeWords} />
            {/* Le résultat d'abord, puis comment il est construit */}
            <Dashboards />
            <Cleaning />
            <Services />
            <Skills />
            <Projects />
            <Certifications />
            <Journey />
            <Footer />
            <ScrollRail visible={ready} />
            {!prefersReducedMotion() && <Swarm opening={loading} onReveal={reveal} onDone={finishLoading} />}
        </>
    );
}
