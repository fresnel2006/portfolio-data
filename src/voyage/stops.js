import { allPages } from "../reports.js";

// Les arrêts de la visite, dans l'ordre. Tous les chiffres viennent des rapports et des dépôts GitHub.
const GH = "https://github.com/fresnel2006";

const names = { cacao: "Cacao", covid: "COVID-19", hotels: "Hôtels", peche: "Pêche", marches: "Marchés", sneakers: "Sneakers", xbox: "Xbox", playstation: "PlayStation", nintendo: "Nintendo" };
const units = { sneakers: "de chiffre d'affaires pour la marque Yeezy" };
// Les outils qui tournent autour des deux pages de titre
const TOOLS = ["python", "postgresql", "duckdb", "spark", "pandas", "docker", "chart", "csv"];

// Les autres chiffres du rapport, à côté du grand
const others = ({ kpis, figures, facts }) => (kpis ? kpis.slice(1) : [...figures.slice(1).map(([value, label]) => [label, value]), ...(facts ?? [])]);

const rgb = (light) => light.split(" ").map((c) => c / 255);

export const STOPS = [
    {
        id: "entree", name: "Début", number: "PROJETS", light: rgb("16 185 129"), icons: TOOLS,
        title: "Dashboards Power BI", text: "Neuf dashboards, un par un. Défilez pour avancer, cliquez sur un dashboard pour le voir en grand.",
    },
    ...allPages.map((page) => {
        const [number, unit] = page.kpis ? [page.kpis[0][1], page.kpis[0][0]] : page.figures[0];
        return {
            id: page.id, name: names[page.id], page, number, unit: units[page.id] ?? unit, light: rgb(page.light),
            title: page.title, text: page.headline ? `${page.headline} ${page.note}` : page.text, steps: page.pipeline, icons: page.pipeline.map((step) => step.icon), repo: page.repo,
            facts: others(page), credit: page.credit,
        };
    }),
    {
        id: "crimes", name: "Los Angeles", number: "1 004 894", unit: "Signalements", light: rgb("16 185 129"), icons: TOOLS,
        title: "Crimes à Los Angeles depuis 2020",
        text: "Chaque signalement est vérifié avant toute analyse : dates reconstruites, 138 âges impossibles et 115 codes inconnus écartés.",
        repo: `${GH}/crime-data-usa`, more: true,
    },
];

// Longueur de défilement de chaque moment, en hauteurs d'écran
const HOLD = 0.12, MOVE = 0.44, EXIT = 0.6;
export const TRACK = (() => {
    let at = 0;
    const parts = STOPS.map((_, i) => {
        const part = { at, hold: HOLD, move: STOPS[i + 1] ? MOVE : EXIT };
        at += part.hold + part.move;
        return part;
    });
    return { parts, length: at };
})();

// Position de défilement (en hauteurs d'écran) -> arrêt, et avancement dans la pause ou le trajet
export function locate(u) {
    const { parts, length } = TRACK, v = Math.min(Math.max(u, 0), length - 1e-4);
    let i = parts.length - 1;
    while (i > 0 && v < parts[i].at) i--;
    const { at, hold, move } = parts[i], d = v - at;
    return d < hold ? { i, rest: d / hold, t: 0 } : { i, rest: 1, t: (d - hold) / move };
}
