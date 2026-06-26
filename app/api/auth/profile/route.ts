import { NextRequest, NextResponse } from "next/server";
import { getPool, sql } from "@/lib/db";
import { verifySessionToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get("session");

  if (!sessionCookie) {
    return NextResponse.json({ success: false, error: "No hay sesión activa." }, { status: 401 });
  }

  let sessionData;

  try {
    sessionData = verifySessionToken(sessionCookie.value);
  } catch (error) {
    return NextResponse.json({ success: false, error: "Sesión inválida." }, { status: 401 });
  }

  const dni = sessionData.dni;
  if (!dni) {
    return NextResponse.json({ success: false, error: "DNI de sesión no encontrado." }, { status: 400 });
  }

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input("vDNI", sql.VarChar, dni)
      .query("SELECT vAPELLIDOS, vNOMBRES, vCARGO FROM TBL_Personal WHERE vDNI = @vDNI OR vDNI = LTRIM(RTRIM(@vDNI))");

    let user = result.recordset?.[0];

    let name = ""
    let cargo = "Sin cargo"

    if (user) {
      name = `${user.vAPELLIDOS} ${user.vNOMBRES}`.trim();
      cargo = user.vCARGO || cargo;
    } else {
      const fallbackResult = await pool.request()
        .input("vDNI", sql.VarChar, dni)
        .query("SELECT TOP 1 * FROM Usuarios WHERE NombreUsuario = @vDNI");
      const fallbackUser = fallbackResult.recordset?.[0] as Record<string, unknown> | undefined;
      if (fallbackUser) {
        name =
          String(
            fallbackUser["Nombre"] ??
            fallbackUser["NombreCompleto"] ??
            fallbackUser["Nombres"] ??
            fallbackUser["NombreUsuario"] ??
            fallbackUser["UsuarioNombre"] ??
            dni,
          ).trim() || dni;
        cargo = String(
          fallbackUser["Cargo"] ??
          fallbackUser["rol"] ??
          cargo,
        ).trim() || cargo;
      } else {
        name = dni;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        name,
        cargo,
        avatar: "/avatars/user.jpg",
      },
    });
  } catch (error) {
    console.error("[API Auth] profile error:", error);
    return NextResponse.json({ success: false, error: "No se pudo obtener el perfil." }, { status: 500 });
  }
}
