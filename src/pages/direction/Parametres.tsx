import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { gql, messageErreur } from "../../api/client";
import type { Parametre } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import { useNotifications } from "../../components/Notifications";
import PageEntete from "../../components/PageEntete";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import { DEVISE } from "../../utils/format";

// Libellés lisibles pour les paramètres connus
const LIBELLES: Record<string, { titre: string; unite: string }> = {
  TAUX_HORAIRE: { titre: "Montant d'une heure de cours", unite: DEVISE },
  FENETRE_POINTAGE_MIN: { titre: "Fenêtre de pointage", unite: "minutes avant et après le début" },
};

export default function Parametres() {
  const notif = useNotifications();
  const { donnees, chargement, erreur, recharger } = useRequete(() =>
    gql<{ parametres: Parametre[] }>(`{ parametres { id cle valeur description } }`).then((d) => d.parametres)
  );
  const [valeurs, setValeurs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (donnees) setValeurs(Object.fromEntries(donnees.map((p) => [p.cle, p.valeur])));
  }, [donnees]);

  async function enregistrer(cle: string) {
    const valeur = valeurs[cle];
    if (valeur.trim() === "" || isNaN(Number(valeur)) || Number(valeur) < 0) {
      notif.erreur("La valeur doit être un nombre positif");
      return;
    }
    try {
      await gql(`mutation($cle: String!, $valeur: String!) { modifierParametre(cle: $cle, valeur: $valeur) { cle } }`, { cle, valeur });
      notif.succes("Paramètre enregistré");
      recharger();
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
  }

  return (
    <>
      <PageEntete titre="Paramétrage" sousTitre="Règles de calcul de l'application. Une modification s'applique tout de suite." />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}
      {chargement && !donnees && <Chargement />}

      <div className="grille-parametres">
        {donnees?.map((p) => {
          const info = LIBELLES[p.cle] ?? { titre: p.cle, unite: "" };
          const modifie = valeurs[p.cle] !== p.valeur;
          return (
            <form key={p.id} className="carte parametre" onSubmit={(e) => { e.preventDefault(); enregistrer(p.cle); }}>
              <h2>{info.titre}</h2>
              <p className="secondaire">{p.description}</p>
              <div className="parametre-saisie">
                <input type="number" min={0} value={valeurs[p.cle] ?? ""} onChange={(e) => setValeurs({ ...valeurs, [p.cle]: e.target.value })} />
                <span>{info.unite}</span>
              </div>
              <div className="parametre-pied">
                <span className="code">{p.cle}</span>
                <button className="bouton principal petit" disabled={!modifie}><Save size={16} /> Enregistrer</button>
              </div>
            </form>
          );
        })}
      </div>
    </>
  );
}
