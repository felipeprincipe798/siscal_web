# SISCAL Web

Aplicacion web basada en Next.js para gestion de personal y autenticacion conectada a SQL Server.

## Requisitos

- Node.js 20 o superior
- npm 10 o superior
- Acceso de red al servidor SQL Server
- Base de datos con los procedimientos almacenados usados por el sistema legado

## Variables de entorno

Crear el archivo `.env` en la raiz de [siscal_web] con estos valores:

```env
DB_TRUST_SERVER_CERTIFICATE=true
DATABASE_URL=""
```

## 🛠️ Stack Tecnológico

- **Next.js 16** - App Router y Server Components
- **React 19** - UI y renderizado cliente/servidor
- **TypeScript 5** - tipado estricto
- **Tailwind CSS v4** - estilos utilitarios
- **shadcn/ui** + **Radix UI** - sistema de componentes accesibles
- **Zod** - validación de datos
- **mssql** - conexión a SQL Server

## Instalacion

Desde [siscal_web]:

```bash
npm install
```

## Ejecucion en desarrollo

```bash
npm run dev
```

## Build y ejecucion en produccion

```bash
npm run build
npm run start
```

## Lint

```bash
npm run lint
```

## Scripts disponibles

- `npm run dev`: levanta el servidor de desarrollo (Turbopack)
- `npm run build`: compila para produccion
- `npm run start`: inicia la version compilada
- `npm run lint`: ejecuta ESLint
