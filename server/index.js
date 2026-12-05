import http from "node:http";
import { boot } from "./boot.js";

const { handler, mailer, gateway, publicUrl, port } = await boot(process.env);
http.createServer(handler).listen(port, () => console.log(`Shootly on ${publicUrl} | mail: ${mailer.kind}${gateway.mock ? " | mock payments" : ""}`));
