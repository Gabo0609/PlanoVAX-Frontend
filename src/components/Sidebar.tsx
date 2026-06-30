import { NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  CalendarCheck,
  ClipboardList,
  CloudSun,
  FileText,
  GitBranch,
  Handshake,
  Home,
  LogOut,
  TriangleAlert,
  X,
} from "lucide-react";
import PVXLogo from "./PVXLogo";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

const menuItems = [
  { label: "Dashboard", path: "/dashboard", icon: Home },
  { label: "Avance Terreno", path: "/avance-terreno", icon: ClipboardList },
  { label: "Plan Semanal", path: "/plan-semanal", icon: CalendarCheck },
  { label: "Lookahead", path: "/lookahead", icon: GitBranch },
  { label: "Restricciones", path: "/restricciones", icon: TriangleAlert },
  { label: "Rendimiento", path: "/rendimiento", icon: BarChart3 },
  { label: "Tratos", path: "/tratos", icon: Handshake },
  { label: "Clima", path: "/clima", icon: CloudSun },
  { label: "Reportes", path: "/reportes", icon: FileText },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("planovax_token");
    localStorage.removeItem("planovax_usuario");
    navigate("/login");
  }

  return (
    <>
      <div
        className={[
          "fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity lg:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        ].join(" ")}
        onClick={onClose}
      />

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col overflow-hidden bg-[#050b16] text-white transition-transform duration-300 lg:static lg:z-auto lg:min-h-screen lg:w-[300px] lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.05)_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_0%,rgba(37,99,235,0.26),transparent_35%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07152d]/94 via-[#050b16]/96 to-[#020617]" />

        <div className="relative z-10 flex items-start justify-between px-5 py-6 lg:px-6 lg:py-7">
          <div className="flex items-center gap-3">
            <PVXLogo compact />

            <div>
              <div className="flex items-end gap-0.5 leading-none">
                <span className="text-2xl font-black tracking-[-0.07em] text-white">
                  Plano
                </span>
                <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-blue-600 bg-clip-text text-2xl font-black tracking-[-0.07em] text-transparent">
                  VAX
                </span>
              </div>

              <p className="mt-1 text-xs font-semibold text-slate-400">
                Gestión Terreno LPS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="relative z-10 flex-1 space-y-2 px-4 py-3">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  [
                    "group flex items-center gap-4 rounded-2xl px-4 py-3.5 text-sm font-bold transition",
                    isActive
                      ? "border border-blue-400/30 bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_14px_28px_rgba(37,99,235,0.28)]"
                      : "text-slate-300 hover:bg-white/[0.07] hover:text-white",
                  ].join(" ")
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="relative z-10 border-t border-white/10 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-4 rounded-2xl px-4 py-3.5 text-left text-sm font-bold text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut className="h-5 w-5" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}