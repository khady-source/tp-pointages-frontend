export default function Chargement({ plein = false }: { plein?: boolean }) {
  return (
    <div className={plein ? "chargement plein" : "chargement"}>
      <span className="spinner" aria-hidden />
      Chargement…
    </div>
  );
}
