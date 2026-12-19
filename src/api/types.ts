// Types des données renvoyées par l'API (mêmes noms que le schéma GraphQL)

export type Role = "DIRECTION" | "PROFESSEUR";
export type StatutSeance = "POINTEE" | "A_VENIR" | "OUVERTE" | "NON_POINTEE";

export type Professeur = {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  email?: string | null;
  telephone?: string | null;
  derniereConnexion?: string | null;
};
export type Classe = { id: string; nom: string; niveau?: string | null };
export type Cours = { id: string; code: string; intitule: string };

export type Pointage = {
  id: string;
  heurePointage: string;
  ecartMinutes: number;
  professeur?: Professeur;
  seance?: Seance;
};

export type Seance = {
  id: string;
  debut: string;
  fin: string;
  dureeHeures: number;
  statut: StatutSeance;
  pointage?: Pointage | null;
  professeur?: Professeur;
  cours?: Cours;
  classe?: Classe;
};

export type Affectation = {
  id: string;
  professeur: Professeur;
  cours: Cours;
  classe: Classe;
  seances: Seance[];
};

export type Facture = {
  id: string;
  annee: number;
  mois: number;
  nbSeances: number;
  nbHeures: number;
  tauxHoraire: number;
  montant: number;
  dateGeneration: string;
  professeur: Professeur;
  pointages: Pointage[];
};

export type Parametre = { id: string; cle: string; valeur: string; description?: string | null };

export type Utilisateur = {
  id: string;
  identifiant: string;
  role: Role;
  professeur?: Professeur | null;
};
