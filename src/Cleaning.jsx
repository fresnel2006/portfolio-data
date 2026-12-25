import { useEffect, useRef, useState } from "react";
import styles from "./Portfolio.module.css";
import Icon from "./Icon.jsx";

const GH = "https://github.com/fresnel2006";
const REST = 56; // position de la ligne au repos, en %

// Vraies lignes des fichiers, avant et après les règles de chaque script.
// Colonne : [nom, règle appliquée, largeur en %, cachée sur téléphone]
// Cellule : [brut, propre]. "" = valeur vide.
const datasets = [
    {
        id: "clients",
        name: "Clients",
        repo: `${GH}/clients_dirty_data`,
        caption: "Âges négatifs ou impossibles, villes mal écrites, téléphones et salaires sans format fixe. Pandas remet tout au même format.",
        columns: [["nom", "espaces, casse", 19], ["age", "valeur possible", 13, true], ["ville", "orthographe", 18, true], ["telephone", "10 chiffres", 29], ["salaire", "nombre", 21]],
        rows: [
            [["  Fofana  ", "fofana"], ["null", ""], [" Bouake", "bouaké"], ["+225 41 33 41 40 29", "4133414029"], ["686371", "686371.0"]],
            [["diabaté", "diabaté"], ["-41", "41"], [" Bouake", "bouaké"], ["+225 85 15 60 12 48", "8515601248"], ["324118", "324118.0"]],
            [["  Fofana  ", "fofana"], ["-29", "29"], ["daloa ", "daloa"], ["+225 41 60 60 73 20", "4160607320"], ["501 154 FCFA", "501154.0"]],
            [["kouassi", "kouassi"], ["150", ""], [" Bouake", "bouaké"], ["+225 51 76 29 67 94", "5176296794"], ["419040.0", "419040.0"]],
            [["kone", "kone"], ["48", "48"], ["Abidjann", "abidjan"], ["017927663", ""], ["623 814 FCFA", "623814.0"]],
            [["Coulibaly", "coulibaly"], ["39", "39"], ["Abidjan", "abidjan"], ["36-10-65-30", ""], ["174883,00", "174883.0"]],
        ],
    },
    {
        id: "stockx",
        name: "Sneakers",
        repo: `${GH}/nettoyage-donnees-stockx`,
        caption: "Les prix deviennent de vrais nombres et les dates de vraies dates. C'est ce fichier qui alimente le dashboard sneakers.",
        columns: [["Order Date", "date", 20], ["Brand", "espaces, casse", 16], ["Sneaker Name", "casse", 34, true], ["Sale Price", "nombre", 15], ["Retail Price", "nombre", 15, true]],
        rows: [
            [["9/1/17", "2017-09-01"], [" Yeezy", "yeezy"], ["Adidas-Yeezy-Boost-350-V2-Zebra", "adidas-yeezy-boost-350-v2-zebra"], ["$570", "570.0"], ["$220", "220.0"]],
            [["9/7/17", "2017-09-07"], [" Yeezy", "yeezy"], ["Adidas-Yeezy-Boost-350-Low-Moonrock", "adidas-yeezy-boost-350-low-moonrock"], ["$1,230", "1230.0"], ["$200", "200.0"]],
            [["9/7/17", "2017-09-07"], ["Off-White", "off-white"], ["Nike-Air-Max-90-Off-White", "nike-air-max-90-off-white"], ["$1,600", "1600.0"], ["$160", "160.0"]],
            [["9/8/17", "2017-09-08"], ["Off-White", "off-white"], ["Air-Jordan-1-Retro-High-Off-White-Chicago", "air-jordan-1-retro-high-off-white-chicago"], ["$2,450", "2450.0"], ["$190", "190.0"]],
            [["9/11/17", "2017-09-11"], [" Yeezy", "yeezy"], ["Adidas-Yeezy-Boost-350-Low-Oxford-Tan", "adidas-yeezy-boost-350-low-oxford-tan"], ["$1,101", "1101.0"], ["$200", "200.0"]],
            [["9/14/17", "2017-09-14"], [" Yeezy", "yeezy"], ["Adidas-Yeezy-Boost-350-Low-Turtledove", "adidas-yeezy-boost-350-low-turtledove"], ["$2,300", "2300.0"], ["$200", "200.0"]],
        ],
    },
    {
        id: "hotels",
        name: "Hôtels",
        repo: `${GH}/data-hotels-et-restaurations-en-cote-d-ivoire`,
        caption: "Des villes écrites en cyrillique, des accents à harmoniser et des cases vides. Le nettoyage est fait avec PySpark.",
        columns: [["Établissement", "casse, accents", 32], ["Catégorie", "casse, accents", 17, true], ["Ville", "traduction", 25], ["Rue", "valeur manquante", 26]],
        rows: [
            [["La Taverne Romaine", "la taverne romaine"], ["Restaurant", "restaurant"], ["Абиджан, Кот-д'Ивуар", "abidjan, cote d'ivoire"], ["", "non specifie"]],
            [["La Casa", "la casa"], ["Restaurant", "restaurant"], ["абиджан", "abidjan"], ["", "non specifie"]],
            [["La Terrasse du Dokui", "la terrasse du dokui"], ["Café", "cafe"], ["", "non specifie"], ["", "non specifie"]],
            [["Maquis Digital", "maquis digital"], ["Bar", "bar"], ["Oumé", "oume"], ["Rue Hôtel Zenith", "rue hotel zenith"]],
            [["Nuit de Saïgon", "nuit de saigon"], ["Restaurant", "restaurant"], ["Cocody", "cocody"], ["Rue des Jardins", "rue des jardins"]],
            [["Richard's restaurant", "richard's restaurant"], ["Restaurant", "restaurant"], ["абиджан", "abidjan"], ["", "non specifie"]],
        ],
    },
    {
        id: "consoles",
        name: "Consoles",
        repo: `${GH}/nettoyage-consoles-jeux-video`,
        caption: "Prix et ventes convertis en nombres, périodes rendues lisibles, puis un fichier par marque pour les dashboards consoles.",
        columns: [["Primary consoles", "casse", 32], ["Time period", "période lisible", 22, true], ["Original Price", "nombre", 20], ["Total Systems Sold", "entier", 26]],
        rows: [
            [["Sony PlayStation 2", "sony playstation 2"], ["1998-2007", "1998-2007"], [" $299.99 ", "299.99"], [" 155,000,000 ", "155000000"]],
            [["Nintendo DS", "nintendo ds"], ["2004-2016", "2004-2016"], [" $149.99 ", "149.99"], [" 154,002,000 ", "154002000"]],
            [["Sony PlayStation 4", "sony playstation 4"], ["2011-Present", "2011-2026"], [" $399.99 ", "399.99"], [" 116,850,000 ", "116850000"]],
            [["Nintendo Switch", "nintendo switch"], ["2011-Present", "2011-2026"], [" $299.99 ", "299.99"], [" 103,540,000 ", "103540000"]],
            [["Microsoft Xbox 360", "microsoft xbox 360"], ["2004-2014", "2004-2014"], [" $399.99 ", "399.99"], [" 84,000,000 ", "84000000"]],
            [["Microsoft Xbox Series X", "microsoft xbox series x"], ["2020?present", "2020-2026"], [" $499.99 ", "499.99"], [" 12,390,000 ", "12390000"]],
        ],
    },
];

