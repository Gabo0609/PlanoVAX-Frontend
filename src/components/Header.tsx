import { CalendarDays, ChevronDown, MapPin, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

type Usuario = {
  nombre: string;
  email: string;
  rol: string;
  cargo?: string | null;
};

type HeaderProps = {
  onMenuClick: () => void;
};

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Control operacional de terreno",
  },
  "/avance-terreno": {
    title: "Avance Terreno",
    subtitle: "Registro de avance real en obra",
  },
  "/plan-semanal": {
    title: "Plan Semanal",
    subtitle: "Compromisos semanales de producción",
  },
  "/lookahead": {
    title: "Lookahead",
    subtitle: "Planificación anticipada y liberación de restricciones",
  },
  "/restricciones": {
    title: "Restricciones",
    subtitle: "Gestión de bloqueos para la ejecución",
  },
  "/rendimiento": {
    title: "Rendimiento",
    subtitle: "Control de productividad y cumplimiento",
  },
  "/tratos": {
    title: "Tratos",
    subtitle: "Control de trabajos a trato",
  },
  "/clima": {
    title: "Clima",
    subtitle: "Registro de condiciones climáticas",
  },
  "/reportes": {
    title: "Reportes",
    subtitle: "Información consolidada del proyecto",
  },
};

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();

  const page = pageTitles[location.pathname] ?? {
    title: "PlanoVAX",
    subtitle: "Gestión Terreno LPS",
  };

  const usuarioGuardado = localStorage.getItem("planovax_usuario");
  const usuario: Usuario | null = usuarioGuardado
    ? JSON.parse(usuarioGuardado)
    : null;

  const iniciales = usuario?.nombre
    ? usuario.nombre
        .split(" ")
        .map((parte) => parte[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "PV";

  const fechaActual = new Date().toLocaleDateString("es-CL", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="border-b border-slate-200/80 bg-white/95 px-4 py-4 shadow-sm backdrop-blur-xl sm:px-6 lg:px-8 lg:py-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4 lg:gap-6">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-2xl border border-slate-200 bg-white p-2 text-[#07152d] shadow-sm hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-7 w-7" />
          </button>

          <div>
            <h1 className="truncate text-2xl font-black tracking-[-0.04em] text-[#07152d] lg:text-3xl">
              {page.title}
            </h1>
            <p className="hidden text-sm font-semibold text-slate-500 sm:block">
              {page.subtitle}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-center gap-3 lg:gap-5">
          <div className="hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm xl:flex">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-blue-600">
              <CalendarDays className="h-5 w-5" />
            </div>

            <div>
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                Fecha
              </p>
              <p className="capitalize text-sm font-black text-[#07152d]">
                {fechaActual}
              </p>
            </div>
          </div>

          <div className="hidden min-w-[280px] items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm md:flex lg:min-w-[360px]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <MapPin className="h-5 w-5" />
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                  Proyecto
                </p>
                <p className="text-sm font-black text-[#07152d] lg:text-base">
                  Hacienda Los Conquistadores
                </p>
              </div>
            </div>

            <ChevronDown className="h-5 w-5 text-slate-400" />
          </div>

          <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-2 py-2 shadow-sm lg:gap-4 lg:px-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-sm font-black text-white shadow-[0_10px_20px_rgba(37,99,235,0.25)] lg:h-12 lg:w-12">
              {iniciales}
            </div>

            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-sm font-black text-[#07152d] lg:text-base">
                {usuario?.nombre || "Usuario"}
              </p>
              <p className="truncate text-xs font-semibold text-slate-500">
                {usuario?.cargo || usuario?.rol || "Sin cargo"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}