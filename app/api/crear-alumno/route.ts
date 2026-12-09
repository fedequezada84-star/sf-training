import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "../../utils/supbase/server";

function generarPasswordTemporal() {
  return `SF-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}aA1!`;
}

export async function POST(request: Request) {
  try {
    // Verificar quién está logueado usando la sesión del navegador
    const supabaseAuth = await createServerClient();

    const {
      data: { user },
      error: userError,
    } = await supabaseAuth.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Sesión no válida. Volvé a iniciar sesión." },
        { status: 401 }
      );
    }

    // Cliente con permisos de servidor
    const supabaseAdmin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Verificar que sea administrador o entrenadora
    const { data: perfil, error: perfilConsultaError } =
      await supabaseAdmin
        .from("perfiles")
        .select("rol, es_entrenadora")
        .eq("user_id", user.id)
        .maybeSingle();

console.log("DEBUG PERFIL:", {
  userId: user.id,
  perfil,
  perfilConsultaError,
});
        if (perfilConsultaError || !perfil) {
      return NextResponse.json(
        { error: "No tenés permisos para crear alumnos." },
        { status: 403 }
      );
    }

    const puedeCrearAlumno =
      perfil.rol === "administrador" ||
      perfil.rol === "entrenadora";

    if (!puedeCrearAlumno) {
      return NextResponse.json(
        { error: "No tenés permisos para crear alumnos." },
        { status: 403 }
      );
    }

    const { nombre, email } = await request.json();

    if (!nombre?.trim() || !email?.trim()) {
      return NextResponse.json(
        { error: "Nombre y email son obligatorios." },
        { status: 400 }
      );
    }

    const passwordTemporal = generarPasswordTemporal();

    // Crear cuenta de acceso del alumno
    const { data: usuario, error: usuarioError } =
      await supabaseAdmin.auth.admin.createUser({
        email: email.trim(),
        password: passwordTemporal,
        email_confirm: true,
      });

    if (usuarioError || !usuario.user) {
      console.error(usuarioError);

      return NextResponse.json(
        {
          error:
            usuarioError?.message ??
            "No se pudo crear la cuenta del alumno.",
        },
        { status: 400 }
      );
    }

    const userId = usuario.user.id;

    // Crear perfil del alumno
    const { error: nuevoPerfilError } =
      await supabaseAdmin
        .from("perfiles")
        .insert({
          user_id: userId,
          rol: "alumno",
          es_entrenadora: false,
        });

    if (nuevoPerfilError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);

      console.error(nuevoPerfilError);

      return NextResponse.json(
        { error: nuevoPerfilError.message },
        { status: 400 }
      );
    }

    // Crear registro del alumno
    const { data: alumno, error: alumnoError } =
      await supabaseAdmin
        .from("alumnos")
        .insert({
          nombre: nombre.trim(),
          email: email.trim(),
          user_id: userId,
          estado: "aprobado",
          activo: true,
        })
        .select()
        .single();

    if (alumnoError) {
      console.error(alumnoError);

      return NextResponse.json(
        { error: alumnoError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      alumno,
      passwordTemporal,
      mensaje: "Alumno creado correctamente.",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Error interno al crear el alumno." },
      { status: 500 }
    );
  }
}