// Repère les caractères du brut qui disparaissent ou changent (plus longue sous-suite commune)
function markDirty(raw, clean) {
    const n = raw.length, m = clean.length;
    const t = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
        for (let j = m - 1; j >= 0; j--) {
            t[i][j] = raw[i] === clean[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
        }
    }
    const parts = [];
    for (let i = 0, j = 0; i < n; i++) {
        while (j < m && raw[i] !== clean[j] && t[i][j + 1] === t[i][j]) j++;
        const dirty = !(j < m && raw[i] === clean[j]);
        if (!dirty) j++;
        const last = parts.at(-1);
        if (last?.dirty === dirty) last.text += raw[i];
        else parts.push({ text: raw[i], dirty });
    }
    return parts;
}

function Value({ raw, clean, isClean }) {
    const value = isClean ? clean : raw;
    if (value === "") return <span className={styles.wipeEmpty}>vide</span>;
    if (isClean) return <span className={raw !== clean ? styles.wipeFixed : undefined}>{clean}</span>;
    // Les espaces en trop se voient : un point par espace
    return markDirty(raw, clean).map(({ text, dirty }, i) => (
        dirty ? <span key={i} className={styles.wipeDirty}>{text.replaceAll(" ", "·")}</span> : text
    ));
}

function Sheet({ data, isClean }) {
    const hide = (column) => (column[3] ? styles.wipeHide : undefined);
    return (
        <table className={`${styles.wipeSheet} ${isClean ? styles.wipeClean : ""}`}>
            <caption>{data.name}, données {isClean ? "propres" : "brutes"}</caption>
            <thead>
                <tr>
                    {data.columns.map((c) => (
                        <th key={c[0]} scope="col" className={hide(c)} style={{ "--col": `${c[2]}%` }}>
                            {c[0]}
                            <small>{isClean ? c[1] : "texte brut"}</small>
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {data.rows.map((row, r) => (
                    <tr key={r}>
                        {row.map(([raw, clean], c) => (
                            <td key={c} className={hide(data.columns[c])}><Value raw={raw} clean={clean} isClean={isClean} /></td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default function Cleaning() {
    const stageRef = useRef(null);
    const [active, setActive] = useState(0);
    const [x, setX] = useState(0);
    const [held, setHeld] = useState(false);
    const data = datasets[active];

    // Quand le tableau arrive à l'écran, la ligne passe une première fois toute seule
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setX(REST);
            observer.disconnect();
        }, { threshold: 0.5 });
        observer.observe(stageRef.current);
        return () => observer.disconnect();
    }, []);

    return (
        <section id="cleaning" className={styles.sectionWipe}>
            <div className={`${styles.sectionHeader} ${styles.sectionHeaderLeft} ${styles.wipeHeader}`}>
                <div>
                    <span className={styles.sectionTag}>Nettoyage</span>
                    <h2 className={styles.sectionTitle}>Du brut au propre</h2>
                </div>
                <p>
                    Les mêmes lignes, avant et après mes scripts. Glissez la ligne verte pour nettoyer le fichier.
                </p>
            </div>

            <div className={`${styles.reportMenu} ${styles.reportMenuRow} ${styles.wipeMenu}`}>
                {datasets.map((d, i) => (
                    <button key={d.id} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{d.name}</button>
                ))}
            </div>

            <div
                ref={stageRef}
                className={`${styles.wipeStage} ${held ? "" : styles.wipeGlide}`}
                style={{ "--wipe": `${x}%` }}
            >
                <Sheet data={data} />
                <Sheet data={data} isClean />
                <span className={styles.wipeLine} aria-hidden="true">
                    <b>propre</b><i></i><b>brut</b>
                </span>
                <input
                    type="range"
                    data-cursor="Glisser"
                    data-frame="off"
                    min="0"
                    max="100"
                    step="0.1"
                    value={x}
                    aria-label="Part du fichier nettoyée"
                    aria-valuetext={`${Math.round(x)} % nettoyé`}
                    onPointerDown={() => setHeld(true)}
                    onPointerUp={() => setHeld(false)}
                    onPointerCancel={() => setHeld(false)}
                    onChange={(e) => setX(Number(e.target.value))}
                />
            </div>

            <div className={styles.wipeFooter}>
                <p key={data.id}>{data.caption}</p>
                <div className={styles.dashActions}>
                    <a href={data.repo} target="_blank" rel="noreferrer" className={styles.dashCode}>
                        <Icon name="github" /> Voir le code sur GitHub
                    </a>
                </div>
            </div>
        </section>
    );
}
