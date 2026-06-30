export default function Tratos() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Tratos</h2>
        <p className="text-sm text-slate-500">
          Control de tratos por actividad, cuadrilla, valor, viviendas y avance.
        </p>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          Bloqueo automático: vivienda ya registrada.
        </div>
      </div>
    </section>
  );
}