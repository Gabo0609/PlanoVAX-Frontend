import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  CloudOff,
  Plus,
  Search,
  Trash2,
  Wifi,
} from "lucide-react";

type EstadoActividad =
  | "NO_INICIADA"
  | "EN_PROCESO"
  | "COMPLETADA"
  | "ATRASADA";

type Actividad = {
  id: string;
  nombre: string;
};

type Proyecto = {
  id: string;
  nombre: string;
};

type AvanceTerreno = {
  id: string;
  fechaInicio?: string | null;
  fechaTermino?: string | null;
  avance: number;
  estado: EstadoActividad;
  actividad: Actividad;
  proyecto: Proyecto;
};

const API_URL = "http://localhost:3000";

const estados: { value: EstadoActividad; label: string }[] = [
  { value: "NO_INICIADA", label: "No iniciada" },
  { value: "EN_PROCESO", label: "En proceso" },
  { value: "COMPLETADA", label: "Completada" },
  { value: "ATRASADA", label: "Atrasada" },
];

function estadoTexto(estado: EstadoActividad) {
  return estados.find((item) => item.value === estado)?.label ?? estado;
}

function estadoClase(estado: EstadoActividad) {
  if (estado === "COMPLETADA") return "bg-emerald-100 text-emerald-700";
  if (estado === "EN_PROCESO") return "bg-blue-100 text-blue-700";
  if (estado === "ATRASADA") return "bg-red-100 text-red-700";
  return "bg-slate-100 text-slate-600";
}

