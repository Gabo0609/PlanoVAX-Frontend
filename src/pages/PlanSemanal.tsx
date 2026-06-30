import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Clock3,
  CloudOff,
  Plus,
  Search,
  Trash2,
  Wifi,
} from "lucide-react";
import {
  actualizarAvancePlanSemanalOfflineFirst,
  cargarPlanSemanalOfflineFirst,
  eliminarPlanSemanalOfflineFirst,
  guardarFotoPlanSemanalOfflineFirst,
  guardarPlanSemanalOfflineFirst,
} from "../offline/offlinePlanSemanal";
import { syncPendingItems, getPendingSyncCount } from "../offline/syncQueue";

type Proyecto = {
  id: string;
  nombre: string;
};

type Actividad = {
  id: string;
  nombre: string;
};

type TipoCnc = {
  id: string;
  nombre: string;
};

type Plan = {
  id: string;
  semana: string;
  avanceProgramado: number;
  avanceReal: number;
  avanceSemanal: number;
  estado: string;
  responsable?: string | null;
  comentario?: string | null;
  actividad: Actividad;
  proyecto: Proyecto;
  tipoCnc?: TipoCnc | null;
  totalAdjuntos: number;
  pendienteSync?: boolean;
};

function obtenerSemanaActual() {
  const hoy = new Date();
  const dia = hoy.getDay();
  const diferenciaLunes = dia === 0 ? -6 : 1 - dia;

  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() + diferenciaLunes);

  return lunes.toISOString().split("T")[0];
}

function obtenerRangoSemanaActual() {
  const hoy = new Date();
  const dia = hoy.getDay();
  const diferenciaLunes = dia === 0 ? -6 : 1 - dia;

  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() + diferenciaLunes);

  const domingo = new Date(lunes);
  domingo.setDate(lunes.getDate() + 6);

  const numeroSemana = obtenerNumeroSemana(hoy);

  return {
    numeroSemana,
    inicio: formatearFechaCorta(lunes),
    termino: formatearFechaCorta(domingo),
  };
}

function obtenerNumeroSemana(fecha: Date) {
  const copia = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
  const dia = copia.getUTCDay() || 7;

  copia.setUTCDate(copia.getUTCDate() + 4 - dia);

  const inicioAno = new Date(Date.UTC(copia.getUTCFullYear(), 0, 1));

  return Math.ceil(((copia.getTime() - inicioAno.getTime()) / 86400000 + 1) / 7);
}

function formatearFechaCorta(fecha: Date) {
  return fecha.toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "short",
  });
}

function estadoTexto(estado: string) {
  if (estado === "COMPLETADA") return "Completada";
  if (estado === "EN_PROCESO") return "En proceso";
  if (estado === "ATRASADA") return "Atrasada";
  return "No iniciada";
}

function estadoClase(estado: string) {
  if (estado === "COMPLETADA") return "bg-emerald-100 text-emerald-700";
  if (estado === "EN_PROCESO") return "bg-blue-100 text-blue-700";
  if (estado === "ATRASADA") return "bg-red-100 text-red-700";
  return "bg-slate-100 text-slate-600";
}

