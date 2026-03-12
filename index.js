const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const TOKEN = "MTQ4MTM4Mzk0ODAzMzcyMDQ3MQ.GCIKrw.0lloxEA1WIVMptztOcDEbdZoLa8jUZ-hrzLoJ4";

// IDS de usuarios protegidos
const protectedUsers = [
"1433565083245609040",
"1395343686434553876"
];

const warnings = {};

client.once("ready", () => {
  console.log(`Bot encendido como ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {

  if (message.author.bot) return;

  // 🚫 BLOQUEAR MENCIONES
  if (message.mentions.users.size > 0) {

    const blocked = message.mentions.users.some(user => protectedUsers.includes(user.id));

    if (blocked) {

      await message.delete().catch(() => {});

      const userId = message.author.id;

      if (!warnings[userId]) warnings[userId] = 0;

      warnings[userId]++;

      const warnMsg = await message.channel.send(
        `${message.author} NO PUEDES MENCIONAR A ESTE USUARIO`
      );

      // borrar aviso en 20 segundos
      setTimeout(() => {
        warnMsg.delete().catch(() => {});
      }, 20000);

      // ⏱️ TIMEOUT DESPUES DE 2
      if (warnings[userId] >= 2) {

        try {

          await message.member.timeout(5 * 60 * 1000, "Mencionar usuarios protegidos");

          const timeoutMsg = await message.channel.send(
            `${message.author} recibió timeout por 5 minutos por mencionar usuarios protegidos.`
          );

          setTimeout(() => {
            timeoutMsg.delete().catch(() => {});
          }, 20000);

          warnings[userId] = 0;

        } catch (err) {
          console.log(err);
        }

      }

      return;
    }
  }

  // 📩 COMANDO PARA ENVIAR DM
  if (message.content.startsWith("!wl")) {

    const user = message.mentions.users.first();
    if (!user) return message.reply("Menciona a un usuario.");

    const args = message.content.split(" ").slice(2).join(" ");

    const embed = new EmbedBuilder()
      .setColor("Blue")
      .setTitle("Mensaje del Servidor")
      .setDescription(args);

    try {
      await user.send({ embeds: [embed] });
      message.reply("Mensaje enviado al privado.");
    } catch {
      message.reply("No pude enviar el DM.");
    }

  }

});

client.login(TOKEN);