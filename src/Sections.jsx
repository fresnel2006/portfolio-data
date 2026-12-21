import styles from "./Portfolio.module.css";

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
