import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { AuthProvider, useAuth, accueilDuRole } from "./auth/AuthContext";
import RouteProtegee from "./auth/RouteProtegee";
import { NotificationsProvider } from "./components/Notifications";
import { ConfirmationProvider } from "./components/Confirmation";
import Layout from "./components/Layout";
import Chargement from "./components/Chargement";

import Connexion from "./pages/Connexion";
import MonCompte from "./pages/MonCompte";
import PageIntrouvable from "./pages/PageIntrouvable";
import TableauDeBord from "./pages/direction/TableauDeBord";
import Professeurs from "./pages/direction/Professeurs";
import Cours from "./pages/direction/Cours";
import Classes from "./pages/direction/Classes";
import Affectations from "./pages/direction/Affectations";
import Pointages from "./pages/direction/Pointages";
import Facturation from "./pages/direction/Facturation";
import Parametres from "./pages/direction/Parametres";
import Aujourdhui from "./pages/professeur/Aujourdhui";
import Planning from "./pages/professeur/Planning";
import MesPointages from "./pages/professeur/MesPointages";
import MesFactures from "./pages/professeur/MesFactures";

// "/" : on envoie chacun vers son espace (ou vers la connexion)
function Accueil() {
  const { utilisateur, chargement } = useAuth();
  if (chargement) return <Chargement plein />;
  return <Navigate to={utilisateur ? accueilDuRole(utilisateur) : "/connexion"} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationsProvider>
          <ConfirmationProvider>
            <Routes>
              <Route path="/" element={<Accueil />} />
              <Route path="/connexion" element={<Connexion />} />

              {/* Espace direction */}
              <Route element={<RouteProtegee role="DIRECTION" />}>
                <Route path="/direction" element={<Layout />}>
                  <Route index element={<TableauDeBord />} />
                  <Route path="pointages" element={<Pointages />} />
                  <Route path="facturation" element={<Facturation />} />
                  <Route path="professeurs" element={<Professeurs />} />
                  <Route path="cours" element={<Cours />} />
                  <Route path="classes" element={<Classes />} />
                  <Route path="affectations" element={<Affectations />} />
                  <Route path="parametres" element={<Parametres />} />
                  <Route path="compte" element={<MonCompte />} />
                </Route>
              </Route>

              {/* Espace professeur */}
              <Route element={<RouteProtegee role="PROFESSEUR" />}>
                <Route path="/professeur" element={<Layout />}>
                  <Route index element={<Aujourdhui />} />
                  <Route path="planning" element={<Planning />} />
                  <Route path="pointages" element={<MesPointages />} />
                  <Route path="factures" element={<MesFactures />} />
                  <Route path="compte" element={<MonCompte />} />
                </Route>
              </Route>

              <Route path="*" element={<PageIntrouvable />} />
            </Routes>
          </ConfirmationProvider>
        </NotificationsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
