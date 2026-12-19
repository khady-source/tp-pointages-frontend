import { Link } from "react-router";

export default function PageIntrouvable() {
  return (
    <div className="page-introuvable">
      <h1>404</h1>
      <p>Cette page n'existe pas.</p>
      <Link to="/" className="bouton principal">Retour à l'accueil</Link>
    </div>
  );
}
