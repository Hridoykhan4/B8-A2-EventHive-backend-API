import dotenv from 'dotenv'
import path from 'node:path';

dotenv.config({
    path: path.resolve(process.cwd(), ".env")
})

const config = {
    port: process.env.PORT,
    db_connection_string: process.env.DATABASE_URL
}

export default config