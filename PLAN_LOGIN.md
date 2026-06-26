# Plan de Implementación: Login Monolítico en siscal_web

Este documento detalla la estrategia para implementar el sistema de autenticación en `siscal_web` conectándolo directamente a la base de datos SQL Server mediante Stored Procedures, siguiendo las mejores prácticas de Next.js (App Router).

## 1. Stack Tecnológico y Dependencias
*   **Framework**: Next.js 16.1.6 (App Router).
*   **Librería de Datos**: `mssql` (Driver oficial para SQL Server).
*   **UI**: Shadcn/ui + Tailwind CSS v4.
*   **Validación**: `zod` + `react-hook-form`.
*   **Componente de Login**: `login-01` (Shadcn block).

## 2. Arquitectura del "Monolito" Next.js
Para mantener el orden en un proyecto que actúa como backend y frontend a la vez, seguiremos esta estructura:

```text
siscal_web/
├── app/
│   ├── (auth)/login/        # Página de login y acciones
│   │   ├── page.tsx         # Vista (Client Component)
│   │   └── actions.ts       # Lógica de login (Server Action)
│   ├── api/auth/            # Handlers para sesión si fuera necesario
│   └── layout.tsx           # Layout principal
├── components/
│   ├── ui/                  # Componentes base de shadcn
│   └── login-form.tsx       # El componente login-01 adaptado
├── lib/
│   ├── db.ts                # Conexión Singleton a SQL Server (mssql)
│   └── utils.ts             # Utilidades (cn, etc.)
└── schemas/
    └── auth.ts              # Validaciones de login con Zod
```

## 3. Fase 1: Infraestructura de Datos
1.  **Conexión SQL Server**:
    *   Instalar `mssql` y sus tipos.
    *   Crear `lib/db.ts` usando un `ConnectionPool` persistente para evitar fugas de memoria en desarrollo.
2.  **Variables de Entorno**:
    *   Configurar `.env.local` con las credenciales de `128.168.0.215` (base de datos `asistencia`).

## 4. Fase 2: Lógica de Autenticación (Server Side)
1.  **Server Action (`login/actions.ts`)**:
    *   Recibir `usuario` (DNI) y `password`.
    *   Llamar al SP: `EXEC usp_VerificarLogin @usuario, @password`.
    *   Procesar la respuesta:
        *   `contador > 0`: Login exitoso.
        *   `rol`: Identificar si es Soporte (Rol 3) u otro.
        *   `rp`: Verificar si necesita cambio de clave.
2.  **Sesión**: Implementar manejo de cookies seguras para persistir el estado del usuario.

## 5. Fase 3: Interfaz de Usuario (Client Side)
1.  **Instalar shadcn**: Ejecutar el init y agregar los componentes base (input, button, label).
2.  **Agregar Login-01**:
    *   Comando: `npx shadcn@latest add login-01`.
    *   Adaptar el formulario para que use el Server Action de la Fase 2.
    *   Implementar feedback visual (ej. mensajes de error o "Login Correcto").

## 6. Consideraciones de Seguridad
*   **Server Actions**: Toda la lógica de SQL se ejecutará exclusivamente en el servidor. El cliente nunca verá la cadena de conexión ni el código SQL.
*   **Zod**: Validación estricta en el cliente y servidor para evitar inyección o datos malformados.
*   **Texto Plano**: Se mantendrá el envío en texto plano hacia el SP para coincidir con la arquitectura actual de SISCAL, asegurando que no se rompa la compatibilidad.

---
*Plan generado para siscal_web el 24 de junio de 2026*
