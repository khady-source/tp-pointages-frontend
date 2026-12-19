import { useState } from "react";
import { Eye } from "lucide-react";
import { gql } from "../../api/client";
import type { Facture } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import PageEntete from "../../components/PageEntete";
import Modale from "../../components/Modale";
import DetailFacture from "../../components/DetailFacture";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import EtatVide from "../../components/EtatVide";
import { CHAMPS_FACTURE } from "../../api/fragments";
import { heures, montant, nomMois } from "../../utils/format";

export default function MesFactures() {
  const [detail, setDetail] = useState<Facture | null>(null);
  const { donnees: factures, chargement, erreur, recharger } = useRequete(() =>
    gql<{ mesFactures: Facture[] }>(`{ mesFactures { ${CHAMPS_FACTURE} } }`).then((d) => d.mesFactures)
  );

  return (
    <>
      <PageEntete titre="Mes factures" sousTitre="Factures mensuelles établies par la direction à partir de vos pointages." />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}
      <div className="carte">
        {chargement && !factures ? <Chargement /> : !factures?.length ? <EtatVide texte="Aucune facture pour le moment" /> : (
          <table className="tableau">
            <thead><tr><th>Mois</th><th className="droite">Séances</th><th className="droite">Heures</th><th className="droite">Taux horaire</th><th className="droite">Montant</th><th></th></tr></thead>
            <tbody>
              {factures.map((f) => (
                <tr key={f.id}>
                  <td><strong className="capitalise">{nomMois(f.mois, f.annee)}</strong></td>
                  <td className="droite">{f.nbSeances}</td>
                  <td className="droite">{heures(f.nbHeures)}</td>
                  <td className="droite">{montant(f.tauxHoraire)}</td>
                  <td className="droite"><strong>{montant(f.montant)}</strong></td>
                  <td className="actions"><button className="bouton-icone" title="Voir le détail" onClick={() => setDetail(f)}><Eye size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Modale titre="Détail de la facture" ouverte={detail !== null} onFermer={() => setDetail(null)} largeur="large">
        {detail && <DetailFacture facture={detail} />}
      </Modale>
    </>
  );
}
