import { createContext, useContext, useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import Modale from "./Modale";

// Remplace window.confirm() par une vraie fenêtre, plus jolie.
// Utilisation : if (await confirmer({ titre, message })) { ... }
type Demande = { titre: string; message: string; libelle?: string };
type Etat = Demande & { repondre: (oui: boolean) => void };

const ConfirmationContext = createContext<((d: Demande) => Promise<boolean>) | null>(null);

export function ConfirmationProvider({ children }: { children: ReactNode }) {
  const [etat, setEtat] = useState<Etat | null>(null);

  const confirmer = (d: Demande) =>
    new Promise<boolean>((resoudre) => {
      setEtat({
        ...d,
        repondre: (oui) => {
          setEtat(null);
          resoudre(oui);
        },
      });
    });

  return (
    <ConfirmationContext.Provider value={confirmer}>
      {children}
      {etat && (
        <Modale titre={etat.titre} ouverte onFermer={() => etat.repondre(false)}>
          <div className="confirmation">
            <AlertTriangle size={28} className="icone-alerte" />
            <p>{etat.message}</p>
          </div>
          <div className="modale-actions">
            <button className="bouton secondaire" onClick={() => etat.repondre(false)}>
              Annuler
            </button>
            <button className="bouton danger" onClick={() => etat.repondre(true)} autoFocus>
              {etat.libelle ?? "Supprimer"}
            </button>
          </div>
        </Modale>
      )}
    </ConfirmationContext.Provider>
  );
}

export function useConfirmation() {
  const c = useContext(ConfirmationContext);
  if (!c) throw new Error("useConfirmation doit être utilisé dans <ConfirmationProvider>");
  return c;
}
