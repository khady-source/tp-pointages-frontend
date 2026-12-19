import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { gql } from "../../api/client";
import type { Seance } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import PageEntete from "../../components/PageEntete";
import BadgeStatut from "../../components/BadgeStatut";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import { ajouterJours, aujourdhui, dateCourte, heure, isoJour, jourLong, lundiDe } from "../../utils/format";

export default function Planning() {
  const [lundi, setLundi] = useState(lundiDe(new Date()));
  const dimanche = ajouterJours(lundi, 6);

  const { donnees: seances, chargement, erreur, recharger } = useRequete(
    () =>
      gql<{ mesSeances: Seance[] }>(
        `query($du: String!, $au: String!) {
          mesSeances(du: $du, au: $au) { id debut fin dureeHeures statut cours { intitule } classe { nom } }
        }`,
        { du: isoJour(lundi), au: isoJour(dimanche) }
      ).then((d) => d.mesSeances),
    [lundi.getTime()]
  );

  const jours = Array.from({ length: 7 }, (_, i) => ajouterJours(lundi, i));
  const totalHeures = (seances ?? []).reduce((s, x) => s + x.dureeHeures, 0);

  return (
    <>
      <PageEntete
        titre="Mon planning"
        sousTitre={`Semaine du ${dateCourte(isoJour(lundi) + " ")} au ${dateCourte(isoJour(dimanche) + " ")} · ${seances?.length ?? 0} séance(s) · ${totalHeures} h`}
        actions={
          <div className="selecteur-mois">
            <button className="bouton-icone" onClick={() => setLundi(ajouterJours(lundi, -7))} aria-label="Semaine précédente"><ChevronLeft size={18} /></button>
            <button className="bouton secondaire petit" onClick={() => setLundi(lundiDe(new Date()))}>Cette semaine</button>
            <button className="bouton-icone" onClick={() => setLundi(ajouterJours(lundi, 7))} aria-label="Semaine suivante"><ChevronRight size={18} /></button>
          </div>
        }
      />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}
      {chargement && !seances ? <Chargement /> : (
        <div className="semaine">
          {jours.map((j) => {
            const iso = isoJour(j);
            const duJour = (seances ?? []).filter((s) => s.debut.startsWith(iso));
            return (
              <div key={iso} className={`jour ${iso === aujourdhui() ? "aujourdhui" : ""}`}>
                <div className="jour-titre">{jourLong(j)}</div>
                {duJour.length === 0 ? <div className="jour-vide">—</div> : duJour.map((s) => (
                  <div key={s.id} className={`creneau ${s.statut.toLowerCase()}`}>
                    <strong>{heure(s.debut)} – {heure(s.fin)}</strong>
                    <span>{s.cours!.intitule}</span>
                    <span className="secondaire">{s.classe!.nom}</span>
                    <BadgeStatut statut={s.statut} />
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
