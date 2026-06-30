type PVXLogoProps = {
  className?: string;
  showText?: boolean;
  compact?: boolean;
  dark?: boolean;
};

export default function PVXLogo({
  className = "",
  showText = true,
  compact = false,
  dark = false,
}: PVXLogoProps) {
  const titleColor = dark ? "text-[#07152d]" : "text-white";
  const subtitleColor = dark ? "text-slate-500" : "text-slate-300";

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div
        className={[
          "relative flex shrink-0 items-center justify-center overflow-hidden border border-blue-400/30 bg-gradient-to-br from-[#10233d] via-[#0b1b33] to-[#050b16] shadow-[0_0_55px_rgba(37,99,235,.28)]",
          compact ? "h-20 w-20 rounded-[24px]" : "h-28 w-28 rounded-[32px]",
        ].join(" ")}
      >
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.13]"
          viewBox="0 0 100 100"
        >
          <path d="M20 0V100M40 0V100M60 0V100M80 0V100" stroke="white" />
          <path d="M0 20H100M0 40H100M0 60H100M0 80H100" stroke="white" />
        </svg>

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,rgba(59,130,246,.35),transparent_42%)]" />

        <svg
          viewBox="0 0 100 100"
          className={compact ? "relative h-12 w-12" : "relative h-16 w-16"}
        >
          <defs>
            <linearGradient id="pvxBlue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="45%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>

          <path
            d="M18 78V20H50C65 20 74 28 74 41C74 55 65 63 50 63H34V52H48C56 52 61 48 61 41C61 34 56 30 48 30H30V78H18Z"
            fill="white"
          />

          <path
            d="M36 55L48 67L80 30"
            fill="none"
            stroke="url(#pvxBlue)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!compact && (
        <>
          <div className="mt-5 flex items-end justify-center gap-1 leading-none">
            <span
              className={`text-5xl font-black tracking-[-0.09em] sm:text-6xl ${titleColor}`}
            >
              Plano
            </span>

            <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-blue-600 bg-clip-text text-5xl font-black tracking-[-0.09em] text-transparent sm:text-6xl">
              VAX
            </span>
          </div>

          {showText && (
            <p
              className={`mt-3 text-xs font-bold uppercase tracking-[0.32em] ${subtitleColor}`}
            >
              Gestión Terreno LPS
            </p>
          )}
        </>
      )}
    </div>
  );
}