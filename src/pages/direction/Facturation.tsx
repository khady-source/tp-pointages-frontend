import { useState } from "react";
import { FileCog, Eye, Trash2 } from "lucide-react";
import { gql, messageErreur } from "../../api/client";
import type { Facture } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import { useNotifications } from "../../components/Notifications";
import { useConfirmation } from "../../components/Confirmation";
import PageEntete from "../../components/PageEntete";
import SelecteurMois, { moisCourant, type Mois } from "../../components/SelecteurMois";
import Modale from "../../components/Modale";
import DetailFacture from "../../components/DetailFacture";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import EtatVide from "../../components/EtatVide";
import { CHAMPS_FACTURE } from "../../api/fragments";
import { dateCourte, heures, montant, nomMois } from "../../utils/format";

export default function Facturation() {
  const notif = useNotifications();
  const confirmer = useConfirmation();
  const [mois, setMois] = useState<Mois>(moisCourant());
  const [detail, setDetail] = useState<Facture | null>(null);
  const [generation, setGeneration] = useState(false);

  const { donnees: factures, chargement, erreur, recharger } = useRequete(
    () => gql<{ factures: Facture[] }>(`query($a: Int, $m: Int) { factures(annee: $a, mois: $m) { ${CHAMPS_FACTURE} } }`, { a: mois.annee, m: mois.mois }).then((d) => d.factures),
    [mois.annee, mois.mois]
  );

  async function genererTout() {
    setGeneration(true);
    try {
      const d = await gql(`mutation($a: Int!, $m: Int!) { genererFacturesDuMois(annee: $a, mois: $m) { id } }`, { a: mois.annee, m: mois.mois });
      const n = d.genererFacturesDuMois.length;
      if (n) notif.succes(`${n} facture(s) générée(s) pour ${nomMois(mois.mois, mois.annee)}`);
      else notif.erreur("Aucun pointage ce mois-ci : aucune facture à générer");
      recharger();
    } catch (err) {
      notif.erreur(messageErreur(err));
    } finally {
      setGeneration(false);
    }
  }

  async function supprimer(f: Facture) {
    const ok = await confirmer({ titre: "Supprimer la facture", message: `Facture de ${f.professeur.prenom} ${f.professeur.nom} pour ${nomMois(f.mois, f.annee)}.` });
    if (!ok) return;
    try {
      await gql(`mutation($id: ID!) { supprimerFacture(id: $id) }`, { id: f.id });
      notif.succes("Facture supprimée");
      recharger();
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
  }

  const total = (factures ?? []).reduce((s, f) => s + f.montant, 0);
  const totalHeures = (factures ?? []).reduce((s, f) => s + f.nbHeures, 0);

  return (
    <>
      <PageEntete
        titre="Facturation mensuelle"
        sousTitre="Montant = heures des séances pointées du mois × montant d'une heure (Paramétrage)."
        actions={
          <>
            <SelecteurMois valeur={mois} onChange={setMois} />
            <button className="bouton principal" onClick={genererTout} disabled={generation}>
              <FileCog size={18} /> {generation ? "Génération…" : "Générer les factures"}
            </button>
          </>
        }
      />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}

      <div className="carte">
        {chargement && !factures ? <Chargement /> : !factures?.length ? (
          <EtatVide texte={`Aucune facture pour ${nomMois(mois.mois, mois.annee)}. Cliquez sur « Générer les factures ».`} />
        ) : (
          <table className="tableau">
            <thead><tr><th>Professeur</th><th className="droite">Séances</th><th className="droite">Heures</th><th className="droite">Taux horaire</th><th className="droite">Montant</th><th>Générée le</th><th></th></tr></thead>
            <tbody>
              {factures.map((f) => (
                <tr key={f.id}>
                  <td><strong>{f.professeur.prenom} {f.professeur.nom}</strong> <span className="code">{f.professeur.matricule}</span></td>
                  <td className="droite">{f.nbSeances}</td>
                  <td className="droite">{heures(f.nbHeures)}</td>
                  <td className="droite">{montant(f.tauxHoraire)}</td>
                  <td className="droite"><strong>{montant(f.montant)}</strong></td>
                  <td className="secondaire">{dateCourte(f.dateGeneration)}</td>
                  <td className="actions">
                    <button className="bouton-icone" title="Voir le détail" onClick={() => setDetail(f)}><Eye size={16} /></button>
                    <button className="bouton-icone danger" title="Supprimer" onClick={() => supprimer(f)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan={2}>Total du mois</td><td className="droite">{heures(totalHeures)}</td><td></td><td className="droite"><strong>{montant(total)}</strong></td><td colSpan={2}></td></tr>
            </tfoot>
          </table>
        )}
      </div>

      <Modale titre="Détail de la facture" ouverte={detail !== null} onFermer={() => setDetail(null)} largeur="large">
        {detail && <DetailFacture facture={detail} />}
      </Modale>
    </>
  );
}
