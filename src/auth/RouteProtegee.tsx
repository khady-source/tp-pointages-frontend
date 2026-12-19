import { Navigate, Outlet } from "react-router";
import { useAuth, accueilDuRole } from "./AuthContext";
import type { Role } from "../api/types";
import Chargement from "../components/Chargement";

// Protège un groupe de pages : il faut être connecté ET avoir le bon rôle.
// (Le backend vérifie aussi les droits : ceci sert seulement à l'affichage.)
export default function RouteProtegee({ role }: { role: Role }) {
  const { utilisateur, chargement } = useAuth();
  if (chargement) return <Chargement plein />;
  if (!utilisateur) return <Navigate to="/connexion" replace />;
  if (utilisateur.role !== role) return <Navigate to={accueilDuRole(utilisateur)} replace />;
  return <Outlet />;
}
