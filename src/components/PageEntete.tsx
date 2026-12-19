import type { ReactNode } from "react";

// Titre de page + sous-titre + boutons d'action à droite
export default function PageEntete({ titre, sousTitre, actions }: { titre: string; sousTitre?: string; actions?: ReactNode }) {
  return (
    <div className="page-entete">
      <div>
        <h1>{titre}</h1>
        {sousTitre && <p>{sousTitre}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}
