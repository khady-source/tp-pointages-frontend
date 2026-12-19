// Champs demandés pour une facture (partagés entre l'espace direction et l'espace prof)
export const CHAMPS_FACTURE = `
  id annee mois nbSeances nbHeures tauxHoraire montant dateGeneration
  professeur { id matricule nom prenom }
  pointages { id heurePointage seance { debut fin dureeHeures cours { intitule } classe { nom } } }
`;
