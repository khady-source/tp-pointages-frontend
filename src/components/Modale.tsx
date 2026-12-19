import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

type Props = {
  titre: string;
  ouverte: boolean;
  onFermer: () => void;
  children: ReactNode;
  largeur?: "normale" | "large";
};

// Fenêtre modale : fond grisé, se ferme avec Échap ou la croix.
export default function Modale({ titre, ouverte, onFermer, children, largeur = "normale" }: Props) {
  useEffect(() => {
    if (!ouverte) return;
    const surTouche = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [ouverte, onFermer]);

  if (!ouverte) return null;
  return (
    <div className="modale-fond" onMouseDown={onFermer}>
      <div
        className={`modale ${largeur}`}
        role="dialog"
        aria-modal="true"
        aria-label={titre}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modale-entete">
          <h2>{titre}</h2>
          <button className="bouton-icone" onClick={onFermer} aria-label="Fermer">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