export default function PlanSemanal() {
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [tiposCnc, setTiposCnc] = useState<TipoCnc[]>([]);
  const [proyectoId, setProyectoId] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [sync, setSync] = useState("Cargando...");
  const [error, setError] = useState("");

  const [planFotoId, setPlanFotoId] = useState<string | null>(null);
  const inputFotoRef = useRef<HTMLInputElement | null>(null);

  const semanaActual = obtenerRangoSemanaActual();

  const [form, setForm] = useState({
    actividadId: "",
    avanceProgramado: "",
    avanceReal: "",
    fechaInicio: "",
    fechaTermino: "",
    responsable: "",
    comentario: "",
    tipoCncId: "",
  });

  async function cargarDatos() {
    try {
      setError("");
      setSync("Sincronizando...");

      const resultado = await cargarPlanSemanalOfflineFirst();
      const pendientes = await getPendingSyncCount();

      setActividades(resultado.actividades || []);
      setTiposCnc(resultado.tiposCnc || []);
      setProyectoId(resultado.proyectos?.[0]?.id || "");
      setPlanes(resultado.planes || []);

      if (resultado.source === "online") {
        setSync(pendientes > 0 ? `Sincronizado (${pendientes} pendientes)` : "Sincronizado");
      } else {
        setSync("Modo offline");
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error al cargar Plan Semanal");
      setSync("Error");
    }
  }

  useEffect(() => {
    cargarDatos();

    async function sincronizarAlVolverInternet() {
      if (!navigator.onLine) return;

      await syncPendingItems();
      await cargarDatos();
    }

    window.addEventListener("online", sincronizarAlVolverInternet);

    return () => {
      window.removeEventListener("online", sincronizarAlVolverInternet);
    };
  }, []);

  const planesFiltrados = useMemo(() => {
    return planes.filter((plan) =>
      plan.actividad?.nombre?.toLowerCase().includes(busqueda.toLowerCase())
    );
  }, [planes, busqueda]);

  const resumen = {
    total: planes.length,
    completadas: planes.filter((p) => p.estado === "COMPLETADA").length,
    enProceso: planes.filter((p) => p.estado === "EN_PROCESO").length,
    atrasadas: planes.filter((p) => p.estado === "ATRASADA").length,
    noIniciadas: planes.filter((p) => p.estado === "NO_INICIADA").length,
  };

  async function guardarActividad() {
    if (!form.actividadId || !form.avanceProgramado || !proyectoId) {
      setError("Debes seleccionar actividad y meta programada.");
      return;
    }

    const payload = {
      semana: obtenerSemanaActual(),
      avanceProgramado: Number(form.avanceProgramado),
      avanceReal: Number(form.avanceReal || 0),
      fechaInicio: form.fechaInicio || null,
      fechaTermino: form.fechaTermino || null,
      responsable: form.responsable || null,
      comentario: form.comentario || null,
      actividadId: form.actividadId,
      proyectoId,
      tipoCncId: form.tipoCncId || null,
    };

    try {
      setError("");
      setSync("Guardando...");

      await guardarPlanSemanalOfflineFirst(payload);

      setModalAbierto(false);
      limpiarFormulario();
      await cargarDatos();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error al guardar actividad");
      setSync("Error");
    }
  }

  async function actualizarAvanceReal(plan: Plan, valor: string) {
    const avanceReal = Number(valor);

    if (Number.isNaN(avanceReal) || avanceReal < 0) {
      setError("El avance real debe ser un número válido.");
      return;
    }

    try {
      setError("");
      setSync("Actualizando...");

      await actualizarAvancePlanSemanalOfflineFirst(plan.id, avanceReal);
      await cargarDatos();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Error al actualizar avance real"
      );
      setSync("Error");
    }
  }

  async function eliminarActividad(planId: string) {
    const confirmar = window.confirm("¿Eliminar esta actividad del Plan Semanal?");

    if (!confirmar) return;

    try {
      setError("");
      setSync("Eliminando...");

      await eliminarPlanSemanalOfflineFirst(planId);
      await cargarDatos();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error al eliminar actividad");
      setSync("Error");
    }
  }

  function abrirCamara(planId: string) {
    setPlanFotoId(planId);
    inputFotoRef.current?.click();
  }

  async function guardarFoto(event: React.ChangeEvent<HTMLInputElement>) {
    const archivo = event.target.files?.[0];

    if (!archivo || !planFotoId) return;

    try {
      setError("");
      setSync("Guardando foto localmente...");

      await guardarFotoPlanSemanalOfflineFirst(planFotoId, archivo);

      event.target.value = "";
      setPlanFotoId(null);

      await cargarDatos();

      setSync(
        navigator.onLine
          ? "Foto guardada. Pendiente de sincronización"
          : "Foto guardada offline"
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error al guardar foto");
      setSync("Error");
    }
  }

  function limpiarFormulario() {
    setForm({
      actividadId: "",
      avanceProgramado: "",
      avanceReal: "",
      fechaInicio: "",
      fechaTermino: "",
      responsable: "",
      comentario: "",
      tipoCncId: "",
    });
  }

  return (
    <section className="space-y-6">
      <input
        ref={inputFotoRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={guardarFoto}
      />

      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <ResumenCard titulo="Total actividades" valor={resumen.total} />
          <ResumenCard titulo="Completadas" valor={resumen.completadas} />
          <ResumenCard titulo="En proceso" valor={resumen.enProceso} />
          <ResumenCard titulo="Atrasadas" valor={resumen.atrasadas} peligro />
          <ResumenCard titulo="No iniciadas" valor={resumen.noIniciadas} />
        </div>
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
                Semana actual
              </p>
              <p className="mt-1 text-lg font-black text-[#07152d]">
                Semana {semanaActual.numeroSemana}
              </p>
              <p className="text-sm font-semibold text-slate-500">
                {semanaActual.inicio} - {semanaActual.termino}
              </p>
            </div>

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
            Nueva actividad
          </button>
        </div>

        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar actividad..."
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm font-semibold outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[1400px] text-left text-sm">
            <thead className="bg-slate-100 text-xs font-black uppercase text-slate-500">
              <tr>
                <th className="px-4 py-4">#</th>
                <th className="px-4 py-4">Actividad</th>
                <th className="px-4 py-4">Meta</th>
                <th className="px-4 py-4">Avance real</th>
                <th className="px-4 py-4">Avance semanal</th>
                <th className="px-4 py-4">Estado</th>
                <th className="px-4 py-4">CNC</th>
                <th className="px-4 py-4">Responsable</th>
                <th className="px-4 py-4">Comentario</th>
                <th className="px-4 py-4">Fotos</th>
                <th className="px-4 py-4">Sync</th>
                <th className="px-4 py-4">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {planesFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-12 text-center text-sm font-semibold text-slate-400"
                  >
                    Sin actividades planificadas para esta semana.
                  </td>
                </tr>
              ) : (
                planesFiltrados.map((plan, index) => (
                  <tr
                    key={plan.id}
                    className="border-t border-slate-200 transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 font-bold text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4 font-black text-[#07152d]">
                      {plan.actividad?.nombre || "--"}
                    </td>

                    <td className="px-4 py-4 font-semibold text-slate-700">
                      {plan.avanceProgramado}
                    </td>

                    <td className="px-4 py-4">
                      <input
                        type="number"
                        defaultValue={plan.avanceReal}
                        min={0}
                        className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                        onBlur={(e) => actualizarAvanceReal(plan, e.target.value)}
                      />
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">
                        {plan.avanceSemanal}%
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-black ${estadoClase(
                          plan.estado
                        )}`}
                      >
                        {estadoTexto(plan.estado)}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {plan.tipoCnc?.nombre || "--"}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {plan.responsable || "--"}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {plan.comentario || "--"}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-700">
                          {plan.totalAdjuntos ?? 0}
                        </span>

                        <button
                          onClick={() => abrirCamara(plan.id)}
                          className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-3 py-2 text-xs font-black text-blue-600 transition hover:bg-blue-50"
                        >
                          <Camera className="h-4 w-4" />
                          Foto
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      {plan.pendienteSync ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-xs font-black text-yellow-700">
                          <Clock3 className="h-3.5 w-3.5" />
                          Pendiente
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          OK
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => eliminarActividad(plan.id)}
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
              <h3 className="text-xl font-black">Nueva actividad semanal</h3>
              <p className="mt-1 text-sm font-medium text-blue-100">
                Registra una partida para el control de avance semanal.
              </p>
            </div>

            <div className="grid gap-4 p-6 md:grid-cols-2">
              <select
                value={form.actividadId}
                onChange={(e) => setForm({ ...form, actividadId: e.target.value })}
                className="input-modal md:col-span-2"
              >
                <option value="">Seleccionar actividad</option>
                {actividades.map((actividad) => (
                  <option key={actividad.id} value={actividad.id}>
                    {actividad.nombre}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Meta programada"
                value={form.avanceProgramado}
                onChange={(e) =>
                  setForm({ ...form, avanceProgramado: e.target.value })
                }
                className="input-modal"
              />

              <input
                type="number"
                placeholder="Avance real"
                value={form.avanceReal}
                onChange={(e) => setForm({ ...form, avanceReal: e.target.value })}
                className="input-modal"
              />

              <input
                type="date"
                value={form.fechaInicio}
                onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
                className="input-modal"
              />

              <input
                type="date"
                value={form.fechaTermino}
                onChange={(e) => setForm({ ...form, fechaTermino: e.target.value })}
                className="input-modal"
              />

              <select
                value={form.tipoCncId}
                onChange={(e) => setForm({ ...form, tipoCncId: e.target.value })}
                className="input-modal"
              >
                <option value="">Sin CNC</option>
                {tiposCnc.map((tipo) => (
                  <option key={tipo.id} value={tipo.id}>
                    {tipo.nombre}
                  </option>
                ))}
              </select>

              <input
                placeholder="Responsable"
                value={form.responsable}
                onChange={(e) => setForm({ ...form, responsable: e.target.value })}
                className="input-modal"
              />

              <textarea
                placeholder="Comentario"
                value={form.comentario}
                onChange={(e) => setForm({ ...form, comentario: e.target.value })}
                className="input-modal min-h-[110px] resize-none md:col-span-2"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-5">
              <button
                onClick={() => {
                  setModalAbierto(false);
                  limpiarFormulario();
                }}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-black text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                onClick={guardarActividad}
                className="rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-black text-white shadow-[0_12px_24px_rgba(37,99,235,0.25)] transition hover:from-blue-700 hover:to-sky-600"
              >
                Guardar actividad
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