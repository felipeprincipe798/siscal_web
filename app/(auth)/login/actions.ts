"use server";

import { getPool, sql } from "@/lib/db";
import { loginSchema, LoginInput } from "./schema";
import { cookies } from "next/headers";
import { signSessionToken, getSessionMaxAge } from "@/lib/auth";

export async function loginAction(values: LoginInput) {
  // 1. Validar inputs con Zod
  const validatedFields = loginSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Campos inválidos" };
  }

  const { username, password } = validatedFields.data;

  try {
    const pool = await getPool();
    
    console.log(`Intentando login para usuario: ${username}`);
    // No logueamos el password real, pero podemos ver si llega algo
    console.log(`Password length: ${password?.length || 0}`);

    // 2. Ejecutar SP de verificación de login
    // Corregido: Según CapaDatos/D_Usuario.cs, el SP recibe @nom y @pass
    const request = pool.request();
    const result = await request
      .input('nom', sql.VarChar, username)
      .input('pass', sql.VarChar, password)
      .execute('usp_VerificarLogin');

    console.log("Resultado crudo del SP:", result);
    console.log("Recordset:", result.recordset);

    const userData = result.recordset[0];

    // 3. Validar resultado según la estructura real: { IDUsuario: X }
    if (!userData || userData.IDUsuario === 0 || userData.IDUsuario === undefined) {
      return { error: "Usuario o contraseña incorrectos" };
    }

    // 4. Mapear datos de sesión
    const sessionData = {
      sub: username,
      idUsuario: userData.IDUsuario,
      rol: userData.IDRol,
      requirePasswordReset: userData.ResetPassword === true || userData.ResetPassword === 1,
    };

    const token = signSessionToken(sessionData);

    // 5. Establecer cookie de sesión como JWT firmado
    const cookieStore = await cookies();
    cookieStore.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: getSessionMaxAge(),
      path: "/",
    });

    return { 
      success: true, 
      message: "Login correcto", 
      role: sessionData.rol 
    };

  } catch (error) {
    console.error("Login Error:", error);
    return { error: "Error de conexión con el servidor" };
  }
}
