import { ChevronLeft, ChevronRight } from "lucide-react";
import { nomMois } from "../utils/format";

export type Mois = { annee: number; mois: number }; // mois de 1 à 12

export const moisCourant = (): Mois => {
  const d = new Date();
  return { annee: d.getFullYear(), mois: d.getMonth() + 1 };
};

function decaler({ annee, mois }: Mois, n: number): Mois {
  const d = new Date(annee, mois - 1 + n, 1);
  return { annee: d.getFullYear(), mois: d.getMonth() + 1 };
}

// Choix du mois avec deux flèches : ‹ décembre 2026 ›
export default function SelecteurMois({ valeur, onChange }: { valeur: Mois; onChange: (m: Mois) => void }) {
  return (
    <div className="selecteur-mois">
      <button className="bouton-icone" onClick={() => onChange(decaler(valeur, -1))} aria-label="Mois précédent">
        <ChevronLeft size={18} />
      </button>
      <span>{nomMois(valeur.mois, valeur.annee)}</span>
      <button className="bouton-icone" onClick={() => onChange(decaler(valeur, 1))} aria-label="Mois suivant">
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
