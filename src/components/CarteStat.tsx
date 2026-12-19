import type { ReactNode } from "react";

type Props = { libelle: string; valeur: ReactNode; detail?: string; icone: ReactNode; ton?: "bleu" | "vert" | "orange" | "rouge" | "violet" };

// Petite carte de chiffre clé (tableau de bord)
export default function CarteStat({ libelle, valeur, detail, icone, ton = "bleu" }: Props) {
  return (
    <div className="carte-stat">
      <div className={`carte-stat-icone ${ton}`}>{icone}</div>
      <div>
        <div className="carte-stat-libelle">{libelle}</div>
        <div className="carte-stat-valeur">{valeur}</div>
        {detail && <div className="carte-stat-detail">{detail}</div>}
      </div>
    </div>
  );
}
