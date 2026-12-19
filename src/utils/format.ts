// Fonctions d'affichage. L'API renvoie les dates au format "2026-12-14 08:00:00".

export const heure = (d: string) => d.slice(11, 16); // "08:00"
export const dateCourte = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`; // "14/12/2026"

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export const versDate = (d: string) => new Date(d.replace(" ", "T"));
export const jourLong = (d: Date) => `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`; // "lundi 14 décembre"
export const nomMois = (mois: number, annee: number) => `${MOIS[mois - 1]} ${annee}`;

// "2026-12-14" en heure locale
export const isoJour = (d: Date) => d.toLocaleDateString("sv-SE");
export const aujourdhui = () => isoJour(new Date());

// Devise affichée pour les montants (à adapter si besoin)
export const DEVISE = "FCFA";
export const montant = (n: number) => `${n.toLocaleString("fr-FR")} ${DEVISE}`;
export const heures = (n: number) => `${n.toLocaleString("fr-FR")} h`;

export const ecart = (minutes: number) =>
  minutes < 0 ? `${-minutes} min d'avance` : minutes > 0 ? `${minutes} min de retard` : "à l'heure";

// Lundi de la semaine qui contient la date
export function lundiDe(d: Date) {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const decalage = (r.getDay() + 6) % 7; // lundi = 0
  r.setDate(r.getDate() - decalage);
  return r;
}
export const ajouterJours = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
