import { config } from "./config/env";
import { initDB } from "./config/db";
import app from "./app";

const main = async () => {
  const port = config.port;

  await initDB();

  app.listen(port, () => {
    console.log(`EventHive listening on port ${port}`);
  });
};

main();
