// Registra los comandos del bot de minutas en el servidor de Discord. Se corre una vez (y si cambian).
//   PowerShell:  $env:DISCORD_APP_ID="…"; $env:DISCORD_GUILD_ID="…"; $env:DISCORD_BOT_TOKEN="…"; node scripts/discord-registrar.mjs
// El token NO se guarda en el repo.
const { DISCORD_APP_ID: app, DISCORD_GUILD_ID: guild, DISCORD_BOT_TOKEN: token } = process.env;
if (!app || !guild || !token) {
  console.error("Faltan DISCORD_APP_ID, DISCORD_GUILD_ID o DISCORD_BOT_TOKEN.");
  process.exit(1);
}

const TEXTO = 3, SUB = 1;
const comandos = [
  {
    name: "minuta", description: "Minuta de una reunión del portal",
    options: [
      { type: SUB, name: "iniciar", description: "Abrir la minuta de una reunión en este canal", options: [
        { type: TEXTO, name: "reunion", description: "Cuál reunión", required: true, autocomplete: true },
      ] },
      { type: SUB, name: "ver", description: "Ver lo anotado" },
      { type: SUB, name: "cerrar", description: "Terminar la minuta de este canal" },
    ],
  },
  {
    name: "anotar", description: "Agregar una línea a la minuta abierta",
    options: [
      { type: TEXTO, name: "texto", description: "Qué anotar", required: true, max_length: 1500 },
      { type: TEXTO, name: "tipo", description: "Por defecto, nota", choices: [
        { name: "Nota", value: "nota" }, { name: "Acuerdo", value: "acuerdo" }, { name: "Tarea", value: "tarea" },
      ] },
    ],
  },
];

const r = await fetch(`https://discord.com/api/v10/applications/${app}/guilds/${guild}/commands`, {
  method: "PUT",
  headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify(comandos),
});
if (!r.ok) {
  console.error("Discord respondió", r.status, await r.text());
  process.exit(1);
}
console.log("Comandos registrados: /minuta y /anotar");
