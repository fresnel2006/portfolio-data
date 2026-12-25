// Captures des rapports Power BI, sans retouche. Chaque .webp a exactement les mêmes pixels que le .png d'origine, en plus léger
import covid from "./assets/dashboards/covid.webp";
import hotels from "./assets/dashboards/hotels.webp";
import peche from "./assets/dashboards/peche.webp";
import cacao from "./assets/dashboards/cacao.webp";
import marches from "./assets/dashboards/marches-alimentaires.webp";
import sneakers from "./assets/dashboards/sneakers.webp";
import xbox from "./assets/dashboards/xbox.webp";
import playstation from "./assets/dashboards/playstation.webp";
import nintendo from "./assets/dashboards/nintendo.webp";

// Les images détourées de ces mêmes rapports, posées par-dessus la capture
import covidObjet from "./assets/dashboards/objets/covid.webp";
import hotelsObjet from "./assets/dashboards/objets/hotels.webp";
import pecheObjet from "./assets/dashboards/objets/peche.webp";
import cacaoObjet from "./assets/dashboards/objets/cacao.webp";
import marchesObjet from "./assets/dashboards/objets/marches-alimentaires.webp";
import sneakersObjet from "./assets/dashboards/objets/sneakers.webp";
import xboxObjet from "./assets/dashboards/objets/xbox.webp";
import playstationObjet from "./assets/dashboards/objets/playstation.webp";
import nintendoObjet from "./assets/dashboards/objets/nintendo.webp";

const GH = "https://github.com/fresnel2006";
const CONSOLES_REPO = `${GH}/nettoyage-consoles-jeux-video`;

// Outils de nettoyage utilisés dans les dépôts GitHub
const PYSPARK = ["PySpark", "spark"];
const DUCKDB = ["DuckDB", "duckdb"];
const PANDAS = ["Pandas", "pandas"];

// Du fichier brut au rapport. dax : nombre de mesures (0 = agrégations directes, l'étape n'existe pas)
const pipeline = (source, size, [tool, icon], cleaning, dax, powerQuery = true) => [
    { name: source, detail: size, icon: "csv" },
    { name: tool, detail: cleaning, icon },
    ...(powerQuery ? [{ name: "Power Query", detail: "Types corrigés", icon: "filter" }] : []),
    ...(dax ? [{ name: "DAX", detail: `${dax} mesures`, icon: "calculator" }] : []),
    { name: "Power BI", detail: "Dashboard", icon: "chart" },
];

// Positions en % de la page Power BI :
//   cut    zone réservée à l'image (bord droit, bord haut)
//   patch  ou bien : rectangle à recouvrir (x, y, largeur, hauteur) quand l'image est au milieu de la page
//   size   taille de la capture en pixels, si elle diffère des autres
//   tabs   boutons de navigation du rapport (x de chacun, puis y, largeur, hauteur)
//   object image détourée : place d'origine (x, y, w), décollage (pop), mouvement au défilement (drift)

