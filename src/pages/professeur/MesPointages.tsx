import { useState } from "react";
import { CheckCircle2, Timer, Hourglass } from "lucide-react";
import { gql } from "../../api/client";
import type { Pointage } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import PageEntete from "../../components/PageEntete";
import SelecteurMois, { moisCourant, type Mois } from "../../components/SelecteurMois";
import CarteStat from "../../components/CarteStat";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import EtatVide from "../../components/EtatVide";
import { dateCourte, ecart, heure, heures } from "../../utils/format";

export default function MesPointages() {
  const [mois, setMois] = useState<Mois>(moisCourant());
  const { donnees: pointages, chargement, erreur, recharger } = useRequete(
    () =>
      gql<{ mesPointages: Pointage[] }>(
        `query($a: Int!, $m: Int!) {
          mesPointages(annee: $a, mois: $m) {
            id heurePointage ecartMinutes
            seance { debut fin dureeHeures cours { intitule } classe { nom } }
          }
        }`,
        { a: mois.annee, m: mois.mois }
      ).then((d) => d.mesPointages),
    [mois.annee, mois.mois]
  );

  const liste = pointages ?? [];
  const totalHeures = liste.reduce((s, p) => s + p.seance!.dureeHeures, 0);
  const retards = liste.filter((p) => p.ecartMinutes > 0).length;

  return (
    <>
      <PageEntete titre="Mes pointages" actions={<SelecteurMois valeur={mois} onChange={setMois} />} />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}

      <div className="grille-stats trois">
        <CarteStat libelle="Séances pointées" valeur={liste.length} icone={<CheckCircle2 size={22} />} ton="vert" />
        <CarteStat libelle="Heures pointées" valeur={heures(totalHeures)} detail="Base de la facture du mois" icone={<Hourglass size={22} />} ton="violet" />
        <CarteStat libelle="Retards" valeur={retards} detail="Pointés après le début du cours" icone={<Timer size={22} />} ton="orange" />
      </div>

      <div className="carte">
        {chargement && !pointages ? <Chargement /> : liste.length === 0 ? <EtatVide texte="Aucun pointage ce mois-ci" /> : (
          <table className="tableau">
            <thead><tr><th>Date</th><th>Cours</th><th>Classe</th><th>Horaire</th><th>Pointé à</th><th>Écart</th></tr></thead>
            <tbody>
              {[...liste].reverse().map((p) => (
                <tr key={p.id}>
                  <td>{dateCourte(p.seance!.debut)}</td>
                  <td>{p.seance!.cours!.intitule}</td>
                  <td>{p.seance!.classe!.nom}</td>
                  <td>{heure(p.seance!.debut)} – {heure(p.seance!.fin)}</td>
                  <td>{heure(p.heurePointage)}</td>
                  <td><span className={`badge-ecart ${p.ecartMinutes > 0 ? "retard" : "avance"}`}>{ecart(p.ecartMinutes)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
