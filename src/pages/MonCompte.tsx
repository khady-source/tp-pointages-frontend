import { useState } from "react";
import { gql, messageErreur } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { useNotifications } from "../components/Notifications";
import PageEntete from "../components/PageEntete";
import MessageErreur from "../components/MessageErreur";

export default function MonCompte() {
  const { utilisateur } = useAuth();
  const notif = useNotifications();
  const [form, setForm] = useState({ ancien: "", nouveau: "", confirmation: "" });
  const [erreur, setErreur] = useState<string | null>(null);

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    if (form.nouveau !== form.confirmation) {
      setErreur("Les deux nouveaux mots de passe ne sont pas identiques");
      return;
    }
    try {
      await gql(`mutation($a: String!, $n: String!) { changerMotDePasse(ancien: $a, nouveau: $n) }`, { a: form.ancien, n: form.nouveau });
      notif.succes("Mot de passe modifié");
      setForm({ ancien: "", nouveau: "", confirmation: "" });
    } catch (err) {
      setErreur(messageErreur(err));
    }
  }

  return (
    <>
      <PageEntete titre="Mon compte" sousTitre={`Connecté en tant que ${utilisateur?.identifiant}`} />
      <form className="carte formulaire-vertical etroit" onSubmit={enregistrer}>
        <h2>Changer mon mot de passe</h2>
        {erreur && <MessageErreur texte={erreur} />}
        <label className="champ">
          <span>Mot de passe actuel</span>
          <input type="password" required autoComplete="current-password" value={form.ancien} onChange={(e) => setForm({ ...form, ancien: e.target.value })} />
        </label>
        <label className="champ">
          <span>Nouveau mot de passe (8 caractères minimum)</span>
          <input type="password" required minLength={8} autoComplete="new-password" value={form.nouveau} onChange={(e) => setForm({ ...form, nouveau: e.target.value })} />
        </label>
        <label className="champ">
          <span>Confirmer le nouveau mot de passe</span>
          <input type="password" required minLength={8} autoComplete="new-password" value={form.confirmation} onChange={(e) => setForm({ ...form, confirmation: e.target.value })} />
        </label>
        <button className="bouton principal">Enregistrer</button>
      </form>
    </>
  );
}