export const ivoire = {
    name: "Côte d'Ivoire en données",
    ground: "#1e1e1e",
    cut: [46.4, 22],
    // Le cacao ouvre le rapport : son bouton reste le dernier sur la capture
    tabs: { x: [85.63, 46.88, 59.79, 72.71], y: 5.56, w: 12.08, h: 5.74 },
    pages: [
        {
            id: "cacao",
            tab: "Cacao",
            title: "Les exportations de cacao ivoirien",
            src: cacao,
            repo: `${GH}/analyse-cacao-cote-divoire`,
            credit: ["Roger Culos, Muséum de Toulouse", ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"]],
            light: "217 160 102",
            pipeline: pipeline("Trase", "CSV, 151 261 lignes", DUCKDB, "Nettoyage en SQL", 5),
            object: { src: cacaoObjet, x: 3.13, y: 37.07, w: 41.67, pop: ["-3%", "2%", 1.12, "0deg"], drift: ["0%", "0%", "12deg"] },
            headline: "Un quart du cacao exporté part aux Pays-Bas.",
            note: "Volumes et pays de destination de 2016 à 2024.",
            kpis: [["Tonnes exportées", "15,97M"], ["Pays de destination", "77"], ["Groupes de négoce", "198"]],
        },
        {
            id: "covid",
            tab: "COVID-19",
            title: "La COVID-19 en Côte d'Ivoire",
            src: covid,
            repo: `${GH}/data-covid`,
            credit: ["CDC", ["domaine public"]],
            light: "232 96 90",
            pipeline: pipeline("Our World in Data", "CSV, 928 lignes", PYSPARK, "Dates et nombres", 4),
            object: { src: covidObjet, x: 5.17, y: 27.96, w: 37.4, pop: ["-5%", "1%", 1.14, "-8deg"], drift: ["0%", "0%", "44deg"] },
            headline: "11 135 nouveaux cas en mars 2021, le mois le plus touché.",
            note: "Cas, décès et vaccination de mars 2020 à septembre 2022.",
            kpis: [["Cas confirmés", "87,13K"], ["Décès", "823"], ["Personnes vaccinées", "10,72M"]],
        },
        {
            id: "hotels",
            tab: "Hôtels",
            title: "Hôtels et restauration en Côte d'Ivoire",
            src: hotels,
            repo: `${GH}/data-hotels-et-restaurations-en-cote-d-ivoire`,
            credit: ["Willstephe Vaho", ["CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/"]],
            light: "90 169 232",
            pipeline: pipeline("OpenStreetMap", "CSV, 7 222 lignes", PYSPARK, "Villes et positions", 3),
            object: { src: hotelsObjet, x: 3.13, y: 40.37, w: 41.67, pop: ["-3%", "2%", 1.12, "0deg"], drift: ["-7%", "0%", "0deg"] },
            headline: "Abidjan réunit 65 % des 7 222 établissements recensés.",
            note: "Hôtels, restaurants et cafés par catégorie et par ville.",
            kpis: [["Établissements", "7,22K"], ["Restaurants", "3,94K"], ["Hôtels", "916"]],
        },
        {
            id: "peche",
            tab: "Pêche",
            title: "La pêche industrielle ivoirienne",
            src: peche,
            repo: `${GH}/data-chiffres-sur-la-peche-indistruelle-de-cote-d-ivoire`,
            credit: ["NOAA", ["domaine public"]],
            light: "60 196 167",
            pipeline: pipeline("Pêche ivoirienne", "CSV, 743 lignes", PYSPARK, "Libellés réécrits", 4),
            object: { src: pecheObjet, x: 2.95, y: 49.66, w: 42, pop: ["-6%", "0%", 1.14, "-4deg"], drift: ["-18%", "0%", "-5deg"] },
            headline: "Les captures ont été divisées par deux entre 2003 et 2012.",
            note: "Captures, valeur et espèces de 2003 à 2012. Les marées de 2009 et 2012 manquent dans la source.",
            kpis: [["Captures (tonnes)", "133,12K"], ["Valeur (millions FCFA)", "46,74K"], ["Marées", "16,51K"]],
        },
    ],
};

export const marchesReport = {
    name: "Carte des marchés alimentaires de Côte d'Ivoire",
    ground: "#f3f5f4",
    size: [1006, 560],
    cut: [0, 0],
    patch: [27.8, 18, 21, 23.6],
    pages: [
        {
            id: "marches",
            title: "Carte des marchés alimentaires de Côte d'Ivoire",
            src: marches,
            repo: `${GH}/wfp-markets-civ`,
            light: "190 58 58",
            pipeline: pipeline("WFP, via HDX", "CSV, 111 lignes", PYSPARK, "Textes et positions", 0, false),
            object: { src: marchesObjet, x: 28.1, y: 19.1, w: 20.8, pop: ["-4%", "7%", 1.2, "0deg"], drift: ["0%", "-5%", "0deg"] },
            figures: [["111", "marchés suivis"]],
            facts: [["Zones", "9"], ["Départements", "16"]],
            text: "Savanes, Zanzan et Denguélé regroupent 101 marchés sur 111. La carte se filtre par zone.",
        },
    ],
};

export const sneakersReport = {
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
            pipeline: pipeline("StockX", "CSV, 1 000 ventes", PANDAS, "Prix et dates", 0),
            object: { src: sneakersObjet, x: 2.33, y: 16.53, w: 35.59, pop: ["-11%", "8%", 1.2, "-5deg"], drift: ["0%", "-5%", "10deg"] },
            figures: [["533,21K", "yeezy"], ["268,96K", "off-white"]],
            label: "Chiffre d'affaires par marque",
            text: "1 000 ventes StockX, par région et par modèle. Plus d'une sur cinq part en Californie, et la Yeezy Zebra est la paire la plus vendue.",
        },
    ],
};

export const consolesReport = {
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
            pipeline: pipeline("Consoles de jeux", "CSV, 41 lignes", PANDAS, "Tri par marque", 0),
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
            pipeline: pipeline("Consoles de jeux", "CSV, 41 lignes", PANDAS, "Tri par marque", 0),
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
            pipeline: pipeline("Consoles de jeux", "CSV, 41 lignes", PANDAS, "Tri par marque", 2),
            object: { src: nintendoObjet, x: 7.6, y: 36.75, w: 32.66, pop: ["-18%", "4%", 1.3, "0deg"], drift: ["0%", "-8%", "0deg"] },
            figures: [["595,00M", "consoles vendues"]],
            facts: [["Modèles comparés", "9"], ["Prix de lancement", "149,99 $ à 299,99 $"]],
            text: "La DS mène avec 154 millions de consoles, soit 26 % des ventes.",
        },
    ],
};

export const allPages = [ivoire, marchesReport, sneakersReport, consolesReport].flatMap((r) => r.pages);
