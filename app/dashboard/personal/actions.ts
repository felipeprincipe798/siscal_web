"use server";

import { getPool, sql } from "@/lib/db";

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

export async function getPersonalAction(): Promise<{ success: true; data: Personal[] } | { success: false; error: string }> {
  try {
    const pool = await getPool();
    const result = await pool.request().execute("Sp_Listar_Personal");
    return { success: true, data: result.recordset as Personal[] };
  } catch (error) {
    console.error("Error fetching personal:", error);
    return { success: false, error: "Error al obtener la lista de personal" };
  }
}

export async function toggleStatusAction(dni: string) {
  try {
    const pool = await getPool();
    // Primero verificamos el estado actual para saber si activar o anular
    const checkResult = await pool.request()
        .input("vDNI", sql.VarChar, dni)
        .execute("SP_Listar_Personas_Por_DNI");
    
    if (checkResult.recordset.length === 0) return { success: false, error: "No encontrado" };
    
    const currentStatus = checkResult.recordset[0].bESTADO;
    const spToCall = currentStatus ? "SP_Anular_Personal" : "SP_Activar_Personal";
    
    await pool.request()
      .input("vDNI", sql.VarChar, dni)
      .execute(spToCall);

    return { success: true };
  } catch (error) {
    console.error("Error toggling status:", error);
    return { success: false, error: "Error al cambiar el estado" };
  }
}
