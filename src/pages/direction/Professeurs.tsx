import { useState } from "react";
import { Plus, Pencil, Trash2, KeyRound, Search } from "lucide-react";
import { gql, messageErreur } from "../../api/client";
import type { Professeur } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import { useNotifications } from "../../components/Notifications";
import { useConfirmation } from "../../components/Confirmation";
import PageEntete from "../../components/PageEntete";
import Modale from "../../components/Modale";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import EtatVide from "../../components/EtatVide";
import { dateCourte } from "../../utils/format";

const VIDE = { nom: "", prenom: "", email: "", telephone: "", motDePasse: "" };

export default function Professeurs() {
  const notif = useNotifications();
  const confirmer = useConfirmation();
  const { donnees: profs, chargement, erreur, recharger } = useRequete(() =>
    gql<{ professeurs: Professeur[] }>(`{ professeurs { id matricule nom prenom email telephone derniereConnexion } }`).then((d) => d.professeurs)
  );
  const [recherche, setRecherche] = useState("");
  const [form, setForm] = useState(VIDE);
  const [edition, setEdition] = useState<Professeur | "nouveau" | null>(null); // prof modifié, ou "nouveau"
  const [erreurForm, setErreurForm] = useState<string | null>(null);
  const [mdp, setMdp] = useState<{ prof: Professeur; valeur: string } | null>(null);

  function ouvrir(p: Professeur | "nouveau") {
    setErreurForm(null);
    setEdition(p);
    setForm(p === "nouveau" ? VIDE : { nom: p.nom, prenom: p.prenom, email: p.email ?? "", telephone: p.telephone ?? "", motDePasse: "" });
  }

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (edition === "nouveau") {
        const d = await gql(`mutation($input: CreerProfesseurInput!) { creerProfesseur(input: $input) { matricule } }`, { input: form });
        notif.succes(`Professeur créé. Identifiant de connexion : ${d.creerProfesseur.matricule}`);
      } else if (edition) {
        const { motDePasse: _, ...input } = form;
        await gql(`mutation($id: ID!, $input: ModifierProfesseurInput!) { modifierProfesseur(id: $id, input: $input) { id } }`, { id: edition.id, input });
        notif.succes("Professeur modifié");
      }
      setEdition(null);
      recharger();
    } catch (err) {
      setErreurForm(messageErreur(err));
    }
  }

  async function supprimer(p: Professeur) {
    const ok = await confirmer({
      titre: "Supprimer le professeur",
      message: `${p.prenom} ${p.nom} (${p.matricule}) ne pourra plus se connecter. Ses pointages et factures restent dans l'historique.`,
    });
    if (!ok) return;
    try {
      await gql(`mutation($id: ID!) { supprimerProfesseur(id: $id) }`, { id: p.id });
      notif.succes("Professeur supprimé");
      recharger();
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
  }

  async function reinitialiser(e: React.FormEvent) {
    e.preventDefault();
    if (!mdp) return;
    try {
      await gql(`mutation($id: ID!, $n: String!) { reinitialiserMotDePasse(professeurId: $id, nouveau: $n) }`, { id: mdp.prof.id, n: mdp.valeur });
      notif.succes(`Mot de passe de ${mdp.prof.matricule} modifié`);
      setMdp(null);
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
  }

  const filtre = recherche.toLowerCase();
  const visibles = (profs ?? []).filter((p) =>
    `${p.matricule} ${p.nom} ${p.prenom} ${p.email ?? ""}`.toLowerCase().includes(filtre)
  );

  return (
    <>
      <PageEntete
        titre="Professeurs"
        sousTitre="Chaque professeur reçoit un matricule unique, qui est aussi son identifiant de connexion."
        actions={<button className="bouton principal" onClick={() => ouvrir("nouveau")}><Plus size={18} /> Nouveau professeur</button>}
      />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}

      <div className="carte">
        <div className="barre-outils">
          <div className="champ-recherche">
            <Search size={16} />
            <input placeholder="Rechercher (nom, matricule, email…)" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </div>
          <span className="compteur">{visibles.length} professeur(s)</span>
        </div>

        {chargement && !profs ? <Chargement /> : visibles.length === 0 ? (
          <EtatVide texte="Aucun professeur" />
        ) : (
          <table className="tableau">
            <thead>
              <tr><th>Matricule</th><th>Nom</th><th>Contact</th><th>Dernière connexion</th><th></th></tr>
            </thead>
            <tbody>
              {visibles.map((p) => (
                <tr key={p.id}>
                  <td><span className="code">{p.matricule}</span></td>
                  <td><strong>{p.prenom} {p.nom}</strong></td>
                  <td className="secondaire">{p.email}{p.email && p.telephone && <br />}{p.telephone}</td>
                  <td className="secondaire">{p.derniereConnexion ? dateCourte(p.derniereConnexion) : "Jamais"}</td>
                  <td className="actions">
                    <button className="bouton-icone" title="Modifier" onClick={() => ouvrir(p)}><Pencil size={16} /></button>
                    <button className="bouton-icone" title="Changer le mot de passe" onClick={() => setMdp({ prof: p, valeur: "" })}><KeyRound size={16} /></button>
                    <button className="bouton-icone danger" title="Supprimer" onClick={() => supprimer(p)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modale titre={edition === "nouveau" ? "Nouveau professeur" : "Modifier le professeur"} ouverte={edition !== null} onFermer={() => setEdition(null)}>
        <form className="formulaire-vertical" onSubmit={enregistrer}>
          {erreurForm && <MessageErreur texte={erreurForm} />}
          <div className="ligne-champs">
            <label className="champ"><span>Prénom *</span><input required value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} /></label>
            <label className="champ"><span>Nom *</span><input required value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} /></label>
          </div>
          <label className="champ"><span>Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="champ"><span>Téléphone</span><input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} /></label>
          {edition === "nouveau" && (
            <label className="champ">
              <span>Mot de passe du compte * (8 caractères minimum)</span>
              <input required minLength={8} type="password" autoComplete="new-password" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} />
              <small>Le matricule sera généré automatiquement et servira d'identifiant.</small>
            </label>
          )}
          <div className="modale-actions">
            <button type="button" className="bouton secondaire" onClick={() => setEdition(null)}>Annuler</button>
            <button className="bouton principal">{edition === "nouveau" ? "Créer" : "Enregistrer"}</button>
          </div>
        </form>
      </Modale>

      <Modale titre={`Mot de passe de ${mdp?.prof.prenom ?? ""} ${mdp?.prof.nom ?? ""}`} ouverte={mdp !== null} onFermer={() => setMdp(null)}>
        <form className="formulaire-vertical" onSubmit={reinitialiser}>
          <label className="champ">
            <span>Nouveau mot de passe (8 caractères minimum)</span>
            <input required minLength={8} type="password" autoComplete="new-password" value={mdp?.valeur ?? ""} onChange={(e) => mdp && setMdp({ ...mdp, valeur: e.target.value })} />
          </label>
          <div className="modale-actions">
            <button type="button" className="bouton secondaire" onClick={() => setMdp(null)}>Annuler</button>
            <button className="bouton principal">Enregistrer</button>
          </div>
        </form>
      </Modale>
    </>
  );
}
