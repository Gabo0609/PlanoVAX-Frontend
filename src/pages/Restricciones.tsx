export default function Restricciones() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Restricciones</h2>
        <p className="text-sm text-slate-500">
          Control de restricciones por tipo, prioridad, responsable y fecha
          compromiso.
        </p>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3">Prioridad</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-slate-200">
                <td className="px-4 py-3 text-slate-400">Sin registros</td>
                <td className="px-4 py-3">--</td>
                <td className="px-4 py-3">--</td>
                <td className="px-4 py-3">--</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}