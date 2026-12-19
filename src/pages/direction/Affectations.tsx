import { useState } from "react";
import { Plus, Trash2, CalendarPlus } from "lucide-react";
import { gql, messageErreur } from "../../api/client";
import type { Affectation, Classe, Cours, Professeur } from "../../api/types";
import { useRequete } from "../../hooks/useRequete";
import { useNotifications } from "../../components/Notifications";
import { useConfirmation } from "../../components/Confirmation";
import PageEntete from "../../components/PageEntete";
import Modale from "../../components/Modale";
import Chargement from "../../components/Chargement";
import MessageErreur from "../../components/MessageErreur";
import EtatVide from "../../components/EtatVide";
import BadgeStatut from "../../components/BadgeStatut";
import { aujourdhui, ajouterJours, dateCourte, heure, isoJour, jourLong, versDate } from "../../utils/format";

type Listes = { affectations: Affectation[]; professeurs: Professeur[]; listeCours: Cours[]; classes: Classe[] };

const REQUETE = `{
  affectations {
    id
    professeur { id matricule nom prenom }
    cours { id code intitule }
    classe { id nom }
    seances { id debut fin dureeHeures statut pointage { heurePointage } }
  }
  professeurs { id matricule nom prenom }
  listeCours { id code intitule }
  classes { id nom }
}`;

