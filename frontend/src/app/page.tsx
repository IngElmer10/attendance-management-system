"use client";

import { FormEvent, useState } from "react";

export default function HomePage() {
  const [role, setRole] = useState<"admin" | "student">("student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const subtitle = role === "admin"
    ? "Gestión de estudiantes, módulos y asistencias"
    : "Consulta tu historial y registra asistencia";

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();

    try {
      const response = await fetch("http://localhost:3001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setError(Array.isArray(payload?.message) ? payload.message.join(" ") : payload?.message ?? "Credenciales inválidas.");
        return;
      }
      localStorage.setItem(
        "session",
        JSON.stringify({
          id: payload.user.id,
          role: payload.user.role,
          username: payload.user.username,
          accessToken: payload.accessToken,
        }),
      );
      window.location.href = payload.user.role === "admin" ? "/admin" : "/student";
    } catch {
      setError("No se pudo conectar con el backend. Verifica que NestJS y PostgreSQL estén en ejecución.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200">
        <div className="grid md:grid-cols-2">
          <div className="bg-slate-900 p-8 text-white md:p-12">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-300">Control de asistencia</p>
            <h1 className="mt-6 text-4xl font-bold">Sistema académico</h1>
            <p className="mt-5 max-w-sm text-slate-300">
              Administra módulos, importa estudiantes y lleva el control de asistencia en un solo lugar.
            </p>
            <div className="mt-8 space-y-3 text-sm text-slate-200">
              <div className="rounded-xl bg-slate-800/60 p-3">• Módulo activo único</div>
              <div className="rounded-xl bg-slate-800/60 p-3">• Registro por sesión y estudiante</div>
              <div className="rounded-xl bg-slate-800/60 p-3">• Historial de asistencia y auditoría</div>
            </div>
          </div>

          <div className="p-8 md:p-12">
            <div className="mb-8 flex gap-2 rounded-full bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setRole("student");
                  setUsername("");
                  setPassword("");
                }}
                className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  role === "student" ? "bg-white text-slate-900 shadow" : "text-slate-500"
                }`}
              >
                Estudiante
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole("admin");
                  setUsername("admin");
                  setPassword("");
                }}
                className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  role === "admin" ? "bg-white text-slate-900 shadow" : "text-slate-500"
                }`}
              >
                Administrador
              </button>
            </div>

            <h2 className="text-2xl font-semibold text-slate-900">Iniciar sesión</h2>
            <p className="mt-2 text-sm text-slate-500">{subtitle}</p>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <div>
                <label htmlFor="username" className="mb-2 block text-sm font-medium text-slate-700">
                  Usuario
                </label>
                <input
                  id="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none ring-0 transition focus:border-slate-400"
                  placeholder={role === "admin" ? "admin" : "Correo o número de registro"}
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                  Contraseña
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-slate-400"
                  placeholder="••••••••"
                />
              </div>

              {error ? <p className="text-sm font-medium text-red-600">{error}</p> : null}

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Entrar al sistema
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
