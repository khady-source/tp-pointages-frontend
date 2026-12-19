import { AlertCircle } from "lucide-react";

export default function MessageErreur({ texte, onReessayer }: { texte: string; onReessayer?: () => void }) {
  return (
    <div className="message-erreur">
      <AlertCircle size={18} />
      <span>{texte}</span>
      {onReessayer && (
        <button className="bouton lien" onClick={onReessayer}>
          Réessayer
        </button>
      )}
    </div>
  );
}
