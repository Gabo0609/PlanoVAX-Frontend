export default function Rendimiento() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Rendimiento Cuadrillas</h2>
        <p className="text-sm text-slate-500">
          Seguimiento de metas, ejecutado y resultado semanal por cuadrilla.
        </p>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-slate-300 text-slate-400">
          Gráfico semanal de rendimiento
        </div>
      </div>
    </section>
  );
}