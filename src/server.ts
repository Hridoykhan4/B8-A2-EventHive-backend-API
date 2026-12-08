import app from "./app";
import config from "./config";
import { initDB } from "./database";

const serverStart = async () => {
  try {
      await initDB()  
    app.listen(config.port, () => {
      console.log(`PORT is running on: ${config.port}`);
    });
  } catch (err) {
    console.error("Failed to start the server:", err);
    process.exit(1);
  }
};

serverStart();
