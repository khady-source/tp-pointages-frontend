import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { gql, jetonStocke, EVENEMENT_SESSION_EXPIREE } from "../api/client";
import type { Utilisateur } from "../api/types";

type Auth = {
  utilisateur: Utilisateur | null;
  chargement: boolean; // vrai pendant qu'on vérifie la session au démarrage
  connexion: (identifiant: string, motDePasse: string) => Promise<Utilisateur>;
  deconnexion: () => void;
};

const AuthContext = createContext<Auth | null>(null);

const CHAMPS_UTILISATEUR = `id identifiant role professeur { id matricule nom prenom email }`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(null);
  const [chargement, setChargement] = useState(true);

  // Au démarrage : s'il y a un jeton enregistré, on demande à l'API qui on est.
  useEffect(() => {
    if (!jetonStocke.lire()) {
      setChargement(false);
      return;
    }
    gql(`{ moi { ${CHAMPS_UTILISATEUR} } }`)
      .then((d) => {
        if (d.moi) setUtilisateur(d.moi);
        else jetonStocke.effacer();
      })
      .catch(() => jetonStocke.effacer())
      .finally(() => setChargement(false));
  }, []);

  // Si l'API répond "non connecté" (jeton expiré), on déconnecte.
  useEffect(() => {
    const surExpiration = () => {
      jetonStocke.effacer();
      setUtilisateur(null);
    };
    window.addEventListener(EVENEMENT_SESSION_EXPIREE, surExpiration);
    return () => window.removeEventListener(EVENEMENT_SESSION_EXPIREE, surExpiration);
  }, []);

  async function connexion(identifiant: string, motDePasse: string) {
    const d = await gql(
      `mutation($identifiant: String!, $motDePasse: String!) {
        connexion(identifiant: $identifiant, motDePasse: $motDePasse) {
          jeton
          utilisateur { ${CHAMPS_UTILISATEUR} }
        }
      }`,
      { identifiant, motDePasse }
    );
    jetonStocke.ecrire(d.connexion.jeton);
    setUtilisateur(d.connexion.utilisateur);
    return d.connexion.utilisateur as Utilisateur;
  }

  function deconnexion() {
    jetonStocke.effacer();
    setUtilisateur(null);
  }

  return (
    <AuthContext.Provider value={{ utilisateur, chargement, connexion, deconnexion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return auth;
}

// Page d'accueil de chaque rôle
export const accueilDuRole = (u: Utilisateur) => (u.role === "DIRECTION" ? "/direction" : "/professeur");
