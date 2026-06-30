import { Building2, CheckCircle2, ClipboardList, LayoutDashboard } from "lucide-react";
import PVXLogo from "./PVXLogo";

export default function LoginHero() {
  const items = [
    { label: "Lookahead", icon: ClipboardList },
    { label: "Restricciones", icon: CheckCircle2 },
    { label: "Avance Terreno", icon: Building2 },
    { label: "Dashboard", icon: LayoutDashboard },
  ];

  return (
    <aside className="relative hidden overflow-hidden bg-[#050b16] lg:block">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.06)_1px,transparent_1px)] bg-[size:64px_64px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_32%_26%,rgba(37,99,235,0.30),transparent_34%),radial-gradient(circle_at_78%_78%,rgba(14,165,233,0.14),transparent_36%)]" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#07152d]/96 via-[#050b16]/96 to-[#020617]" />
      </div>

      <div className="relative z-10 flex h-full flex-col justify-center px-16 text-white xl:px-24">
        <div className="max-w-[680px]">
          <PVXLogo className="mb-12 scale-110 origin-left" />

          <div className="mb-8 h-px w-full max-w-[540px] bg-gradient-to-r from-blue-500 via-blue-400/40 to-transparent" />

          <p className="max-w-lg text-base leading-7 text-slate-300">
            Planificación, control y avance de obra conectados en una sola
            plataforma.
          </p>

          <div className="mt-9 grid max-w-lg grid-cols-2 gap-3">
            {items.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.045] px-4 py-4"
                >
                  <Icon className="h-5 w-5 shrink-0 text-blue-400" />
                  <span className="text-sm font-bold text-slate-200">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}