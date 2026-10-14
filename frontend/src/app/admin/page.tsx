"use client";

import { useEffect, useState } from "react";
import { authenticatedFetch } from "../../lib/api";

const emptyDashboard = {
  activeModule: null as { name: string } | null,
  totalStudents: 0,
  totalSessions: 0,
  attendanceToday: 0,
  overview: [
    { label: "Presentes", value: 0 },
    { label: "Ausentes", value: 0 },
  ],
};

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [restartOpen, setRestartOpen] = useState(false);
  const [newModuleName, setNewModuleName] = useState("");
  const [restarting, setRestarting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const sessionRaw = localStorage.getItem("session");
    const session = sessionRaw ? JSON.parse(sessionRaw) : null;

    if (!session || session.role !== "admin") {
      window.location.href = "/";
      return;
    }

    authenticatedFetch("http://localhost:3001/api/admin/dashboard")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (payload) {
          setDashboard(payload);
        }
      })
      .catch(() => setDashboard(emptyDashboard));
  }, []);

  const restartModule = async () => {
    setRestarting(true);
    setMessage("");
    try {
      const response = await authenticatedFetch("http://localhost:3001/api/modules/restart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newModuleName }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.message ?? "No se pudo iniciar el módulo nuevo.");
      setDashboard({
        activeModule: payload,
        totalStudents: 0,
        totalSessions: 0,
        attendanceToday: 0,
        overview: [{ label: "Presentes", value: 0 }, { label: "Ausentes", value: 0 }],
      });
      setNewModuleName("");
      setRestartOpen(false);
      setMessage("Módulo nuevo activado. Los datos del módulo anterior se conservaron.");
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : "No se pudo iniciar el módulo nuevo.");
    } finally {
      setRestarting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-800">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col justify-between gap-4 rounded-3xl bg-slate-900 p-6 text-white md:flex-row md:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-300">Panel administrativo</p>
            <h1 className="mt-2 text-3xl font-bold">Dashboard</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="/admin/students"
              className="rounded-full border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Ver estudiantes
            </a>
            <a
              href="/admin/import"
              className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400"
            >
              Cargar Excel
            </a>
            <a
              href="/admin/attendance"
              className="rounded-full border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Asistencias
            </a>
            <a
              href="/admin/activities"
              className="rounded-full border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Actividades
            </a>
            <button
              type="button"
              onClick={() => setRestartOpen(true)}
              className="rounded-full border border-amber-400 px-4 py-2 text-sm font-semibold text-amber-100 transition hover:bg-amber-950"
            >
              Nuevo módulo
            </button>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("session");
                window.location.href = "/";
              }}
              className="rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-700"
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Módulo activo</p>
            <h2 className="mt-3 text-xl font-bold">{dashboard.activeModule?.name ?? "Sin módulo activo"}</h2>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Estudiantes</p>
            <h2 className="mt-3 text-3xl font-bold">{dashboard.totalStudents}</h2>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Sesiones</p>
            <h2 className="mt-3 text-3xl font-bold">{dashboard.totalSessions}</h2>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm text-slate-500">Asistencia hoy</p>
            <h2 className="mt-3 text-3xl font-bold">{dashboard.attendanceToday}</h2>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-xl font-semibold">Resumen por estado</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {dashboard.overview.map((metric) => (
              <div key={metric.label} className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">{metric.label}</p>
                <p className="mt-2 text-3xl font-bold text-slate-800">{metric.value}</p>
              </div>
            ))}
          </div>
        </section>

        {message ? <p role="status" className="border-l-4 border-emerald-600 bg-emerald-50 p-4 text-sm text-emerald-900">{message}</p> : null}

        {restartOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5" role="presentation">
            <section role="dialog" aria-modal="true" aria-labelledby="restartTitle" className="w-full max-w-lg bg-white p-6 shadow-2xl">
              <h2 id="restartTitle" className="text-xl font-bold">Activar un módulo nuevo</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                El módulo actual dejará de estar activo y no aparecerá en la operación diaria. Sus estudiantes, fechas y asistencias se conservarán; el módulo nuevo empezará vacío.
              </p>
              <label htmlFor="moduleName" className="mt-5 block text-sm font-medium text-slate-700">Nombre del nuevo módulo</label>
              <input
                id="moduleName"
                value={newModuleName}
                onChange={(event) => setNewModuleName(event.target.value)}
                placeholder="Ej. Módulo 2026-2"
                className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-emerald-600"
              />
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setRestartOpen(false)} disabled={restarting} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancelar</button>
                <button type="button" onClick={() => void restartModule()} disabled={restarting} className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-60">{restarting ? "Activando..." : "Confirmar reinicio"}</button>
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </main>
  );
}
