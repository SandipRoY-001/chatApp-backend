import app, { originArry } from "./Src/app";
import { createServer } from "http";
import { Server } from "socket.io";
import { connectDB } from "./Src/Config/db";
import socketInitialization from "./Src/Socket/socketInitialization";

connectDB();

const server = createServer(app);

const io = new Server(server, {
  connectionStateRecovery: {},
  cors: {
    origin: originArry,
    credentials: true,
  },
});

socketInitialization(io);

const PORT = process.env.PORT || 4000;

try {
  server.listen(PORT, () => console.log(`server is running ${PORT}`));
} catch (error) {
  console.error(error);
}
