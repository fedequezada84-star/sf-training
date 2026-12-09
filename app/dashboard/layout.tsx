"use client";

import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  async function cerrarSesion() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <nav className="border-b border-neutral-800 bg-neutral-950">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard"
            className="font-bold text-emerald-500 mr-4"
          >
            SF TRAINING
          </Link>

          <Link
            href="/dashboard"
            className="bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-xl px-4 py-2"
          >
            🏠 Panel
          </Link>

          <Link
            href="/dashboard/alumnos"
            className="bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-xl px-4 py-2"
          >
            👥 Alumnos
          </Link>

          <Link
            href="/dashboard/ejercicios"
            className="bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-xl px-4 py-2"
          >
            🏋️ Biblioteca de ejercicios
          </Link>

          <Link
            href="/dashboard/rutinas"
            className="bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-xl px-4 py-2"
          >
            📚 Repositorio de rutinas
          </Link>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-3 flex justify-end">
        <button
          type="button"
          onClick={cerrarSesion}
          className="bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-xl px-4 py-2 text-sm"
        >
          Cerrar sesión
        </button>
      </div>

      {children}
    </div>
  );
}