import GestionSimple, { type ConfigGestion } from "../../components/GestionSimple";

const config: ConfigGestion = {
  titre: "Classes",
  sousTitre: "Les classes de l'établissement.",
  nomElement: "classe",
  champs: [
    { nom: "nom", libelle: "Nom", obligatoire: true, placeholder: "L2 Informatique A" },
    { nom: "niveau", libelle: "Niveau", placeholder: "Licence 2" },
  ],
  requeteListe: `{ classes { id nom niveau } }`,
  cleListe: "classes",
  mutationCreer: `mutation($input: ClasseInput!) { creerClasse(input: $input) { id } }`,
  mutationModifier: `mutation($id: ID!, $input: ClasseInput!) { modifierClasse(id: $id, input: $input) { id } }`,
  mutationSupprimer: `mutation($id: ID!) { supprimerClasse(id: $id) }`,
  libelle: (c) => `Classe ${c.nom}`,
};

export default function Classes() {
  return <GestionSimple config={config} />;
}
