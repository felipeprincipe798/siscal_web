import { NextRequest, NextResponse } from "next/server";
import { getPool, sql } from "@/lib/db";

const isDevelopment = process.env.NODE_ENV === "development";
function debugLog(...args: unknown[]) {
  if (isDevelopment) {
    console.debug("[API Personal]", ...args);
  }
}

export type Personal = {
  vDNI: string;
  vAPELLIDOS: string;
  vNOMBRES: string;
  vCONDICION_LABORAL: string;
  vCARGO: string;
  vDEPARTAMENTO: string;
  vSERVICIO: string;
  bESTADO: boolean;
};

export async function GET() {
  try {
    const pool = await getPool();
    const result = await pool.request().execute("Sp_Listar_Personal");
    const data = (result.recordset ?? []).map((row: any) => ({
      ...row,
      bESTADO: Boolean(row.bESTADO ?? row.bEstado),
    })) as Personal[];
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("[API Personal] GET error:", error);
    return NextResponse.json({ success: false, error: "No se pudo cargar la lista de personal." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const dni = body?.dni;
    const operation = body?.operation ?? "toggle-status";
    const password = body?.password;

    debugLog("PATCH request received", { dni, operation });

    if (!dni) {
      debugLog("PATCH denied: missing dni");
      return NextResponse.json({ success: false, error: "DNI requerido." }, { status: 400 });
    }

    const pool = await getPool();

    if (operation === "reset-password") {
      debugLog("PATCH reset password requested", { dni });
      const resetResult = await pool.request()
        .input("DNI", sql.VarChar, dni)
        .execute("SP_Resetear_Contraseña");

      const affectedRows = (resetResult.rowsAffected ?? []).reduce((acc, value) => acc + value, 0);
      if (affectedRows === 0) {
        debugLog("PATCH reset password: user not found in Usuarios", { dni });
        return NextResponse.json({ success: false, error: "No se encontró el usuario para resetear la contraseña." }, { status: 404 });
      }

      debugLog("PATCH reset password completed", { dni, affectedRows });
      return NextResponse.json({ success: true, message: "Contraseña reseteada correctamente." });
    }

    if (operation === "update-password") {
      if (!password || typeof password !== "string") {
        debugLog("PATCH update password denied: missing password", { dni });
        return NextResponse.json({ success: false, error: "Nueva contraseña requerida." }, { status: 400 });
      }

      debugLog("PATCH update password requested", { dni, passwordLength: password.length });
      const updateResult = await pool.request()
        .input("nom", sql.VarChar, dni)
        .input("clave", sql.VarChar, password)
        .execute("SP_Actualizar_Contraseña");

      const affectedRows = (updateResult.rowsAffected ?? []).reduce((acc, value) => acc + value, 0);
      if (affectedRows === 0) {
        debugLog("PATCH update password: user not found in Usuarios", { dni });
        return NextResponse.json({ success: false, error: "No se encontró el usuario para actualizar la contraseña." }, { status: 404 });
      }

      debugLog("PATCH update password completed", { dni, affectedRows });
      return NextResponse.json({ success: true, message: "Contraseña actualizada correctamente." });
    }

    const searchResult = await pool.request()
      .input("vDNI", sql.VarChar, dni)
      .query("SELECT bEstado FROM TBL_Personal WHERE vDNI = @vDNI");

    if (!searchResult.recordset || searchResult.recordset.length === 0) {
      debugLog("PATCH denied: personal not found", { dni });
      return NextResponse.json({ success: false, error: "Personal no encontrado." }, { status: 404 });
    }

    const currentStatus = Boolean(searchResult.recordset[0].bEstado ?? searchResult.recordset[0].bESTADO);
    const spToCall = currentStatus ? "SP_Anular_Personal" : "SP_Activar_Personal";

    debugLog("PATCH executing SP", { dni, currentStatus, spToCall });

    await pool.request()
      .input("vDNI", sql.VarChar, dni)
      .execute(spToCall);

    debugLog("PATCH completed", { dni, spToCall });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API Personal] PATCH error:", error);
    return NextResponse.json({ success: false, error: "No se pudo cambiar el estado." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      vDNI,
      vAPELLIDOS,
      vNOMBRES,
      vCONDICION_LABORAL,
      vCARGO,
      vDEPARTAMENTO,
      vSERVICIO,
      action,
      originalDni,
    } = body;

    debugLog("POST request received", {
      action,
      vDNI,
      originalDni,
      vAPELLIDOS,
      vNOMBRES,
      vCARGO,
      vDEPARTAMENTO,
      vSERVICIO,
    });

    if (!vDNI || !vAPELLIDOS || !vNOMBRES) {
      debugLog("POST denied: required fields missing", { vDNI, vAPELLIDOS, vNOMBRES });
      return NextResponse.json({ success: false, error: "DNI, apellidos y nombres son obligatorios." }, { status: 400 });
    }

    const pool = await getPool();

    if (action === "update") {
      debugLog("Updating personal record", { originalDni, newDni: vDNI });
      await pool.request()
        .input("vDNI", sql.VarChar, vDNI)
        .input("vAPELLIDOS", sql.VarChar, vAPELLIDOS)
        .input("vNOMBRES", sql.VarChar, vNOMBRES)
        .input("vCONDICION_LABORAL", sql.VarChar, vCONDICION_LABORAL)
        .input("vCARGO", sql.VarChar, vCARGO)
        .input("vDEPARTAMENTO", sql.VarChar, vDEPARTAMENTO)
        .input("vSERVICIO", sql.VarChar, vSERVICIO)
        .execute("SP_Actualizar_Personal");

      debugLog("UPDATE completed", { originalDni, newDni: vDNI });
      return NextResponse.json({ success: true });
    }

    debugLog("Creating personal record", { vDNI });
    await pool.request()
      .input("vDNI", sql.VarChar, vDNI)
      .input("vAPELLIDOS", sql.VarChar, vAPELLIDOS)
      .input("vNOMBRES", sql.VarChar, vNOMBRES)
      .input("vCONDICION_LABORAL", sql.VarChar, vCONDICION_LABORAL)
      .input("vCARGO", sql.VarChar, vCARGO)
      .input("vDEPARTAMENTO", sql.VarChar, vDEPARTAMENTO)
      .input("vSERVICIO", sql.VarChar, vSERVICIO)
      .execute("SP_Grabar_Personal");

    debugLog("CREATE completed", { vDNI });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API Personal] POST error:", error);
    return NextResponse.json({ success: false, error: "No se pudo guardar el personal." }, { status: 500 });
  }
}
