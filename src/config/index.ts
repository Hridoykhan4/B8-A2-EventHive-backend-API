import dotenv from 'dotenv'
import path from 'node:path';

dotenv.config({
    path: path.resolve(process.cwd(), ".env")
})

const config = {
  port: process.env.PORT,
  db_connection_string: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET as string,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN as string,
};

export default config