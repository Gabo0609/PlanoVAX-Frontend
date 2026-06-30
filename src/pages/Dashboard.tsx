import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  CloudSun,
  FileText,
  Handshake,
  TrendingUp,
  Building2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { apiGetDashboardResumen } from "../services/api";

type Usuario = {
  nombre: string;
  email: string;
  rol: string;
  cargo?: string | null;
};

type AvanceTerrenoResumen = {
  total: number;
  registradas: number;
  completadas: number;
  enProceso: number;
  atrasadas: number;
  noIniciadas: number;
  avanceGeneralObra: number;
};

type CumplimientoSemana = {
  semana: string;
  semanaOriginal: string;
  cumplimiento: number;
  total: number;
  completadas: number;
  avanceReal?: number;
  avanceProgramado?: number;
};

type PlanSemanalResumen = {
  total: number;
  completadas: number;
  enProceso: number;
  atrasadas: number;
  noIniciadas: number;
  avancePlanSemanal: number;
  totalActividadesMaestras: number;
  cumplimientoUltimasSemanas?: CumplimientoSemana[];
};

type LookaheadResumen = {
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

type DashboardResumen = {
  avanceTerreno: AvanceTerrenoResumen;
  planSemanal: PlanSemanalResumen;
  lookahead: LookaheadResumen;
  restricciones: null;
  rendimiento: null;
  tratos: null;
  clima: null;
  reportes: null;
};

function getUsuario(): Usuario | null {
  const usuarioGuardado = localStorage.getItem("planovax_usuario");

  if (!usuarioGuardado) return null;

  try {
    return JSON.parse(usuarioGuardado);
  } catch {
    return null;
  }
}

function CumplimientoLineChart({ plan }: { plan?: PlanSemanalResumen }) {
  const data = plan?.cumplimientoUltimasSemanas ?? [];

  return (
    <div className="relative h-[230px] overflow-hidden rounded-xl border border-slate-100 bg-white px-2 py-5 sm:h-[260px] sm:px-4">
      {data.length === 0 ? (
        <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-400">
          Sin datos reales de Plan Semanal
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 28, right: 18, left: -18, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="semana" tick={{ fontSize: 12 }} />

            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `${value}%`}
            />

            <Tooltip
              formatter={(value) => [`${value}%`, "Cumplimiento"]}
              labelFormatter={(label) => `Semana: ${label}`}
            />

            <ReferenceLine
              y={90}
              stroke="#ef4444"
              strokeDasharray="6 6"
              label={{
                value: "90%",
                position: "insideTopRight",
                fill: "#ef4444",
                fontSize: 12,
                fontWeight: 700,
              }}
            />

            <Line
              type="monotone"
              dataKey="cumplimiento"
              stroke="#1f3bd1"
              strokeWidth={3}
              dot={{ r: 5, strokeWidth: 2 }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

function EmptyDonutChart({ plan }: { plan?: PlanSemanalResumen }) {
  const total = plan?.total ?? 0;
  const completadas = plan?.completadas ?? 0;
  const enProceso = plan?.enProceso ?? 0;
  const atrasadas = plan?.atrasadas ?? 0;
  const noIniciadas = plan?.noIniciadas ?? 0;

  const porcentaje = (valor: number) => (total > 0 ? (valor / total) * 100 : 0);

  const pCompletadas = porcentaje(completadas);
  const pEnProceso = porcentaje(enProceso);
  const pAtrasadas = porcentaje(atrasadas);
  const pNoIniciadas = porcentaje(noIniciadas);

  const finCompletadas = pCompletadas;
  const finEnProceso = finCompletadas + pEnProceso;
  const finAtrasadas = finEnProceso + pAtrasadas;
  const finNoIniciadas = finAtrasadas + pNoIniciadas;

  const gradient =
    total > 0
      ? `conic-gradient(
          #22c55e 0% ${finCompletadas}%,
          #9ca3af ${finCompletadas}% ${finEnProceso}%,
          #ef4444 ${finEnProceso}% ${finAtrasadas}%,
          #facc15 ${finAtrasadas}% ${finNoIniciadas}%
        )`
      : "#f1f5f9";

  const estados = [
    { nombre: "Completadas", valor: completadas, color: "bg-green-500" },
    { nombre: "En proceso", valor: enProceso, color: "bg-gray-400" },
    { nombre: "Atrasadas", valor: atrasadas, color: "bg-red-500" },
    { nombre: "No iniciadas", valor: noIniciadas, color: "bg-yellow-400" },
  ];

  return (
    <div className="flex min-h-[230px] items-center justify-center rounded-xl border border-slate-100 bg-white p-4 sm:h-[260px]">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
        <div
          className="flex h-36 w-36 shrink-0 items-center justify-center rounded-full sm:h-44 sm:w-44"
          style={{ background: gradient }}
        >
          <div className="flex h-[92px] w-[92px] items-center justify-center rounded-full bg-white text-center sm:h-[116px] sm:w-[116px]">
            <div>
              <p className="text-2xl font-black text-[#0b162d] sm:text-3xl">
                {total}
              </p>
              <p className="text-xs text-slate-500 sm:text-sm">Total</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 text-xs sm:space-y-4 sm:text-sm">
          {estados.map((item) => (
            <div key={item.nombre} className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${item.color}`} />
              <span className="text-slate-500">{item.nombre}</span>
              <span className="font-bold text-slate-700">{item.valor}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  subtitle,
  value,
  label,
  icon,
  tone,
}: {
  title: string;
  subtitle: string;
  value: string;
  label: string;
  icon: ReactNode;
  tone: "blue" | "amber" | "red" | "green" | "purple" | "cyan" | "teal";
}) {
  const toneClasses = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    cyan: "bg-cyan-50 text-cyan-600",
    teal: "bg-teal-50 text-teal-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-[#0b162d] sm:text-xl">
            {title}
          </p>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">{subtitle}</p>

          <div className="mt-6 sm:mt-8">
            <p className="text-4xl font-black text-[#1f3bd1] sm:text-5xl">
              {value}
            </p>

            <p className="mt-2 text-sm font-medium text-[#0b162d] sm:text-base">
              {label}
            </p>
          </div>
        </div>

        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl sm:h-20 sm:w-20 ${toneClasses[tone]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function AvanceObraCard({
  avanceTerreno,
}: {
  avanceTerreno?: AvanceTerrenoResumen;
}) {
  const porcentaje = avanceTerreno?.avanceGeneralObra ?? 0;
  const completadas = avanceTerreno?.completadas ?? 0;
  const totalMaestro = avanceTerreno?.total ?? 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-[#0b162d] sm:text-xl">
            Avance General de Obra
          </p>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Partidas completadas sobre el maestro
          </p>

          <div className="mt-5">
            <p className="text-4xl font-black text-[#1f3bd1] sm:text-5xl">
              {porcentaje}%
            </p>

            <p className="mt-2 text-sm font-medium text-[#0b162d] sm:text-base">
              {completadas} / {totalMaestro} partidas completadas
            </p>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${porcentaje}%` }}
            />
          </div>
        </div>

        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 sm:h-20 sm:w-20">
          <Building2 className="h-8 w-8 sm:h-10 sm:w-10" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const usuario = getUsuario();

  const [resumen, setResumen] = useState<DashboardResumen | null>(null);
  const [loadingResumen, setLoadingResumen] = useState(true);
  const [errorResumen, setErrorResumen] = useState("");

  useEffect(() => {
    async function cargarResumen() {
      try {
        setLoadingResumen(true);
        setErrorResumen("");

        const data = await apiGetDashboardResumen<DashboardResumen>();

        setResumen(data);
      } catch (error) {
        setErrorResumen(
          error instanceof Error ? error.message : "Error al cargar dashboard"
        );
      } finally {
        setLoadingResumen(false);
      }
    }

    cargarResumen();
  }, []);

  const plan = resumen?.planSemanal;
  const avanceTerreno = resumen?.avanceTerreno;
  const lookahead = resumen?.lookahead;

  const estadoConexion = loadingResumen
    ? "Cargando resumen desde backend..."
    : errorResumen
    ? errorResumen
    : resumen
    ? "Dashboard conectado al backend"
    : "Sin información disponible";

  return (
    <section className="space-y-5 lg:space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-6 lg:px-8 lg:py-7">
        <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr] xl:items-center">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-[#0b162d] sm:text-3xl">
              ¡Bienvenido, {usuario?.nombre?.split(" ")[0] || "Usuario"}!
            </h2>

            <div className="mt-5 space-y-2 text-sm sm:text-lg">
              <p className="text-[#0b162d]">
                Rol:{" "}
                <span className="font-bold text-blue-700">
                  {usuario?.rol || "--"}
                </span>
              </p>

              <p className="text-[#0b162d]">
                Cargo:{" "}
                <span className="font-medium">
                  {usuario?.cargo || "Sin cargo registrado"}
                </span>
              </p>

              <p className="pt-2 text-xs font-medium text-slate-400 sm:text-sm">
                {estadoConexion}
              </p>
            </div>
          </div>

          <div className="relative min-h-[170px] overflow-hidden rounded-2xl shadow-sm sm:min-h-[210px] xl:min-h-[230px]">
            <img
              src="/obra-login2.png"
              alt="Hacienda Los Conquistadores"
              className="absolute inset-0 h-full w-full scale-105 object-cover blur-[1px]"
            />

            <div className="relative min-h-[190px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:min-h-[220px] xl:min-h-[240px]">
              <img
                src="/obra-login2.png"
                alt="Hacienda Los Conquistadores"
                className="absolute inset-0 h-full w-full object-contain object-center p-4"
              />

              <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-slate-950/85 via-slate-950/55 to-transparent" />

              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                  Proyecto Activo
                </p>

                <p className="mt-1 text-xl font-black text-white sm:text-2xl">
                  Hacienda Los Conquistadores Parcela 2B
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AvanceObraCard avanceTerreno={avanceTerreno} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Plan Semanal"
          subtitle="Actividades esta semana"
          value={loadingResumen ? "--" : String(plan?.total ?? 0)}
          label="actividades"
          icon={<CalendarDays className="h-8 w-8 sm:h-10 sm:w-10" />}
          tone="blue"
        />

        <KpiCard
          title="Lookahead"
          subtitle="Actividades próximas"
          value={loadingResumen ? "--" : String(lookahead?.total ?? 0)}
          label="actividades"
          icon={<ClipboardList className="h-8 w-8 sm:h-10 sm:w-10" />}
          tone="amber"
        />

        <KpiCard
          title="Restricciones"
          subtitle="Restricciones activas"
          value={loadingResumen ? "--" : String(lookahead?.enGestion ?? 0)}
          label="en gestión"
          icon={<AlertTriangle className="h-8 w-8 sm:h-10 sm:w-10" />}
          tone="red"
        />

        <KpiCard
          title="Rendimiento PPC"
          subtitle="Avance real vs meta programada"
          value={loadingResumen ? "--%" : `${plan?.avancePlanSemanal ?? 0}%`}
          label="cumplimiento"
          icon={<TrendingUp className="h-8 w-8 sm:h-10 sm:w-10" />}
          tone="green"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-base font-black text-[#0b162d] sm:text-xl">
              Cumplimiento Plan Semanal{" "}
              <span className="font-medium text-slate-500">
                (Últimas 6 semanas)
              </span>
            </h3>
          </div>

          <CumplimientoLineChart plan={plan} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7">
          <h3 className="mb-5 text-base font-black text-[#0b162d] sm:text-xl">
            Actividades por Estado{" "}
            <span className="font-medium text-slate-500">(Semana actual)</span>
          </h3>

          <EmptyDonutChart plan={plan} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          title="Tratos"
          subtitle="Compromisos vigentes"
          value={resumen?.tratos ? "0" : "--"}
          label="tratos activos"
          icon={<Handshake className="h-8 w-8 sm:h-10 sm:w-10" />}
          tone="purple"
        />

        <KpiCard
          title="Clima"
          subtitle="Condición actual"
          value={resumen?.clima ? "0°C" : "--°C"}
          label="sin datos climáticos"
          icon={<CloudSun className="h-8 w-8 sm:h-10 sm:w-10" />}
          tone="cyan"
        />

        <KpiCard
          title="Reportes"
          subtitle="Reportes generados"
          value={resumen?.reportes ? "0" : "--"}
          label="este mes"
          icon={<FileText className="h-8 w-8 sm:h-10 sm:w-10" />}
          tone="teal"
        />
      </div>
    </section>
  );
}