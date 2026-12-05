// Writes the OpenAPI document to packages/contract/openapi.json.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildApp } from "./app.js";

const out = fileURLToPath(new URL("../../../packages/contract/openapi.json", import.meta.url));
const app = await buildApp({ dbPath: ":memory:" });
await app.ready();
writeFileSync(out, `${JSON.stringify(app.swagger(), null, 2)}\n`);
await app.close();
console.log(`wrote ${out}`);
