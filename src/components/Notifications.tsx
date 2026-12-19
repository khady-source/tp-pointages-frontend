import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

// Petites notifications en bas à droite ("toasts"), qui disparaissent seules.
type Notif = { id: number; type: "succes" | "erreur"; texte: string };
type Api = { succes: (texte: string) => void; erreur: (texte: string) => void };

const NotifContext = createContext<Api | null>(null);
let compteur = 0;

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifs, setNotifs] = useState<Notif[]>([]);

  const ajouter = useCallback((type: Notif["type"], texte: string) => {
    const id = ++compteur;
    setNotifs((n) => [...n, { id, type, texte }]);
    setTimeout(() => setNotifs((n) => n.filter((x) => x.id !== id)), type === "erreur" ? 6000 : 3500);
  }, []);

  const api: Api = {
    succes: (t) => ajouter("succes", t),
    erreur: (t) => ajouter("erreur", t),
  };

  return (
    <NotifContext.Provider value={api}>
      {children}
      <div className="notifications" role="status" aria-live="polite">
        {notifs.map((n) => (
          <div key={n.id} className={`notif ${n.type}`}>
            {n.type === "succes" ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            <span>{n.texte}</span>
          </div>
        ))}
      </div>
    </NotifContext.Provider>
  );
}

export function useNotifications() {
  const api = useContext(NotifContext);
  if (!api) throw new Error("useNotifications doit être utilisé dans <NotificationsProvider>");
  return api;
}
