const jwt = require("jsonwebtoken") as {
  sign(payload: string | object | Buffer, secretOrPrivateKey: string, options?: { expiresIn?: string | number; algorithm?: string }): string;
  verify(token: string, secretOrKey: string, options?: { algorithms?: string[] }): string | { [key: string]: any };
};

export const SESSION_COOKIE_NAME = "session";

export interface SessionTokenPayload {
  sub: string;
  idUsuario: number;
  rol?: number;
  requirePasswordReset?: boolean;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET || process.env.SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET o SECRET_KEY no definido en producción");
    }
    return "dev-secret";
  }
  return secret;
}

function getJwtAlgorithm(): string {
  return process.env.ALGORITHM ?? "HS256";
}

function getAccessTokenExpireMinutes(): number {
  const minutes = Number(process.env.ACCESS_TOKEN_EXPIRE_MINUTES ?? "60");
  return Number.isNaN(minutes) || minutes <= 0 ? 60 : minutes;
}

export function getSessionMaxAge() {
  return getAccessTokenExpireMinutes() * 60;
}

export function signSessionToken(payload: SessionTokenPayload) {
  return jwt.sign(
    {
      sub: payload.sub,
      idUsuario: payload.idUsuario,
      rol: payload.rol,
      requirePasswordReset: payload.requirePasswordReset,
    },
    getJwtSecret(),
    {
      expiresIn: `${getAccessTokenExpireMinutes()}m`,
      algorithm: getJwtAlgorithm(),
    }
  );
}

export function verifySessionToken(token: string) {
  const decoded = jwt.verify(token, getJwtSecret(), {
    algorithms: [getJwtAlgorithm()],
  }) as {
    [key: string]: any;
    sub?: string;
    idUsuario?: number | string;
    rol?: number;
    requirePasswordReset?: boolean;
  };

  if (!decoded || typeof decoded !== "object") {
    throw new Error("Token inválido");
  }

  if (typeof decoded.sub !== "string") {
    throw new Error("Token inválido: sub no es string");
  }

  const idUsuario =
    typeof decoded.idUsuario === "string"
      ? Number(decoded.idUsuario)
      : decoded.idUsuario;

  if (typeof idUsuario !== "number" || Number.isNaN(idUsuario)) {
    throw new Error("Token inválido: idUsuario no es válido");
  }

  return {
    dni: decoded.sub,
    idUsuario,
    rol: decoded.rol,
    requirePasswordReset: decoded.requirePasswordReset === true,
  };
}
