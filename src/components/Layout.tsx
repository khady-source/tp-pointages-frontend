import { NavLink, Outlet, useNavigate } from "react-router";
import {
  LayoutDashboard, Users, BookOpen, School, CalendarRange, ClipboardCheck,
  Receipt, Settings, CalendarDays, History, FileText, KeyRound, LogOut, Clock,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "../auth/AuthContext";

type Lien = { vers: string; libelle: string; icone: ReactNode; exact?: boolean };

const MENU_DIRECTION: { titre: string; liens: Lien[] }[] = [
  { titre: "Suivi", liens: [
    { vers: "/direction", libelle: "Tableau de bord", icone: <LayoutDashboard size={18} />, exact: true },
    { vers: "/direction/pointages", libelle: "Pointages", icone: <ClipboardCheck size={18} /> },
    { vers: "/direction/facturation", libelle: "Facturation", icone: <Receipt size={18} /> },
  ]},
  { titre: "Gestion", liens: [
    { vers: "/direction/professeurs", libelle: "Professeurs", icone: <Users size={18} /> },
    { vers: "/direction/cours", libelle: "Cours", icone: <BookOpen size={18} /> },
    { vers: "/direction/classes", libelle: "Classes", icone: <School size={18} /> },
    { vers: "/direction/affectations", libelle: "Affectations et séances", icone: <CalendarRange size={18} /> },
  ]},
  { titre: "Administration", liens: [
    { vers: "/direction/parametres", libelle: "Paramétrage", icone: <Settings size={18} /> },
    { vers: "/direction/compte", libelle: "Mon compte", icone: <KeyRound size={18} /> },
  ]},
];

const MENU_PROFESSEUR: { titre: string; liens: Lien[] }[] = [
  { titre: "Mon espace", liens: [
    { vers: "/professeur", libelle: "Aujourd'hui", icone: <Clock size={18} />, exact: true },
    { vers: "/professeur/planning", libelle: "Mon planning", icone: <CalendarDays size={18} /> },
    { vers: "/professeur/pointages", libelle: "Mes pointages", icone: <History size={18} /> },
    { vers: "/professeur/factures", libelle: "Mes factures", icone: <FileText size={18} /> },
    { vers: "/professeur/compte", libelle: "Mon compte", icone: <KeyRound size={18} /> },
  ]},
];

// Mise en page commune : menu à gauche, contenu à droite.
export default function Layout() {
  const { utilisateur, deconnexion } = useAuth();
  const naviguer = useNavigate();
  if (!utilisateur) return null;

  const menu = utilisateur.role === "DIRECTION" ? MENU_DIRECTION : MENU_PROFESSEUR;
  const nom = utilisateur.professeur
    ? `${utilisateur.professeur.prenom} ${utilisateur.professeur.nom}`
    : "Direction";
  const initiales = utilisateur.professeur
    ? utilisateur.professeur.prenom[0] + utilisateur.professeur.nom[0]
    : "D";

  function seDeconnecter() {
    deconnexion();
    naviguer("/connexion");
  }

  return (
    <div className="layout">
      <aside className="barre-laterale">
        <div className="logo">
          <ClipboardCheck size={26} />
          <div>
            <strong>Pointages</strong>
            <span>{utilisateur.role === "DIRECTION" ? "Espace direction" : "Espace professeur"}</span>
          </div>
        </div>

        <nav>
          {menu.map((groupe) => (
            <div key={groupe.titre} className="menu-groupe">
              <div className="menu-titre">{groupe.titre}</div>
              {groupe.liens.map((l) => (
                <NavLink key={l.vers} to={l.vers} end={l.exact} className="menu-lien">
                  {l.icone}
                  {l.libelle}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="profil">
          <div className="avatar">{initiales}</div>
          <div className="profil-texte">
            <strong>{nom}</strong>
            <span>{utilisateur.identifiant}</span>
          </div>
          <button className="bouton-icone clair" onClick={seDeconnecter} title="Se déconnecter" aria-label="Se déconnecter">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="contenu">
        <Outlet />
      </main>
    </div>
  );
}
