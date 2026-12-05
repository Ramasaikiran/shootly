// Vercel entry. One request at a time per instance, and state is refreshed from Postgres
// first, so a warm instance never serves stale users or sessions.
import { boot } from "../server/boot.js";

let ready = null, chain = Promise.resolve();
export default function handler(req, res) {
  const run = chain.then(async () => {
    ready ??= boot(process.env).catch(e => { ready = null; throw e; });
    const b = await ready;
    await b.store.refresh?.();
    return b.handler(req, res);
  });
  chain = run.catch(() => {});
  return run.catch(e => {
    console.error(e);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "The server is not set up yet: " + String(e.message).slice(0, 200) }));
    }
  });
}
