import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

export const config = {
  port: process.env.PORT || 5000,
  connection_string: process.env.DATABASE_URL as string,
  secret_key: (process.env.SECRET_KEY ||
    process.env.JWT_SECRET ||
    "eventhive_default_secret_key") as string,
};