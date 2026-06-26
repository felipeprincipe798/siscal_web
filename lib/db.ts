import sql from 'mssql';

function parseDatabaseUrl(databaseUrl: string): sql.config {
  const normalizedUrl = databaseUrl.replace(/^mssql\+aioodbc:/, 'mssql:');
  const url = new URL(normalizedUrl);

  let server = url.hostname;
  let port = url.port ? parseInt(url.port, 10) : undefined;
  if (server.includes(',')) {
    const [hostname, portPart] = server.split(',');
    server = hostname;
    if (!port && portPart) {
      port = parseInt(portPart, 10);
    }
  }

  const query = url.searchParams;
  const encrypt = query.get('Encrypt')?.toLowerCase() !== 'no';
  const trustServerCertificate = query.get('TrustServerCertificate')?.toLowerCase() === 'yes';

  return {
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    server,
    database: url.pathname?.slice(1) ?? '',
    port,
    options: {
      encrypt,
      trustServerCertificate,
      enableArithAbort: true,
      appName: 'SISCAL_NextJS'
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000
    }
  };
}

const config: sql.config = process.env.DATABASE_URL
  ? parseDatabaseUrl(process.env.DATABASE_URL)
  : {
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      server: process.env.DB_SERVER || '',
      database: process.env.DB_NAME,
      port: parseInt(process.env.DB_PORT || '1433', 10),
      options: {
        encrypt: false, // Forzamos a false como en el proyecto principal (Encrypt=no)
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE?.toLowerCase() === 'true',
        enableArithAbort: true,
        appName: 'SISCAL_NextJS'
      },
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
      }
    };

let poolPromise: Promise<sql.ConnectionPool> | null = null;

export const getPool = (): Promise<sql.ConnectionPool> => {
  if (poolPromise) return poolPromise;

  console.log('--- DIAGNÓSTICO DE CONEXIÓN ---');
  if (process.env.DATABASE_URL) {
    console.log('Using DATABASE_URL');
    console.log('Database URL:', process.env.DATABASE_URL.replace(/:[^:@]+@/, ':*****@'));
  } else {
    console.log('Server:', config.server);
    console.log('DB:', config.database);
    console.log('User:', config.user);
    console.log('Password length:', config.password?.length);
    console.log('Password ends with LL:', config.password?.endsWith('LL'));
  }
  console.log('-------------------------------');

  poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
      console.log('Connected to SQL Server');
      return pool;
    })
    .catch(err => {
      console.error('Database Connection Failed! Bad Config: ', err);
      poolPromise = null;
      throw err;
    });

  return poolPromise;
};

export { sql };