function formatearFecha(fecha?: string | null) {
  if (!fecha) return "--";

  return new Date(fecha).toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function AvanceTerreno() {
  const [avances, setAvances] = useState<AvanceTerreno[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [proyectoId, setProyectoId] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [sync, setSync] = useState("Cargando...");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    actividadId: "",
    fechaInicio: "",
    fechaTermino: "",
    estado: "COMPLETADA" as EstadoActividad,
  });

  async function cargarDatos() {
    try {
      setError("");
      setSync("Sincronizando...");

      const [catalogosRes, avancesRes] = await Promise.all([
        fetch(`${API_URL}/plan-semanal/catalogos`),
        fetch(`${API_URL}/avance-terreno`),
      ]);

      const catalogosJson = await catalogosRes.json();
      const avancesJson = await avancesRes.json();

      setActividades(catalogosJson.data.actividades || []);
      setProyectoId(catalogosJson.data.proyectos?.[0]?.id || "");
      setAvances(avancesJson.data || []);
      setSync("Sincronizado");
    } catch {
      setError("No se pudo cargar Avance Terreno.");
      setSync("Sin conexión");
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  const avancesFiltrados = useMemo(() => {
    return avances.filter((avance) =>
      avance.actividad.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );
  }, [avances, busqueda]);

  const resumen = useMemo(() => {
    return {
      total: actividades.length,
      registradas: avances.length,
      completadas: avances.filter((a) => a.estado === "COMPLETADA").length,
      enProceso: avances.filter((a) => a.estado === "EN_PROCESO").length,
      atrasadas: avances.filter((a) => a.estado === "ATRASADA").length,
    };
  }, [actividades.length, avances]);

  async function guardarAvance() {
    if (!form.actividadId || !proyectoId) {
      setError("Debes seleccionar una partida.");
      return;
    }

    try {
      setError("");
      setSync("Guardando...");

      await fetch(`${API_URL}/avance-terreno`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          actividadId: form.actividadId,
          proyectoId,
          fechaInicio: form.fechaInicio || null,
          fechaTermino: form.fechaTermino || null,
          estado: form.estado,
        }),
      });

      setModalAbierto(false);
      setForm({
        actividadId: "",
        fechaInicio: "",
        fechaTermino: "",
        estado: "COMPLETADA",
      });

      await cargarDatos();
    } catch {
      setError("Error al guardar avance.");
      setSync("Error");
    }
  }

  async function eliminarAvance(id: string) {
    const confirmar = window.confirm("¿Eliminar este avance registrado?");
    if (!confirmar) return;

    try {
      setError("");
      setSync("Eliminando...");

      await fetch(`${API_URL}/avance-terreno/${id}`, {
        method: "DELETE",
      });

      await cargarDatos();
    } catch {
      setError("Error al eliminar avance.");
      setSync("Error");
    }
  }

  return (
    <section className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <ResumenCard titulo="Total partidas" valor={resumen.total} />
        <ResumenCard titulo="Registradas" valor={resumen.registradas} />
        <ResumenCard titulo="Completadas" valor={resumen.completadas} />
        <ResumenCard titulo="En proceso" valor={resumen.enProceso} />
        <ResumenCard titulo="Atrasadas" valor={resumen.atrasadas} peligro />
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:p-6">
        <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                Estado de conexión
              </p>
              <div className="mt-2 flex items-center gap-2">
                {navigator.onLine ? (
                  <Wifi className="h-4 w-4 text-emerald-600" />
                ) : (
                  <CloudOff className="h-4 w-4 text-yellow-600" />
                )}
                <p className="text-sm font-black text-[#07152d]">{sync}</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setModalAbierto(true)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-4 text-sm font-black text-white shadow-[0_12px_24px_rgba(37,99,235,0.30)] transition hover:from-blue-700 hover:to-sky-600"
          >
            <Plus className="h-5 w-5" />
            Registrar avance
          </button>
        </div>

        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar partida..."
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm font-semibold outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-100 text-xs font-black uppercase text-slate-500">
              <tr>
                <th className="px-4 py-4">#</th>
                <th className="px-4 py-4">Partida</th>
                <th className="px-4 py-4">Fecha inicio</th>
                <th className="px-4 py-4">Fecha término</th>
                <th className="px-4 py-4">Estado</th>
                <th className="px-4 py-4">Avance</th>
                <th className="px-4 py-4">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {avancesFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-sm font-semibold text-slate-400"
                  >
                    Sin avances registrados.
                  </td>
                </tr>
              ) : (
                avancesFiltrados.map((avance, index) => (
                  <tr
                    key={avance.id}
                    className="border-t border-slate-200 transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 font-bold text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4 font-black text-[#07152d]">
                      {avance.actividad.nombre}
                    </td>

                    <td className="px-4 py-4 font-semibold text-slate-600">
                      {formatearFecha(avance.fechaInicio)}
                    </td>

                    <td className="px-4 py-4 font-semibold text-slate-600">
                      {formatearFecha(avance.fechaTermino)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${estadoClase(
                          avance.estado
                        )}`}
                      >
                        {estadoTexto(avance.estado)}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-10 text-sm font-black text-[#07152d]">
                          {avance.avance}%
                        </span>
                        <div className="h-2 w-32 rounded-full bg-slate-200">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-blue-600 to-sky-500"
                            style={{ width: `${avance.avance}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => eliminarAvance(avance.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-xs font-black text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="bg-gradient-to-r from-[#07152d] to-blue-700 px-6 py-5 text-white">
              <h3 className="text-xl font-black">Registrar avance</h3>
              <p className="mt-1 text-sm font-medium text-blue-100">
                Selecciona la partida y registra su estado actual en terreno.
              </p>
            </div>

            <div className="grid gap-4 p-6 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Partida
                </label>
                <select
                  value={form.actividadId}
                  onChange={(e) =>
                    setForm({ ...form, actividadId: e.target.value })
                  }
                  className="input-modal"
                >
                  <option value="">Seleccionar partida</option>
                  {actividades.map((actividad) => (
                    <option key={actividad.id} value={actividad.id}>
                      {actividad.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Fecha inicio
                </label>
                <input
                  type="date"
                  value={form.fechaInicio}
                  onChange={(e) =>
                    setForm({ ...form, fechaInicio: e.target.value })
                  }
                  className="input-modal"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Fecha término
                </label>
                <input
                  type="date"
                  value={form.fechaTermino}
                  onChange={(e) =>
                    setForm({ ...form, fechaTermino: e.target.value })
                  }
                  className="input-modal"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-bold text-slate-700">
                  Estado
                </label>
                <select
                  value={form.estado}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      estado: e.target.value as EstadoActividad,
                    })
                  }
                  className="input-modal"
                >
                  {estados.map((estado) => (
                    <option key={estado.value} value={estado.value}>
                      {estado.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-5">
              <button
                onClick={() => setModalAbierto(false)}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                onClick={guardarAvance}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-black text-white shadow-[0_12px_24px_rgba(37,99,235,0.25)] transition hover:from-blue-700 hover:to-sky-600"
              >
                <CheckCircle2 className="h-5 w-5" />
                Guardar avance
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function ResumenCard({
  titulo,
  valor,
  peligro = false,
}: {
  titulo: string;
  valor: number;
  peligro?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-500">{titulo}</p>
      <p
        className={`mt-2 text-3xl font-black ${
          peligro ? "text-red-600" : "text-[#07152d]"
        }`}
      >
        {valor}
      </p>
    </div>
  );
}