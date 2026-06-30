import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Lock, Mail } from "lucide-react";
import { apiLogin } from "../services/api";
import PVXLogo from "../components/PVXLogo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await apiLogin(email, password);

      localStorage.setItem("planovax_token", result.token);
      localStorage.setItem("planovax_usuario", JSON.stringify(result.usuario));

      navigate("/dashboard");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Error al iniciar sesión"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030712] px-4 py-5 text-white sm:px-6">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(59,130,246,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(59,130,246,0.06)_1px,transparent_1px)] bg-[size:52px_52px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(37,99,235,0.42),transparent_34%),radial-gradient(circle_at_15%_80%,rgba(14,165,233,0.18),transparent_32%),radial-gradient(circle_at_90%_75%,rgba(59,130,246,0.20),transparent_34%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#07152d]/84 via-[#050b16]/96 to-[#020617]" />

      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-40px)] w-full max-w-[560px] items-center justify-center">
        <div className="w-full">
          <div className="relative rounded-[36px] border border-white/10 bg-white/[0.075] px-5 pb-6 pt-9 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:px-8 sm:pb-8 sm:pt-10">
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-blue-300/70 to-transparent" />

            <div className="flex justify-center">
              <PVXLogo className="scale-[0.86] sm:scale-95" />
            </div>

            <div className="mt-8 rounded-[34px] bg-white px-6 pb-7 pt-8 text-slate-900 shadow-[0_24px_70px_rgba(0,0,0,0.35)] sm:px-8 sm:pb-9 sm:pt-10">
              <div className="mb-7 text-center">
                <h1 className="text-3xl font-black tracking-[-0.05em] text-[#07152d] sm:text-4xl">
                  Iniciar Sesión
                </h1>

                <p className="mt-3 text-sm text-slate-500">
                  Ingresa tus credenciales para continuar.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-bold text-[#07152d]">
                    Correo Corporativo
                  </label>

                  <div className="flex h-15 min-h-[60px] items-center rounded-2xl border border-slate-300 bg-slate-50 px-4 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
                    <Mail className="mr-3 h-5 w-5 text-slate-400" />

                    <input
                      type="email"
                      placeholder="nombre.apellido@besalco.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="w-full bg-transparent text-base outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-[#07152d]">
                    Contraseña
                  </label>

                  <div className="flex h-15 min-h-[60px] items-center rounded-2xl border border-slate-300 bg-slate-50 px-4 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
                    <Lock className="mr-3 h-5 w-5 text-slate-400" />

                    <input
                      type="password"
                      placeholder="Ingresa tu contraseña"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="w-full bg-transparent text-base outline-none placeholder:text-slate-400"
                    />

                    <Eye className="ml-3 h-5 w-5 text-slate-400" />
                  </div>
                </div>

                <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-3 font-medium text-[#07152d]">
                    <input
                      type="checkbox"
                      className="h-5 w-5 rounded border-slate-300 accent-blue-600"
                    />
                    Recordarme
                  </label>

                  <button type="button" className="font-bold text-blue-600">
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                {error && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="h-15 min-h-[60px] w-full rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 text-base font-black text-white shadow-[0_14px_28px_rgba(37,99,235,0.34)] transition hover:from-blue-700 hover:to-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Ingresando..." : "Ingresar"}
                </button>
              </form>

              <p className="mt-8 text-center text-xs font-semibold text-slate-400">
                PlanoVAX · Versión 1.0.0
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}