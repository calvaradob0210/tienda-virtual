import sql from 'mssql/msnodesqlv8.js'

const server = process.env.DB_SERVER ?? 'localhost\\CHRISTIAN'

export const databaseName = 'TiendaVirtual'

export function connect(database: string) {
  const config = {
    connectionString: `Driver={ODBC Driver 17 for SQL Server};Server=${server};Database=${database};Trusted_Connection=yes;`,
  }
  return new sql.ConnectionPool(config as unknown as sql.config).connect()
}

export { sql }
