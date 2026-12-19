// Client GraphQL : envoie une requête à l'API, avec le jeton de connexion.

const CLE_JETON = "pointages.jeton";

export const jetonStocke = {
  lire: () => localStorage.getItem(CLE_JETON),
  ecrire: (jeton: string) => localStorage.setItem(CLE_JETON, jeton),
  effacer: () => localStorage.removeItem(CLE_JETON),
};

// Erreur renvoyée par l'API, avec son code (BAD_USER_INPUT, FORBIDDEN…)
export class ErreurApi extends Error {
  constructor(message: string, public code: string) {
    super(message);
  }
}

// Événement envoyé quand la session a expiré : l'AuthContext déconnecte l'utilisateur.
export const EVENEMENT_SESSION_EXPIREE = "session-expiree";

export async function gql<T = any>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const jeton = jetonStocke.lire();
  let reponse: Response;
  try {
    reponse = await fetch("/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch {
    throw new ErreurApi("Serveur injoignable. Le backend est-il lancé ?", "RESEAU");
  }

  let json: any;
  try {
    json = await reponse.json();
  } catch {
    throw new ErreurApi("Serveur injoignable. Le backend est-il lancé ?", "RESEAU");
  }

  if (json.errors?.length) {
    const { message, extensions } = json.errors[0];
    const code = extensions?.code ?? "ERREUR";
    if (code === "UNAUTHENTICATED") window.dispatchEvent(new Event(EVENEMENT_SESSION_EXPIREE));
    throw new ErreurApi(message, code);
  }
  return json.data as T;
}

// Message lisible à partir de n'importe quelle erreur
export const messageErreur = (e: unknown) => (e instanceof Error ? e.message : "Erreur inattendue");
