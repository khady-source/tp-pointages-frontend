import type { StatutSeance } from "../api/types";

const LIBELLES: Record<StatutSeance, string> = {
  POINTEE: "Pointée",
  OUVERTE: "Pointage ouvert",
  A_VENIR: "À venir",
  NON_POINTEE: "Absence",
};

export default function BadgeStatut({ statut }: { statut: StatutSeance }) {
  return <span className={`badge-statut ${statut.toLowerCase()}`}>{LIBELLES[statut]}</span>;
}
