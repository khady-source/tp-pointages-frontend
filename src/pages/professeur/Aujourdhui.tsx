import { useEffect } from "react";
import { Fingerprint, MapPin, Clock } from "lucide-react";
import { gql, messageErreur } from "../../api/client";
import type { Seance } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { useRequete } from "../../hooks/useRequete";
import { useNotifications } from "../../components/Notifications";
import PageEntete from "../../components/PageEntete";
import BadgeStatut from "../../components/BadgeStatut";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import EtatVide from "../../components/EtatVide";
import { aujourdhui, ecart, heure, jourLong } from "../../utils/format";

// Explication affichée sous chaque séance selon son statut
const AIDE = {
  A_VENIR: "Le pointage ouvre 30 minutes avant le début du cours.",
  OUVERTE: "Vous pouvez pointer maintenant.",
  NON_POINTEE: "Le pointage est fermé (plus de 30 minutes après le début).",
  POINTEE: "",
};

export default function Aujourdhui() {
  const { utilisateur } = useAuth();
  const notif = useNotifications();
  const jour = aujourdhui();

  const { donnees: seances, chargement, erreur, recharger } = useRequete(() =>
    gql<{ mesSeances: Seance[] }>(
      `query($du: String!, $au: String!) {
        mesSeances(du: $du, au: $au) {
          id debut fin dureeHeures statut
          cours { intitule } classe { nom }
          pointage { heurePointage ecartMinutes }
        }
      }`,
      { du: jour, au: jour }
    ).then((d) => d.mesSeances)
  );

  // Les statuts dépendent de l'heure : on rafraîchit toutes les 30 secondes
  useEffect(() => {
    const t = setInterval(recharger, 30_000);
    return () => clearInterval(t);
  }, [recharger]);

  async function pointer(s: Seance) {
    try {
      const d = await gql(`mutation($id: ID!) { pointer(seanceId: $id) { heurePointage ecartMinutes } }`, { id: s.id });
      notif.succes(`Pointage enregistré à ${heure(d.pointer.heurePointage)} (${ecart(d.pointer.ecartMinutes)})`);
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
    recharger();
  }

  const prenom = utilisateur?.professeur?.prenom ?? "";
  const nbPointees = seances?.filter((s) => s.statut === "POINTEE").length ?? 0;

  return (
    <>
      <PageEntete
        titre={`Bonjour ${prenom}`}
        sousTitre={`${jourLong(new Date())} · ${seances?.length ?? 0} cours aujourd'hui · ${nbPointees} pointé(s)`}
      />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}
      {chargement && !seances && <Chargement />}

      {seances && seances.length === 0 && (
        <div className="carte"><EtatVide texte="Vous n'avez pas de cours aujourd'hui." /></div>
      )}

      <div className="liste-seances">
        {seances?.map((s) => (
          <div key={s.id} className={`carte-seance ${s.statut.toLowerCase()}`}>
            <div className="carte-seance-heure">
              <strong>{heure(s.debut)}</strong>
              <span>{heure(s.fin)}</span>
            </div>
            <div className="carte-seance-info">
              <h3>{s.cours!.intitule}</h3>
              <p><MapPin size={14} /> {s.classe!.nom} <Clock size={14} /> {s.dureeHeures} h</p>
              <BadgeStatut statut={s.statut} />
              {s.pointage ? (
                <p className="secondaire">Pointé à {heure(s.pointage.heurePointage)} · {ecart(s.pointage.ecartMinutes)}</p>
              ) : (
                <p className="secondaire">{AIDE[s.statut]}</p>
              )}
            </div>
            <div className="carte-seance-action">
              {(s.statut === "OUVERTE" || s.statut === "A_VENIR") && (
                <button className="bouton pointer" disabled={s.statut !== "OUVERTE"} onClick={() => pointer(s)}>
                  <Fingerprint size={22} /> Pointer
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
