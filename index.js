import "dotenv/config";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const distEntry = join(root, "dist", "index.js");
const sourceEntry = join(root, "index.ts");

const entry = existsSync(distEntry) ? distEntry : sourceEntry;
import(pathToFileURL(entry).href).catch((error) => {
	console.error("No se pudo iniciar el bot: dist/index.js no existe y no fue posible cargar index.ts.");
	console.error(error);
	process.exit(1);
});
