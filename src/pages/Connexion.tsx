import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { ClipboardCheck, LogIn } from "lucide-react";
import { useAuth, accueilDuRole } from "../auth/AuthContext";
import { messageErreur } from "../api/client";
import MessageErreur from "../components/MessageErreur";

export default function Connexion() {
  const { utilisateur, connexion } = useAuth();
  const naviguer = useNavigate();
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  // Déjà connecté : on va directement à son espace
  if (utilisateur) return <Navigate to={accueilDuRole(utilisateur)} replace />;

  async function seConnecter(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur(null);
    try {
      const u = await connexion(identifiant, motDePasse);
      naviguer(accueilDuRole(u));
    } catch (err) {
      setErreur(messageErreur(err));
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="page-connexion">
      <div className="connexion-visuel">
        <ClipboardCheck size={48} />
        <h1>Gestion des pointages</h1>
        <p>Planning des cours, pointage des professeurs et facturation mensuelle, au même endroit.</p>
        <ul>
          <li>Pointage de 30 min avant à 30 min après le début du cours</li>
          <li>Suivi des présences en temps réel</li>
          <li>Factures calculées automatiquement</li>
        </ul>
      </div>

      <div className="connexion-formulaire">
        <form onSubmit={seConnecter} className="carte">
          <h2>Connexion</h2>
          <p className="aide">Professeurs : connectez-vous avec votre matricule (ex. PROF-0001).</p>

          {erreur && <MessageErreur texte={erreur} />}

          <label className="champ">
            <span>Identifiant</span>
            <input autoFocus required autoComplete="username" value={identifiant} onChange={(e) => setIdentifiant(e.target.value)} placeholder="PROF-0001 ou direction" />
          </label>
          <label className="champ">
            <span>Mot de passe</span>
            <input required type="password" autoComplete="current-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
          </label>

          <button className="bouton principal large" disabled={envoi}>
            <LogIn size={18} />
            {envoi ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
