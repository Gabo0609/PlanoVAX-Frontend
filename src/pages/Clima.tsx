export default function Clima() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Clima e Impacto</h2>
        <p className="text-sm text-slate-500">
          Alertas climáticas, impacto en actividades y justificación de retrasos.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Hoy</p>
          <h3 className="mt-2 text-2xl font-bold">--</h3>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Alerta lluvia 48 horas</p>
          <h3 className="mt-2 text-2xl font-bold">--</h3>
        </div>
      </div>
    </section>
  );
}