import { useState } from "react";
import { Undo2 } from "lucide-react";
import { gql, messageErreur } from "../../api/client";
import type { Pointage, Seance } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import { useNotifications } from "../../components/Notifications";
import { useConfirmation } from "../../components/Confirmation";
import PageEntete from "../../components/PageEntete";
import SelecteurMois, { moisCourant, type Mois } from "../../components/SelecteurMois";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import EtatVide from "../../components/EtatVide";
import { dateCourte, ecart, heure } from "../../utils/format";

type Donnees = { pointages: Pointage[]; absences: Seance[] };

export default function Pointages() {
  const notif = useNotifications();
  const confirmer = useConfirmation();
  const [mois, setMois] = useState<Mois>(moisCourant());
  const [onglet, setOnglet] = useState<"pointages" | "absences">("pointages");

  const { donnees, chargement, erreur, recharger } = useRequete(
    () =>
      gql<Donnees>(
        `query($a: Int!, $m: Int!) {
          pointages(annee: $a, mois: $m) {
            id heurePointage ecartMinutes
            professeur { matricule nom prenom }
            seance { debut fin cours { intitule } classe { nom } }
          }
          absences(annee: $a, mois: $m) {
            id debut fin
            professeur { matricule nom prenom }
            cours { intitule } classe { nom }
          }
        }`,
        { a: mois.annee, m: mois.mois }
      ),
    [mois.annee, mois.mois]
  );

  async function annuler(p: Pointage) {
    const ok = await confirmer({
      titre: "Annuler le pointage",
      message: `Le pointage de ${p.professeur!.prenom} ${p.professeur!.nom} du ${dateCourte(p.heurePointage)} sera annulé. La séance redeviendra non pointée.`,
      libelle: "Annuler le pointage",
    });
    if (!ok) return;
    try {
      await gql(`mutation($id: ID!) { annulerPointage(id: $id) }`, { id: p.id });
      notif.succes("Pointage annulé");
      recharger();
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
  }

  const pointages = [...(donnees?.pointages ?? [])].reverse(); // les plus récents d'abord

  return (
    <>
      <PageEntete titre="Pointages" sousTitre="Suivi des présences des professeurs." actions={<SelecteurMois valeur={mois} onChange={setMois} />} />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}

      <div className="onglets">
        <button className={onglet === "pointages" ? "actif" : ""} onClick={() => setOnglet("pointages")}>
          Pointages <span className="pastille">{donnees?.pointages.length ?? 0}</span>
        </button>
        <button className={onglet === "absences" ? "actif" : ""} onClick={() => setOnglet("absences")}>
          Absences <span className="pastille rouge">{donnees?.absences.length ?? 0}</span>
        </button>
      </div>

      <div className="carte">
        {chargement && !donnees ? <Chargement /> : onglet === "pointages" ? (
          pointages.length === 0 ? <EtatVide texte="Aucun pointage ce mois-ci" /> : (
            <table className="tableau">
              <thead><tr><th>Date</th><th>Professeur</th><th>Cours</th><th>Classe</th><th>Début</th><th>Pointé à</th><th>Écart</th><th></th></tr></thead>
              <tbody>
                {pointages.map((p) => (
                  <tr key={p.id}>
                    <td>{dateCourte(p.seance!.debut)}</td>
                    <td>{p.professeur!.prenom} {p.professeur!.nom} <span className="code">{p.professeur!.matricule}</span></td>
                    <td>{p.seance!.cours!.intitule}</td>
                    <td>{p.seance!.classe!.nom}</td>
                    <td>{heure(p.seance!.debut)}</td>
                    <td>{heure(p.heurePointage)}</td>
                    <td><span className={`badge-ecart ${p.ecartMinutes > 0 ? "retard" : "avance"}`}>{ecart(p.ecartMinutes)}</span></td>
                    <td className="actions">
                      <button className="bouton-icone" title="Annuler le pointage" onClick={() => annuler(p)}><Undo2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : (
          donnees!.absences.length === 0 ? <EtatVide texte="Aucune absence ce mois-ci" /> : (
            <table className="tableau">
              <thead><tr><th>Date</th><th>Horaire</th><th>Professeur</th><th>Cours</th><th>Classe</th></tr></thead>
              <tbody>
                {donnees!.absences.map((s) => (
                  <tr key={s.id}>
                    <td>{dateCourte(s.debut)}</td>
                    <td>{heure(s.debut)} – {heure(s.fin)}</td>
                    <td>{s.professeur!.prenom} {s.professeur!.nom} <span className="code">{s.professeur!.matricule}</span></td>
                    <td>{s.cours!.intitule}</td>
                    <td>{s.classe!.nom}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </div>
    </>
  );
}
