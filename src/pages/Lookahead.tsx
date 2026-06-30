import { useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost:3000";

type EstadoRestricciones =
  | "SIN_RESTRICCIONES"
  | "EN_GESTION"
  | "LIBERADA"
  | "VENCIDA";

type EstadoLiberacion = "LIBERADA" | "NO_LIBERADA" | "PROGRAMADA";

type Actividad = {
  id: string;
  nombre: string;
};

type Proyecto = {
  id: string;
  nombre: string;
};

type Vivienda = {
  id: string;
  numero: number;
  zona: string;
  modelo: string;
};

type LookaheadItem = {
  id: string;
  semana: string;
  responsable?: string | null;
  fechaInicioTentativa?: string | null;
  fechaTerminoTentativa?: string | null;
  restriccionesAsociadas?: string | null;
  observacion?: string | null;
  estadoRestricciones: EstadoRestricciones;
  estadoLiberacion: EstadoLiberacion;
  actividad: Actividad;
  vivienda: Vivienda;
  proyecto: Proyecto;
};

type ResumenLookahead = {
  total: number;
  liberadas: number;
  noLiberadas: number;
  programadas: number;
  enGestion: number;
  vencidas: number;
  porcentajeLiberadas: number;
  porcentajeProgramadas: number;
  porcentajeEnGestion: number;
  porcentajeVencidas: number;
};

const estadosRestricciones = [
  { value: "SIN_RESTRICCIONES", label: "Sin restricciones" },
  { value: "EN_GESTION", label: "En gestión" },
  { value: "LIBERADA", label: "Liberada" },
  { value: "VENCIDA", label: "Vencida" },
] as const;

const estadosLiberacion = [
  { value: "NO_LIBERADA", label: "No liberada" },
  { value: "PROGRAMADA", label: "Programada" },
  { value: "LIBERADA", label: "Liberada" },
] as const;

export default function Lookahead() {
  const [lookaheads, setLookaheads] = useState<LookaheadItem[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [viviendas, setViviendas] = useState<Vivienda[]>([]);
  const [resumen, setResumen] = useState<ResumenLookahead | null>(null);

  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [filtroZona, setFiltroZona] = useState("");
  const [filtroSemana, setFiltroSemana] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("");

  const [form, setForm] = useState({
    semana: "",
    actividadId: "",
    zona: "",
    viviendaId: "",
    responsable: "",
    fechaInicioTentativa: "",
    fechaTerminoTentativa: "",
    restriccionesAsociadas: "",
    estadoRestricciones: "SIN_RESTRICCIONES" as EstadoRestricciones,
    estadoLiberacion: "NO_LIBERADA" as EstadoLiberacion,
    observacion: "",
  });

  async function cargarDatos() {
    try {
      setLoading(true);
      setError("");

      const [catalogosRes, lookaheadRes, resumenRes] = await Promise.all([
        fetch(`${API_URL}/lookahead/catalogos`),
        fetch(`${API_URL}/lookahead`),
        fetch(`${API_URL}/lookahead/resumen`),
      ]);

      const catalogosJson = await catalogosRes.json();
      const lookaheadJson = await lookaheadRes.json();
      const resumenJson = await resumenRes.json();

      if (!catalogosRes.ok || !lookaheadRes.ok || !resumenRes.ok) {
        throw new Error("Error al cargar Lookahead");
      }

      setActividades(catalogosJson.data.actividades || []);
      setProyectos(catalogosJson.data.proyectos || []);
      setViviendas(catalogosJson.data.viviendas || []);
      setLookaheads(lookaheadJson.data || []);
      setResumen(resumenJson.data || null);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error al cargar Lookahead");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  const zonas = useMemo(() => {
    return Array.from(new Set(viviendas.map((vivienda) => vivienda.zona))).sort();
  }, [viviendas]);

  const viviendasPorZona = useMemo(() => {
    if (!form.zona) return [];

    return viviendas
      .filter((vivienda) => vivienda.zona === form.zona)
      .sort((a, b) => a.numero - b.numero);
  }, [form.zona, viviendas]);

  const viviendaSeleccionada = useMemo(() => {
    return viviendas.find((vivienda) => vivienda.id === form.viviendaId);
  }, [form.viviendaId, viviendas]);

  const lookaheadsFiltrados = useMemo(() => {
    return lookaheads.filter((item) => {
      const texto = `
        ${item.semana}
        ${item.actividad.nombre}
        ${item.responsable ?? ""}
        ${item.vivienda.zona}
        ${item.vivienda.numero}
        ${item.vivienda.modelo}
      `.toLowerCase();

      const coincideBusqueda = texto.includes(busqueda.toLowerCase());
      const coincideZona = filtroZona ? item.vivienda.zona === filtroZona : true;
      const coincideSemana = filtroSemana
        ? item.semana.toLowerCase().includes(filtroSemana.toLowerCase())
        : true;
      const coincideEstado = filtroEstado
        ? item.estadoLiberacion === filtroEstado
        : true;

      return coincideBusqueda && coincideZona && coincideSemana && coincideEstado;
    });
  }, [lookaheads, busqueda, filtroZona, filtroSemana, filtroEstado]);

  async function guardarLookahead() {
    if (!form.semana || !form.actividadId || !form.viviendaId) {
      setError("Debes completar semana, actividad y vivienda.");
      return;
    }

    const proyectoId = proyectos[0]?.id;

    if (!proyectoId) {
      setError("No existe proyecto activo.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      const response = await fetch(`${API_URL}/lookahead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          semana: form.semana,
          actividadId: form.actividadId,
          viviendaId: form.viviendaId,
          proyectoId,
          responsable: form.responsable || null,
          fechaInicioTentativa: form.fechaInicioTentativa || null,
          fechaTerminoTentativa: form.fechaTerminoTentativa || null,
          restriccionesAsociadas: form.restriccionesAsociadas || null,
          estadoRestricciones: form.estadoRestricciones,
          estadoLiberacion: form.estadoLiberacion,
          observacion: form.observacion || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Error al guardar Lookahead");
      }

      setForm({
        semana: "",
        actividadId: "",
        zona: "",
        viviendaId: "",
        responsable: "",
        fechaInicioTentativa: "",
        fechaTerminoTentativa: "",
        restriccionesAsociadas: "",
        estadoRestricciones: "SIN_RESTRICCIONES",
        estadoLiberacion: "NO_LIBERADA",
        observacion: "",
      });

      await cargarDatos();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error al guardar Lookahead");
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarLookahead(id: string) {
    const confirmar = window.confirm("¿Eliminar este registro de Lookahead?");
    if (!confirmar) return;

    try {
      const response = await fetch(`${API_URL}/lookahead/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Error al eliminar registro");
      }

      await cargarDatos();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Error al eliminar Lookahead");
    }
  }

  return (
    <section className="space-y-6">
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <ResumenCard titulo="Total" valor={resumen?.total ?? 0} />
        <ResumenCard titulo="Liberadas" valor={resumen?.liberadas ?? 0} />
        <ResumenCard titulo="Programadas" valor={resumen?.programadas ?? 0} />
        <ResumenCard titulo="En gestión" valor={resumen?.enGestion ?? 0} />
        <ResumenCard titulo="Vencidas" valor={resumen?.vencidas ?? 0} peligro />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-black text-[#07152d]">
            Nueva planificación Lookahead
          </h2>
        </div>

        <div className="space-y-8">
          <BloqueFormulario numero="1" titulo="Ubicación">
            <div className="grid gap-4 md:grid-cols-4">
              <Campo label="Semana">
                <input
                  value={form.semana}
                  onChange={(e) => setForm({ ...form, semana: e.target.value })}
                  placeholder="Ej: Semana 32"
                  className="input"
                />
              </Campo>

              <Campo label="Zona">
                <select
                  value={form.zona}
                  onChange={(e) =>
                    setForm({ ...form, zona: e.target.value, viviendaId: "" })
                  }
                  className="input"
                >
                  <option value="">Seleccionar zona</option>
                  {zonas.map((zona) => (
                    <option key={zona} value={zona}>
                      Zona {zona}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo label="Casa">
                <select
                  value={form.viviendaId}
                  onChange={(e) => setForm({ ...form, viviendaId: e.target.value })}
                  className="input"
                  disabled={!form.zona}
                >
                  <option value="">Seleccionar casa</option>
                  {viviendasPorZona.map((vivienda) => (
                    <option key={vivienda.id} value={vivienda.id}>
                      Casa {vivienda.numero}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo label="Modelo">
                <input
                  value={viviendaSeleccionada?.modelo || ""}
                  readOnly
                  placeholder="Automático"
                  className="input bg-slate-100 font-bold text-slate-600"
                />
              </Campo>
            </div>
          </BloqueFormulario>

          <BloqueFormulario numero="2" titulo="Actividad">
            <div className="grid gap-4 md:grid-cols-2">
              <Campo label="Actividad / partida">
                <select
                  value={form.actividadId}
                  onChange={(e) => setForm({ ...form, actividadId: e.target.value })}
                  className="input"
                >
                  <option value="">Seleccionar partida</option>
                  {actividades.map((actividad) => (
                    <option key={actividad.id} value={actividad.id}>
                      {actividad.nombre}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo label="Responsable">
                <input
                  value={form.responsable}
                  onChange={(e) => setForm({ ...form, responsable: e.target.value })}
                  placeholder="Nombre responsable"
                  className="input"
                />
              </Campo>

              <Campo label="Inicio tentativo">
                <input
                  type="date"
                  value={form.fechaInicioTentativa}
                  onChange={(e) =>
                    setForm({ ...form, fechaInicioTentativa: e.target.value })
                  }
                  className="input"
                />
              </Campo>

              <Campo label="Término tentativo">
                <input
                  type="date"
                  value={form.fechaTerminoTentativa}
                  onChange={(e) =>
                    setForm({ ...form, fechaTerminoTentativa: e.target.value })
                  }
                  className="input"
                />
              </Campo>
            </div>
          </BloqueFormulario>

          <div className="grid gap-6 xl:grid-cols-2">
            <BloqueFormulario numero="3" titulo="Restricciones">
              <div className="space-y-4">
                <Campo label="Estado restricciones">
                  <select
                    value={form.estadoRestricciones}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        estadoRestricciones: e.target.value as EstadoRestricciones,
                      })
                    }
                    className="input"
                  >
                    {estadosRestricciones.map((estado) => (
                      <option key={estado.value} value={estado.value}>
                        {estado.label}
                      </option>
                    ))}
                  </select>
                </Campo>

                <Campo label="Restricciones asociadas">
                  <textarea
                    value={form.restriccionesAsociadas}
                    onChange={(e) =>
                      setForm({ ...form, restriccionesAsociadas: e.target.value })
                    }
                    placeholder="Ej: falta de material, plano pendiente, interferencia, mano de obra, etc."
                    className="input min-h-[110px] resize-none"
                  />
                </Campo>
              </div>
            </BloqueFormulario>

            <BloqueFormulario numero="4" titulo="Liberación">
              <div className="space-y-4">
                <Campo label="Estado liberación">
                  <select
                    value={form.estadoLiberacion}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        estadoLiberacion: e.target.value as EstadoLiberacion,
                      })
                    }
                    className="input"
                  >
                    {estadosLiberacion.map((estado) => (
                      <option key={estado.value} value={estado.value}>
                        {estado.label}
                      </option>
                    ))}
                  </select>
                </Campo>

                <Campo label="Observaciones / acciones">
                  <textarea
                    value={form.observacion}
                    onChange={(e) => setForm({ ...form, observacion: e.target.value })}
                    placeholder="Acciones necesarias antes de ejecutar."
                    className="input min-h-[110px] resize-none"
                  />
                </Campo>
              </div>
            </BloqueFormulario>
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-6">
            <button
              onClick={guardarLookahead}
              disabled={guardando}
              className="rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-8 py-4 text-sm font-black text-white shadow-[0_12px_24px_rgba(37,99,235,0.30)] transition hover:from-blue-700 hover:to-sky-600 disabled:opacity-60"
            >
              {guardando ? "Guardando..." : "Guardar planificación"}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-xl font-black text-[#07152d]">
            Planificación registrada
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Listado de actividades creadas en Lookahead.
          </p>
        </div>

        <div className="mb-5 grid gap-3 md:grid-cols-4">
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar actividad, casa o responsable..."
            className="input"
          />

          <input
            value={filtroSemana}
            onChange={(e) => setFiltroSemana(e.target.value)}
            placeholder="Filtrar semana..."
            className="input"
          />

          <select
            value={filtroZona}
            onChange={(e) => setFiltroZona(e.target.value)}
            className="input"
          >
            <option value="">Todas las zonas</option>
            {zonas.map((zona) => (
              <option key={zona} value={zona}>
                Zona {zona}
              </option>
            ))}
          </select>

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="input"
          >
            <option value="">Todos los estados</option>
            {estadosLiberacion.map((estado) => (
              <option key={estado.value} value={estado.value}>
                {estado.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <EstadoVacio texto="Cargando Lookahead..." />
        ) : lookaheadsFiltrados.length === 0 ? (
          <EstadoVacio texto="Aún no existen actividades planificadas. Crea tu primer registro completando el formulario superior." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-slate-100 text-xs font-black uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-4">Semana</th>
                  <th className="px-4 py-4">Zona</th>
                  <th className="px-4 py-4">Casa</th>
                  <th className="px-4 py-4">Modelo</th>
                  <th className="px-4 py-4">Actividad</th>
                  <th className="px-4 py-4">Responsable</th>
                  <th className="px-4 py-4">Fechas</th>
                  <th className="px-4 py-4">Restricción</th>
                  <th className="px-4 py-4">Liberación</th>
                  <th className="px-4 py-4">Acción</th>
                </tr>
              </thead>

              <tbody>
                {lookaheadsFiltrados.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-slate-200 hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 font-bold text-slate-900">
                      {item.semana}
                    </td>
                    <td className="px-4 py-4 font-bold">{item.vivienda.zona}</td>
                    <td className="px-4 py-4">Casa {item.vivienda.numero}</td>
                    <td className="px-4 py-4">{item.vivienda.modelo}</td>
                    <td className="px-4 py-4 font-semibold text-slate-900">
                      {item.actividad.nombre}
                    </td>
                    <td className="px-4 py-4">{item.responsable || "--"}</td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {formatearFecha(item.fechaInicioTentativa)} -{" "}
                      {formatearFecha(item.fechaTerminoTentativa)}
                    </td>
                    <td className="px-4 py-4">
                      <Chip
                        texto={estadoRestriccionTexto(item.estadoRestricciones)}
                        clase={estadoRestriccionClase(item.estadoRestricciones)}
                      />
                    </td>
                    <td className="px-4 py-4">
                      <Chip
                        texto={estadoLiberacionTexto(item.estadoLiberacion)}
                        clase={estadoLiberacionClase(item.estadoLiberacion)}
                      />
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => eliminarLookahead(item.id)}
                        className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function BloqueFormulario({
  numero,
  titulo,
  children,
}: {
  numero: string;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-sky-500 text-sm font-black text-white shadow-md">
          {numero}
        </div>
        <h3 className="text-lg font-black text-[#07152d]">{titulo}</h3>
      </div>

      {children}
    </div>
  );
}

function Campo({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-slate-700">
        {label}
      </span>
      {children}
    </label>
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

function Chip({ texto, clase }: { texto: string; clase: string }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-black ${clase}`}>
      {texto}
    </span>
  );
}

function EstadoVacio({ texto }: { texto: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center text-sm font-semibold text-slate-500">
      {texto}
    </div>
  );
}

function estadoRestriccionTexto(estado: EstadoRestricciones) {
  return estadosRestricciones.find((item) => item.value === estado)?.label ?? estado;
}

function estadoLiberacionTexto(estado: EstadoLiberacion) {
  return estadosLiberacion.find((item) => item.value === estado)?.label ?? estado;
}

function estadoRestriccionClase(estado: EstadoRestricciones) {
  if (estado === "SIN_RESTRICCIONES") return "bg-slate-100 text-slate-700";
  if (estado === "EN_GESTION") return "bg-yellow-100 text-yellow-700";
  if (estado === "LIBERADA") return "bg-emerald-100 text-emerald-700";
  return "bg-red-100 text-red-700";
}

function estadoLiberacionClase(estado: EstadoLiberacion) {
  if (estado === "LIBERADA") return "bg-emerald-100 text-emerald-700";
  if (estado === "PROGRAMADA") return "bg-blue-100 text-blue-700";
  return "bg-red-100 text-red-700";
}

function formatearFecha(fecha?: string | null) {
  if (!fecha) return "--";

  return new Date(fecha).toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}