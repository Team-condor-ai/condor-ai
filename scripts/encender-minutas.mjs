// Enciende el bot de minutas: aplica la migración, despliega la función y configura Discord.
// Requisitos (una vez): `npx supabase login` y una aplicación creada en discord.com/developers.
//   node scripts/encender-minutas.mjs
// El token del bot se pide por teclado (no se ve ni se guarda). Se puede volver a correr sin problema.
import { execSync } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const REF = "rqpmtczyzjlpecurlekb"; // proyecto Supabase del portal (es público: va en el sitio)
const raiz = fileURLToPath(new URL("..", import.meta.url));
const supa = (args) => execSync(`npx -y supabase@latest ${args}`, { cwd: raiz, stdio: "inherit" });
const salir = (m) => { console.error("\n" + m); process.exit(1); };

function preguntar(texto, oculto = false) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise((ok) => {
    rl.question(texto, (v) => { rl.close(); if (oculto) process.stdout.write("\n"); ok(v.trim()); });
    if (oculto) rl._writeToOutput = () => {};
  });
}
async function elegir(que, lista) {
  if (!lista.length) salir(`No hay ${que} para elegir.`);
  lista.forEach((x, n) => console.log(`  ${n + 1}. ${x.name}`));
  const x = lista[Number(await preguntar(`Número del ${que}: `)) - 1];
  return x ?? salir("Ese número no está en la lista.");
}

try { execSync("npx -y supabase@latest projects list", { cwd: raiz, stdio: "ignore" }); }
catch { salir("Primero inicia sesión en Supabase:  npx supabase login"); }

const token = process.env.DISCORD_BOT_TOKEN || await preguntar("Token del bot (no se verá al pegarlo): ", true);
async function discord(ruta, metodo = "GET", cuerpo) {
  const r = await fetch(`https://discord.com/api/v10${ruta}`, {
    method: metodo, headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
    body: cuerpo && JSON.stringify(cuerpo),
  });
  if (!r.ok) salir(`Discord respondió ${r.status} en ${ruta}: ${await r.text()}`);
  return r.json();
}

const app = await discord("/applications/@me");
const servidores = await discord("/users/@me/guilds");
if (!servidores.length) salir(`El bot todavía no está en ningún servidor. Invítalo con este enlace y vuelve a correr el script:
https://discord.com/oauth2/authorize?client_id=${app.id}&scope=bot+applications.commands&permissions=0`);
console.log("\nServidores:");
const servidor = await elegir("servidor", servidores);
console.log("\nRoles (quienes tengan el que elijas podrán usar el bot):");
const rol = await elegir("rol", (await discord(`/guilds/${servidor.id}/roles`)).filter((r) => r.name !== "@everyone" && !r.managed));

console.log("\n1/4 Migración de la base…");
supa(`db query --remote=${REF} -f supabase/migrations/20261226_minutas_discord.sql`);
console.log("\n2/4 Secretos y función…");
supa(`secrets set --project-ref ${REF} DISCORD_PUBLIC_KEY=${app.verify_key} DISCORD_GUILD_ID=${servidor.id} DISCORD_ROL_ID=${rol.id}`);
supa(`functions deploy discord-minutas --project-ref ${REF} --no-verify-jwt`);
console.log("\n3/4 Conectando Discord con la función…");
await discord("/applications/@me", "PATCH", { interactions_endpoint_url: `https://${REF}.supabase.co/functions/v1/discord-minutas` });
console.log("\n4/4 Registrando comandos…");
Object.assign(process.env, { DISCORD_APP_ID: app.id, DISCORD_GUILD_ID: servidor.id, DISCORD_BOT_TOKEN: token });
await import("./discord-registrar.mjs");
console.log("\nListo. Prueba /minuta iniciar en Discord. Falta publicar el botón del portal: avísale a Claude.");
