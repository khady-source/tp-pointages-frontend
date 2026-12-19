import { useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { gql, messageErreur } from "../api/client";
import { useRequete } from "../hooks/useRequete";
import { useNotifications } from "./Notifications";
import { useConfirmation } from "./Confirmation";
import PageEntete from "./PageEntete";
import Modale from "./Modale";
import Chargement from "./Chargement";
import MessageErreur from "./MessageErreur";
import EtatVide from "./EtatVide";

// Page de gestion "liste + formulaire" réutilisable (Cours, Classes…).
// Chaque page donne seulement sa configuration : champs, requêtes, textes.

type Champ = { nom: string; libelle: string; obligatoire?: boolean; placeholder?: string; code?: boolean };

export type ConfigGestion = {
  titre: string;
  sousTitre: string;
  nomElement: string; // "cours", "classe"
  champs: Champ[];
  requeteListe: string; // ex. "{ listeCours { id code intitule } }"
  cleListe: string; // ex. "listeCours"
  mutationCreer: string; // reçoit $input
  mutationModifier: string; // reçoit $id et $input
  mutationSupprimer: string; // reçoit $id
  libelle: (e: any) => string; // pour les messages
};

type Element = { id: string } & Record<string, string | null>;

export default function GestionSimple({ config }: { config: ConfigGestion }) {
  const notif = useNotifications();
  const confirmer = useConfirmation();
  const vide = Object.fromEntries(config.champs.map((c) => [c.nom, ""]));
  const { donnees, chargement, erreur, recharger } = useRequete(() =>
    gql(config.requeteListe).then((d) => d[config.cleListe] as Element[])
  );
  const [recherche, setRecherche] = useState("");
  const [edition, setEdition] = useState<Element | "nouveau" | null>(null);
  const [form, setForm] = useState<Record<string, string>>(vide);
  const [erreurForm, setErreurForm] = useState<string | null>(null);

  function ouvrir(e: Element | "nouveau") {
    setErreurForm(null);
    setEdition(e);
    setForm(e === "nouveau" ? vide : Object.fromEntries(config.champs.map((c) => [c.nom, e[c.nom] ?? ""])));
  }

  async function enregistrer(ev: React.FormEvent) {
    ev.preventDefault();
    try {
      if (edition === "nouveau") {
        await gql(config.mutationCreer, { input: form });
        notif.succes(`${config.libelle(form)} : créé`);
      } else if (edition) {
        await gql(config.mutationModifier, { id: edition.id, input: form });
        notif.succes(`${config.libelle(form)} : modifié`);
      }
      setEdition(null);
      recharger();
    } catch (err) {
      setErreurForm(messageErreur(err));
    }
  }

  async function supprimer(e: Element) {
    const ok = await confirmer({
      titre: `Supprimer : ${config.libelle(e)}`,
      message: "L'élément n'apparaîtra plus dans les listes, mais reste conservé en base (suppression logique).",
    });
    if (!ok) return;
    try {
      await gql(config.mutationSupprimer, { id: e.id });
      notif.succes(`${config.libelle(e)} : supprimé`);
      recharger();
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
  }

  const filtre = recherche.toLowerCase();
  const visibles = (donnees ?? []).filter((e) =>
    config.champs.some((c) => (e[c.nom] ?? "").toLowerCase().includes(filtre))
  );

  return (
    <>
      <PageEntete
        titre={config.titre}
        sousTitre={config.sousTitre}
        actions={<button className="bouton principal" onClick={() => ouvrir("nouveau")}><Plus size={18} /> Ajouter</button>}
      />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}

      <div className="carte">
        <div className="barre-outils">
          <div className="champ-recherche">
            <Search size={16} />
            <input placeholder="Rechercher…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </div>
          <span className="compteur">{visibles.length} élément(s)</span>
        </div>

        {chargement && !donnees ? <Chargement /> : visibles.length === 0 ? (
          <EtatVide texte={`Aucun ${config.nomElement}`} />
        ) : (
          <table className="tableau">
            <thead>
              <tr>{config.champs.map((c) => <th key={c.nom}>{c.libelle}</th>)}<th></th></tr>
            </thead>
            <tbody>
              {visibles.map((e) => (
                <tr key={e.id}>
                  {config.champs.map((c) => (
                    <td key={c.nom}>{c.code ? <span className="code">{e[c.nom]}</span> : e[c.nom]}</td>
                  ))}
                  <td className="actions">
                    <button className="bouton-icone" title="Modifier" onClick={() => ouvrir(e)}><Pencil size={16} /></button>
                    <button className="bouton-icone danger" title="Supprimer" onClick={() => supprimer(e)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modale titre={edition === "nouveau" ? `Nouveau ${config.nomElement}` : `Modifier le ${config.nomElement}`} ouverte={edition !== null} onFermer={() => setEdition(null)}>
        <form className="formulaire-vertical" onSubmit={enregistrer}>
          {erreurForm && <MessageErreur texte={erreurForm} />}
          {config.champs.map((c) => (
            <label key={c.nom} className="champ">
              <span>{c.libelle}{c.obligatoire && " *"}</span>
              <input required={c.obligatoire} placeholder={c.placeholder} value={form[c.nom]} onChange={(e) => setForm({ ...form, [c.nom]: e.target.value })} />
            </label>
          ))}
          <div className="modale-actions">
            <button type="button" className="bouton secondaire" onClick={() => setEdition(null)}>Annuler</button>
            <button className="bouton principal">{edition === "nouveau" ? "Créer" : "Enregistrer"}</button>
          </div>
        </form>
      </Modale>
    </>
  );
}
