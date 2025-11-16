import { seedRoles } from "./config/seedRoles";

import http from "http";
import app from "./app";
import { connectDB } from "./config/database";

const port = process.env.PORT || 4000;
const server = http.createServer(app);

connectDB().then(async () => {
  await seedRoles(); // <-- agregado aquí

  server.listen(port, () => {
    console.log(`🚀 Servidor iniciado en http://localhost:${port}`);
  });
});

