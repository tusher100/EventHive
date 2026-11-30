import app from "./app.js";
import { initDB } from "./config/db.js";
import { config } from "./config/env.js";


const main = async () => {
  const port = config.port;

  await initDB();

  app.listen(port, () => {
    console.log(`EventHive listening on port ${port}`);
  });
};

main();
