import { Printer } from "lucide-react";
import type { Facture } from "../api/types";
import { dateCourte, heure, heures, montant, nomMois } from "../utils/format";

// Facture détaillée, imprimable (utilisée par la direction ET par le prof)
export default function DetailFacture({ facture }: { facture: Facture }) {
  const f = facture;
  return (
    <div className="facture zone-impression">
      <div className="facture-entete">
        <div>
          <h3>Facture de {nomMois(f.mois, f.annee)}</h3>
          <p>{f.professeur.prenom} {f.professeur.nom} · <span className="code">{f.professeur.matricule}</span></p>
        </div>
        <div className="facture-total">
          <span>Montant</span>
          <strong>{montant(f.montant)}</strong>
        </div>
      </div>

      <table className="tableau">
        <thead><tr><th>Date</th><th>Cours</th><th>Classe</th><th>Horaire</th><th>Pointé à</th><th className="droite">Heures</th></tr></thead>
        <tbody>
          {f.pointages.map((p) => (
            <tr key={p.id}>
              <td>{dateCourte(p.seance!.debut)}</td>
              <td>{p.seance!.cours!.intitule}</td>
              <td>{p.seance!.classe!.nom}</td>
              <td>{heure(p.seance!.debut)} – {heure(p.seance!.fin)}</td>
              <td>{heure(p.heurePointage)}</td>
              <td className="droite">{heures(p.seance!.dureeHeures)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan={5}>{f.nbSeances} séance(s) · {heures(f.nbHeures)} × {montant(f.tauxHoraire)} / h</td><td className="droite"><strong>{montant(f.montant)}</strong></td></tr>
        </tfoot>
      </table>
      <p className="secondaire petit-texte">Facture générée le {dateCourte(f.dateGeneration)} à {heure(f.dateGeneration)}.</p>

      <div className="modale-actions non-imprimable">
        <button className="bouton secondaire" onClick={() => window.print()}><Printer size={16} /> Imprimer</button>
      </div>
    </div>
  );
}
