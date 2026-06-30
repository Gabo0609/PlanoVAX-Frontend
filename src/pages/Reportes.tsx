export default function Reportes() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Reportes Semanales</h2>
        <p className="text-sm text-slate-500">
          Resumen semanal con PCC, actividades, restricciones, rendimiento y
          exportación.
        </p>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="flex gap-3">
          <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            Exportar PDF
          </button>
          <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium">
            Exportar Excel
          </button>
        </div>
      </div>
    </section>
  );
}