export default function Affectations() {
  const notif = useNotifications();
  const confirmer = useConfirmation();
  const { donnees, chargement, erreur, recharger } = useRequete(() => gql<Listes>(REQUETE));
  const [filtreProf, setFiltreProf] = useState("");
  const [nouvelle, setNouvelle] = useState<{ professeurId: string; coursId: string; classeId: string } | null>(null);
  const [erreurForm, setErreurForm] = useState<string | null>(null);
  const [selection, setSelection] = useState<string | null>(null); // id de l'affectation dont on gère les séances
  const [seance, setSeance] = useState({ date: aujourdhui(), debut: "08:00", fin: "10:00", semaines: 1 });

  async function creerAffectation(e: React.FormEvent) {
    e.preventDefault();
    try {
      await gql(`mutation($input: CreerAffectationInput!) { creerAffectation(input: $input) { id } }`, { input: nouvelle });
      notif.succes("Affectation créée");
      setNouvelle(null);
      recharger();
    } catch (err) {
      setErreurForm(messageErreur(err));
    }
  }

  async function supprimerAffectation(a: Affectation) {
    const ok = await confirmer({
      titre: "Supprimer l'affectation",
      message: `${a.professeur.prenom} ${a.professeur.nom} · ${a.cours.intitule} · ${a.classe.nom}. Les séances non pointées seront aussi supprimées.`,
    });
    if (!ok) return;
    try {
      await gql(`mutation($id: ID!) { supprimerAffectation(id: $id) }`, { id: a.id });
      notif.succes("Affectation supprimée");
      recharger();
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
  }

  // Ajoute la séance, et la répète chaque semaine si demandé
  async function ajouterSeances(e: React.FormEvent) {
    e.preventDefault();
    const premierJour = new Date(seance.date + "T00:00");
    let creees = 0;
    try {
      for (let i = 0; i < seance.semaines; i++) {
        const jour = isoJour(ajouterJours(premierJour, 7 * i));
        await gql(`mutation($input: SeanceInput!) { creerSeance(input: $input) { id } }`, {
          input: { affectationId: selection, debut: `${jour}T${seance.debut}`, fin: `${jour}T${seance.fin}` },
        });
        creees++;
      }
      notif.succes(creees > 1 ? `${creees} séances ajoutées` : "Séance ajoutée");
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
    recharger();
  }

  async function supprimerSeance(id: string) {
    const ok = await confirmer({ titre: "Supprimer la séance", message: "Cette séance sera retirée du planning." });
    if (!ok) return;
    try {
      await gql(`mutation($id: ID!) { supprimerSeance(id: $id) }`, { id });
      notif.succes("Séance supprimée");
      recharger();
    } catch (err) {
      notif.erreur(messageErreur(err));
    }
  }

  const affectations = (donnees?.affectations ?? []).filter((a) => !filtreProf || a.professeur.id === filtreProf);
  const choisie = donnees?.affectations.find((a) => a.id === selection);

  return (
    <>
      <PageEntete
        titre="Affectations et séances"
        sousTitre="Une affectation relie un professeur, un cours et une classe. On y planifie ensuite les séances."
        actions={
          <button className="bouton principal" onClick={() => { setErreurForm(null); setNouvelle({ professeurId: "", coursId: "", classeId: "" }); }}>
            <Plus size={18} /> Nouvelle affectation
          </button>
        }
      />
      {erreur && <MessageErreur texte={erreur} onReessayer={recharger} />}

      <div className="carte">
        <div className="barre-outils">
          <select value={filtreProf} onChange={(e) => setFiltreProf(e.target.value)}>
            <option value="">Tous les professeurs</option>
            {donnees?.professeurs.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom} ({p.matricule})</option>)}
          </select>
          <span className="compteur">{affectations.length} affectation(s)</span>
        </div>

        {chargement && !donnees ? <Chargement /> : affectations.length === 0 ? (
          <EtatVide texte="Aucune affectation" />
        ) : (
          <table className="tableau">
            <thead>
              <tr><th>Professeur</th><th>Cours</th><th>Classe</th><th>Séances</th><th></th></tr>
            </thead>
            <tbody>
              {affectations.map((a) => {
                const pointees = a.seances.filter((s) => s.statut === "POINTEE").length;
                return (
                  <tr key={a.id}>
                    <td><strong>{a.professeur.prenom} {a.professeur.nom}</strong> <span className="code">{a.professeur.matricule}</span></td>
                    <td>{a.cours.intitule} <span className="secondaire">({a.cours.code})</span></td>
                    <td>{a.classe.nom}</td>
                    <td className="secondaire">{a.seances.length} prévue(s) · {pointees} pointée(s)</td>
                    <td className="actions">
                      <button className="bouton secondaire petit" onClick={() => setSelection(a.id)}><CalendarPlus size={16} /> Séances</button>
                      <button className="bouton-icone danger" title="Supprimer" onClick={() => supprimerAffectation(a)}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Nouvelle affectation */}
      <Modale titre="Nouvelle affectation" ouverte={nouvelle !== null} onFermer={() => setNouvelle(null)}>
        {nouvelle && donnees && (
          <form className="formulaire-vertical" onSubmit={creerAffectation}>
            {erreurForm && <MessageErreur texte={erreurForm} />}
            <label className="champ"><span>Professeur *</span>
              <select required value={nouvelle.professeurId} onChange={(e) => setNouvelle({ ...nouvelle, professeurId: e.target.value })}>
                <option value="">Choisir…</option>
                {donnees.professeurs.map((p) => <option key={p.id} value={p.id}>{p.prenom} {p.nom} ({p.matricule})</option>)}
              </select>
            </label>
            <label className="champ"><span>Cours *</span>
              <select required value={nouvelle.coursId} onChange={(e) => setNouvelle({ ...nouvelle, coursId: e.target.value })}>
                <option value="">Choisir…</option>
                {donnees.listeCours.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.intitule}</option>)}
              </select>
            </label>
            <label className="champ"><span>Classe *</span>
              <select required value={nouvelle.classeId} onChange={(e) => setNouvelle({ ...nouvelle, classeId: e.target.value })}>
                <option value="">Choisir…</option>
                {donnees.classes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
            </label>
            <div className="modale-actions">
              <button type="button" className="bouton secondaire" onClick={() => setNouvelle(null)}>Annuler</button>
              <button className="bouton principal">Créer</button>
            </div>
          </form>
        )}
      </Modale>

      {/* Séances d'une affectation */}
      <Modale titre="Séances" ouverte={!!choisie} onFermer={() => setSelection(null)} largeur="large">
        {choisie && (
          <>
            <p className="sous-titre-modale">
              <strong>{choisie.cours.intitule}</strong> · {choisie.classe.nom} · {choisie.professeur.prenom} {choisie.professeur.nom}
            </p>
            <form className="formulaire-ligne" onSubmit={ajouterSeances}>
              <label className="champ"><span>Date</span><input type="date" required value={seance.date} onChange={(e) => setSeance({ ...seance, date: e.target.value })} /></label>
              <label className="champ"><span>Début</span><input type="time" required value={seance.debut} onChange={(e) => setSeance({ ...seance, debut: e.target.value })} /></label>
              <label className="champ"><span>Fin</span><input type="time" required value={seance.fin} onChange={(e) => setSeance({ ...seance, fin: e.target.value })} /></label>
              <label className="champ"><span>Répéter (semaines)</span><input type="number" min={1} max={20} value={seance.semaines} onChange={(e) => setSeance({ ...seance, semaines: Number(e.target.value) || 1 })} /></label>
              <button className="bouton principal"><Plus size={16} /> Ajouter</button>
            </form>

            {choisie.seances.length === 0 ? <EtatVide texte="Aucune séance planifiée" /> : (
              <table className="tableau">
                <thead><tr><th>Date</th><th>Horaire</th><th>Durée</th><th>Statut</th><th></th></tr></thead>
                <tbody>
                  {choisie.seances.map((s) => (
                    <tr key={s.id}>
                      <td>{jourLong(versDate(s.debut))} <span className="secondaire">{dateCourte(s.debut)}</span></td>
                      <td className="nowrap">{heure(s.debut)} – {heure(s.fin)}</td>
                      <td>{s.dureeHeures} h</td>
                      <td><BadgeStatut statut={s.statut} />{s.pointage && <span className="secondaire"> à {heure(s.pointage.heurePointage)}</span>}</td>
                      <td className="actions">
                        {s.statut !== "POINTEE" && (
                          <button className="bouton-icone danger" title="Supprimer" onClick={() => supprimerSeance(s.id)}><Trash2 size={16} /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </Modale>
    </>
  );
}
