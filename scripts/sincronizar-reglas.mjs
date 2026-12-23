// Copia las reglas de subida del servidor al portal para que las dos pantallas digan lo mismo.
// Uso: node scripts/sincronizar-reglas.mjs [--verificar]   (con --verificar no escribe: falla si están desfasadas)
import fs from "node:fs";
const ORIGEN = "supabase/functions/_shared/reglas-cerebro.ts";
const DESTINO = "apps/web-v2/src/portal/staff/cerebro/reglasCompartidas.ts";
const cab = "// GENERADO por scripts/sincronizar-reglas.mjs desde supabase/functions/_shared/reglas-cerebro.ts. No lo edites aquí.\n";
const nuevo = cab + fs.readFileSync(ORIGEN, "utf8");
if (process.argv.includes("--verificar")) {
  const actual = fs.existsSync(DESTINO) ? fs.readFileSync(DESTINO, "utf8") : "";
  if (actual !== nuevo) { console.error("Las reglas del portal están desfasadas: corre node scripts/sincronizar-reglas.mjs"); process.exit(1); }
  console.log("Reglas sincronizadas."); process.exit(0);
}
fs.writeFileSync(DESTINO, nuevo); console.log("Escrito " + DESTINO);
