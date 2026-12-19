import { useCallback, useEffect, useState } from "react";
import { messageErreur } from "../api/client";

// Charge des données au montage du composant (et quand "deps" change).
// Renvoie : les données, l'état de chargement, l'erreur, et une fonction pour recharger.
export function useRequete<T>(charger: () => Promise<T>, deps: unknown[] = []) {
  const [donnees, setDonnees] = useState<T | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recharger = useCallback(async () => {
    setChargement(true);
    try {
      setDonnees(await charger());
      setErreur(null);
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setChargement(false);
    }
  }, deps);

  useEffect(() => {
    recharger();
  }, [recharger]);

  return { donnees, chargement, erreur, recharger };
}
