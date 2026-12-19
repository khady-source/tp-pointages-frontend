import { Users, CheckCircle2, UserX, Timer, Hourglass, Wallet } from "lucide-react";
import { gql } from "../../api/client";
import type { Seance } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import PageEntete from "../../components/PageEntete";
import CarteStat from "../../components/CarteStat";
import BadgeStatut from "../../components/BadgeStatut";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import EtatVide from "../../components/EtatVide";
import { heure, heures, jourLong, montant } from "../../utils/format";

type Donnees = {
  nbProfesseurs: number;
  nbCours: number;
  nbClasses: number;
  nbSeancesPasseesDuMois: number;
  nbPointeesDuMois: number;
  nbAbsencesDuMois: number;
  nbRetardsDuMois: number;
  tauxPresenceDuMois: number;
  heuresPointeesDuMois: number;
  montantEstimeDuMois: number;
  seancesDuJour: Seance[];
};

export default function TableauDeBord() {
  const { donnees, chargement, erreur, recharger } = useRequete(() =>
    gql<{ tableauDeBord: Donnees }>(`{
      tableauDeBord {
        nbProfesseurs nbCours nbClasses
        nbSeancesPasseesDuMois nbPointeesDuMois nbAbsencesDuMois nbRetardsDuMois
        tauxPresenceDuMois heuresPointeesDuMois montantEstimeDuMois
        seancesDuJour {
          id debut fin statut
          professeur { matricule nom prenom }
          cours { intitule } classe { nom }
          pointage { heurePointage ecartMinutes }
        }
      }
    }`).then((d) => d.tableauDeBord)
  );

  return (
    <>
      <PageEntete titre="Tableau de bord" sousTitre={`Aujourd'hui, ${jourLong(new Date())}`} />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}
      {chargement && !donnees && <Chargement />}

      {donnees && (
        <>
          <div className="grille-stats">
            <CarteStat libelle="Professeurs" valeur={donnees.nbProfesseurs} detail={`${donnees.nbCours} cours · ${donnees.nbClasses} classes`} icone={<Users size={22} />} />
            <CarteStat libelle="Taux de présence du mois" valeur={`${donnees.tauxPresenceDuMois} %`} detail={`${donnees.nbPointeesDuMois} séances pointées sur ${donnees.nbSeancesPasseesDuMois}`} icone={<CheckCircle2 size={22} />} ton="vert" />
            <CarteStat libelle="Absences du mois" valeur={donnees.nbAbsencesDuMois} detail="Séances non pointées" icone={<UserX size={22} />} ton="rouge" />
            <CarteStat libelle="Retards du mois" valeur={donnees.nbRetardsDuMois} detail="Pointés après le début" icone={<Timer size={22} />} ton="orange" />
            <CarteStat libelle="Heures pointées du mois" valeur={heures(donnees.heuresPointeesDuMois)} icone={<Hourglass size={22} />} ton="violet" />
            <CarteStat libelle="Montant estimé du mois" valeur={montant(donnees.montantEstimeDuMois)} detail="Au taux horaire actuel" icone={<Wallet size={22} />} ton="bleu" />
          </div>

          <div className="carte">
            <h2>Séances du jour</h2>
            {donnees.seancesDuJour.length === 0 ? (
              <EtatVide texte="Aucune séance prévue aujourd'hui" />
            ) : (
              <table className="tableau">
                <thead>
                  <tr><th>Horaire</th><th>Professeur</th><th>Cours</th><th>Classe</th><th>Statut</th><th>Pointé à</th></tr>
                </thead>
                <tbody>
                  {donnees.seancesDuJour.map((s) => (
                    <tr key={s.id}>
                      <td className="nowrap">{heure(s.debut)} – {heure(s.fin)}</td>
                      <td>{s.professeur!.prenom} {s.professeur!.nom} <span className="code">{s.professeur!.matricule}</span></td>
                      <td>{s.cours!.intitule}</td>
                      <td>{s.classe!.nom}</td>
                      <td><BadgeStatut statut={s.statut} /></td>
                      <td>{s.pointage ? heure(s.pointage.heurePointage) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </>
  );
}
