# Comprendre le code du frontend

Le frontend est une application **React** qui ne contient **aucune règle
métier** : il affiche les données et appelle l'API GraphQL (dépôt
`tp-pointages-backend`), qui vérifie tout : droits, fenêtre de pointage,
calcul des factures, suppression soft.

---

## 1. Démarrage et routes (`App.tsx`)

```
<BrowserRouter>                 navigation entre les pages (React Router)
  <AuthProvider>                qui est connecté ?
    <NotificationsProvider>     petits messages en bas à droite
      <ConfirmationProvider>    fenêtres « Êtes-vous sûr ? »
        <Routes> … </Routes>
```

- `/connexion` : page de connexion.
- `/direction/...` : protégé par `<RouteProtegee role="DIRECTION">`.
- `/professeur/...` : protégé par `<RouteProtegee role="PROFESSEUR">`.
- `/` envoie chacun vers son espace ; une adresse inconnue affiche la page 404.

`RouteProtegee` redirige vers la connexion si on n'est pas connecté, et vers
son propre espace si on n'a pas le bon rôle. C'est seulement de l'affichage :
**le backend refuse de toute façon** les actions interdites (« Accès refusé »).

`Layout` est la mise en page commune (menu à gauche, contenu à droite). Le menu
dépend du rôle. `<Outlet />` affiche la page de la route en cours.

---

## 2. Connexion (`auth/AuthContext.tsx`)

1. `connexion(identifiant, motDePasse)` appelle la mutation `connexion`.
2. Le **jeton** reçu est gardé dans le `localStorage` (il survit à un
   rafraîchissement de la page).
3. Au démarrage, s'il y a un jeton, on demande `moi` à l'API pour savoir qui
   est connecté. Un jeton expiré est effacé.
4. Si l'API répond `UNAUTHENTICATED` pendant l'utilisation (jeton expiré),
   `api/client.ts` envoie l'événement `session-expiree` et l'utilisateur est
   déconnecté.

`useAuth()` donne accès à tout ça depuis n'importe quelle page.

---

## 3. Appeler l'API (`api/client.ts`)

```ts
const d = await gql(`mutation($id: ID!) { pointer(seanceId: $id) { heurePointage } }`, { id });
```
- `gql()` envoie un `POST /graphql` avec l'en-tête `Authorization: Bearer <jeton>`.
- En cas d'erreur, elle lève une `ErreurApi` avec le message et le code de
  l'API. Les pages affichent ce message (ex. « Pointage refusé : trop tard »).
- Les valeurs passent toujours dans les **variables** (`$id`), jamais collées
  dans le texte de la requête.
- `vite.config.ts` redirige `/graphql` vers l'API (port 4000), ce qui évite les
  problèmes de CORS.

---

## 4. Le modèle d'une page

Toutes les pages suivent le même schéma :

```tsx
const { donnees, chargement, erreur, recharger } = useRequete(() => gql(`{ ... }`));
```
- `useRequete` (dans `hooks/`) charge les données à l'ouverture de la page,
  gère « Chargement… » et les erreurs (avec un bouton « Réessayer »).
- Les formulaires s'ouvrent dans une **modale**. Après une création ou une
  modification, on appelle `recharger()`.
- Succès ou erreur : une **notification** (`useNotifications`).
- Avant une suppression : `await confirmer({...})` ouvre une fenêtre de
  confirmation (`useConfirmation`), au lieu du `window.confirm` du navigateur.

**Réutilisation** : Cours et Classes utilisent le même composant
`GestionSimple`, qui reçoit seulement une configuration (champs, requêtes,
textes). `DetailFacture` sert à la fois à la direction et au prof.

---

## 5. Espace professeur

- **Aujourd'hui** : `mesSeances(du, au)` pour la date du jour. Chaque séance
  affiche son **statut** calculé par l'API (`A_VENIR`, `OUVERTE`, `POINTEE`,
  `NON_POINTEE`). Le bouton « Pointer » n'est actif que si le pointage est
  ouvert. La page se rafraîchit toutes les 30 secondes, car le statut dépend
  de l'heure.
- Le prof n'envoie **que l'id de la séance** : l'API sait qui il est grâce au
  jeton, et prend sa propre heure.
- **Mon planning** : la semaine du lundi au dimanche, avec navigation.
- **Mes pointages** et **Mes factures** : historiques, avec la facture imprimable.

## 6. Espace direction

- **Tableau de bord** : une seule requête `tableauDeBord` ramène tous les chiffres.
- **Professeurs** : création avec mot de passe (le compte est créé avec le
  prof), modification, changement de mot de passe, suppression.
- **Affectations et séances** : on peut répéter une séance sur plusieurs semaines.
- **Pointages** : deux onglets, pointages et absences du mois ; un pointage
  peut être annulé.
- **Facturation** : génération pour tous les profs du mois, détail, impression
  (une règle `@media print` dans `style.css` n'imprime que la facture).

---

## 7. Design (`style.css`)

- Couleurs et tailles dans des **variables CSS** (`:root { --primaire: … }`) :
  on change le thème à un seul endroit.
- Composants visuels réutilisés : cartes, boutons, badges de statut, tableaux.
- **Responsive** : sous 860 px de large, le menu passe en haut de l'écran.
- Accessibilité : vrais `<label>` sur les champs, `aria-label` sur les boutons
  icônes, fermeture des modales avec Échap.

---

## 8. Questions possibles du prof

**Pourquoi séparer le back et le front ?** Le back contient les règles et la
base ; le front n'est qu'un affichage. Une appli mobile pourrait utiliser la
même API sans rien changer au back.

**Si quelqu'un modifie le code du front pour afficher le menu direction ?**
Il verra les pages, mais chaque requête sera refusée par l'API (« Accès
refusé ») : la sécurité est côté serveur.

**Où est stocké le jeton ?** Dans le `localStorage`. Il expire au bout de 8 h,
et la déconnexion l'efface.

**Pourquoi GraphQL ?** Chaque page demande exactement les champs qu'elle
affiche, en une seule requête (ex. une facture avec le prof et le détail des
pointages).
