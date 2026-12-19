import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export default function EtatVide({ texte, action }: { texte: string; action?: ReactNode }) {
  return (
    <div className="etat-vide">
      <Inbox size={36} strokeWidth={1.5} />
      <p>{texte}</p>
      {action}
    </div>
  );
}
