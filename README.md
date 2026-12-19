# TP gestion des pointages : frontend

Interface web **React** (Vite, TypeScript, React Router) avec **deux espaces** :

- **Direction** : tableau de bord, pointages et absences, facturation,
  gestion des professeurs (et de leurs comptes), cours, classes, affectations
  et séances, paramétrage.
- **Professeur** : cours du jour avec bouton **Pointer**, planning de la
  semaine, historique des pointages, factures.

Elle utilise l'API GraphQL du dépôt **tp-pointages-backend**, qui doit être lancée.

![Espace direction](capture-direction.png)
![Espace professeur](capture-professeur.png)

## Lancer l'interface (Windows PowerShell)

1. Lancer d'abord le backend (voir son README) : http://localhost:4000 doit répondre.
2. Dans ce dépôt :

```powershell
npm install
npm run dev      # http://localhost:5173
```

Si l'API tourne ailleurs : copier `.env.example` en `.env` et changer `API_URL`.

Comptes : `direction` / `Direction2026!` ; profs de démo `PROF-0001` à
`PROF-0004` / `Prof2026!` (après `npm run db:demo` côté backend).

## Scénario de démo

1. Se connecter en **direction** : tableau de bord (présence, absences, retards, montant du mois).
2. **Professeurs** : créer un prof avec un mot de passe, il reçoit son matricule.
3. **Affectations et séances** : affecter le prof à un cours et une classe,
   puis « Séances » et ajouter une séance aujourd'hui qui commence dans ~10 min.
4. Se déconnecter, puis se connecter avec le **matricule** du prof.
5. **Aujourd'hui** : cliquer sur « Pointer » (accepté), et voir qu'une séance
   plus tard dans la journée n'est pas encore ouverte.
6. Revenir en direction : **Pointages**, puis **Facturation** (« Générer les factures », « Détail », « Imprimer »).

## Structure

```
src/
  main.tsx, App.tsx      démarrage et routes (une route par page)
  api/client.ts          fonction gql() : appelle l'API avec le jeton
  api/types.ts           types des données
  auth/AuthContext.tsx   utilisateur connecté, connexion, déconnexion
  auth/RouteProtegee.tsx accès aux pages selon le rôle
  components/            mise en page, modales, notifications, badges…
  hooks/useRequete.ts    chargement des données (chargement / erreur / recharger)
  pages/Connexion.tsx, MonCompte.tsx
  pages/direction/       pages de la direction
  pages/professeur/      pages du professeur
  utils/format.ts        dates, heures, montants
  style.css              le design (couleurs dans :root)
```

Explications détaillées : **COMPRENDRE-LE-CODE.md**.
