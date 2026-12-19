import GestionSimple, { type ConfigGestion } from "../../components/GestionSimple";

const config: ConfigGestion = {
  titre: "Cours",
  sousTitre: "Les matières enseignées. Le code d'un cours est unique.",
  nomElement: "cours",
  champs: [
    { nom: "code", libelle: "Code", obligatoire: true, placeholder: "BD101", code: true },
    { nom: "intitule", libelle: "Intitulé", obligatoire: true, placeholder: "Bases de données" },
  ],
  requeteListe: `{ listeCours { id code intitule } }`,
  cleListe: "listeCours",
  mutationCreer: `mutation($input: CoursInput!) { creerCours(input: $input) { id } }`,
  mutationModifier: `mutation($id: ID!, $input: CoursInput!) { modifierCours(id: $id, input: $input) { id } }`,
  mutationSupprimer: `mutation($id: ID!) { supprimerCours(id: $id) }`,
  libelle: (c) => `${c.code} ${c.intitule}`,
};

export default function Cours() {
  return <GestionSimple config={config} />;
}
