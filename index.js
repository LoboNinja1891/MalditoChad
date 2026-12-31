const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const express = require('express');
const fs = require('fs');
const app = express();
app.get('/', (req, res) => res.send('Malditochad online'));
app.listen(process.env.PORT || 3000);
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
const OWNER_ID = '430049928530624512';
const COLOR = 0x7B1FA2;
const SEP = '━━━ ✦ ━━━';
let db = {};
if (fs.existsSync('db.json')) db = JSON.parse(fs.readFileSync('db.json'));
function save() { fs.writeFileSync('db.json', JSON.stringify(db)); }
const TECNICAS = [
  { id:'sombras', nombre:'10 Sombras', emoji:'🐺', poder:15 },
  { id:'proporcion', nombre:'Proporción', emoji:'📐', poder:12 },
  { id:'sangre', nombre:'Sangre', emoji:'🩸', poder:13 },
  { id:'manipulacion', nombre:'Manipulación de Maldiciones', emoji:'👹', poder:16 },
  { id:'construccion', nombre:'Construcción', emoji:'🔨', poder:11 },
  { id:'limitless', nombre:'Limitless / Infinito', emoji:'♾️', poder:25 }
];
const ITEMS = [
  { id:'arma-01', nombre:'Espada Maldita', emoji:'🗡️', precio:200, bonus:'+5 Poder', poder:5, energia:0 },
  { id:'acc-01', nombre:'Talismán de Energía', emoji:'🧿', precio:150, bonus:'+50 Energía', poder:0, energia:50 }
];
function getGrado(nivel) {
  if (nivel >= 30) return 'Grado Especial';
  if (nivel >= 20) return '1er Grado';
  if (nivel >= 12) return '2do Grado';
  if (nivel >= 6) return '3er Grado';
  return '4to Grado';
}
function embed(titulo, descripcion, color = COLOR) {
  return new EmbedBuilder().setTitle(titulo).setDescription(descripcion).setColor(color).setFooter({ text:'Malditochad · Escuela de Hechicería' });
}
client.on('messageCreate', async msg => {
  if (msg.author.bot) return;
  const id = msg.author.id;
  const args = msg.content.trim().split(/ +/);
  const cmd = args[0].toLowerCase();

  if (cmd === 'm!help') {
    return msg.reply({ embeds:[embed('📖 GUÍA MALDITOCHAD', `${SEP}\nBienvenido a la Escuela de Hechicería.\nCreá tu hechicero, hacé misiones, subí de grado y peleá contra otros.\n\n**🌱 EMPEZAR**\n• \`m!start\` — Crear tu hechicero y recibir tu técnica\n• \`m!perfil\` — Ver tu ficha, grado, Yen e inventario\n\n**📜 PROGRESAR**\n• \`m!mision\` — Exorcizar una maldición, ganar EXP y Yen\n↳ Al llegar a 100 EXP subís de nivel\n↳ Grados: 4to → 3er → 2do → 1er → Especial\n\n**⚔️ PELEAR**\n• \`m!pelear @usuario\` — PvP contra otro hechicero\n↳ Si ganás: +100 Yen y +30 EXP\n\n**🏮 TIENDA**\n• \`m!tienda\` — Ver items y sus ID\n• \`m!comprar arma-01\` — Comprar con el ID del item\n\n**❓ AYUDA**\n• \`m!help\` — Esta guía`)] });
  }

  if (cmd === 'm!owner' && !args[1]) {
    if (id !== OWNER_ID) return msg.reply({ embeds:[embed('⛔ SOLO EL OWNER', `${SEP}\nEste comando es solo para el owner del bot.`, 0xC0392B)] });
    return msg.reply({ embeds:[embed('👑 COMANDOS OWNER', `${SEP}\nSolo vos podés usar estos comandos.\n\n**🎁 REGALAR ITEM**\n• \`m!owner item @usuario arma-01\`\n• \`m!owner item @usuario acc-01\`\n↳ Se aplica el bonus y queda en su inventario\n\n**💴 REGALAR YEN**\n• \`m!owner yen @usuario 1000\`\n↳ Cambiá 1000 por la cantidad que quieras\n\n**🩸 REGALAR TÉCNICA**\n• \`m!owner tecnica @usuario sangre\`\n↳ ID: \`sangre\` \`sombras\` \`proporcion\`\n↳ \`manipulacion\` \`construccion\` \`limitless\`\n\n⚠️ El usuario tiene que tener personaje con \`m!start\``, 0xF1C40F)] });
  }

  if (cmd === 'm!start') {
    if (db[id]) return msg.reply({ embeds:[embed('⚠️ YA TENÉS HECHICERO', `${SEP}\nYa tenés tu personaje creado.\n\nUsá \`m!perfil\` para ver tu ficha.`)] });
    const t = TECNICAS[Math.floor(Math.random() * TECNICAS.length)];
    db[id] = { nombre:msg.author.username, nivel:1, exp:0, yen:100, energia:100, tecnica:t.nombre, tecnicaId:t.id, poder:t.poder, victorias:0, derrotas:0, misiones:0, inventario:[] };
    save();
    return msg.reply({ embeds:[embed('🩸 DESPERTAR MALDITO', `${SEP}\n<@${id}>, tu energía maldita despertó.\n\n• ${t.emoji} \`tec-${t.id}\` — **${t.nombre}** | 🔴 Común\n↳ Poder: **${t.poder}**\n↳ Grado inicial: **4to Grado**\n\nUsá \`m!perfil\` para ver tu ficha.\nUsá \`m!help\` para ver la guía.`)] });
  }

  if (cmd === 'm!owner') {
    if (id !== OWNER_ID) return msg.reply({ embeds:[embed('⛔ SOLO EL OWNER', `${SEP}\nEste comando es solo para el owner del bot.`, 0xC0392B)] });
    const tipo = (args[1] || '').toLowerCase();
    const target = msg.mentions.users.first();
    if (!target || !db[target.id]) return msg.reply({ embeds:[embed('👑 OWNER', `${SEP}\nEl usuario tiene que tener personaje con \`m!start\`\n\nUsá \`m!owner\` solo para ver la guía owner.`, 0xF1C40F)] });
    const t = db[target.id];
    if (!t.inventario) t.inventario = [];
    if (tipo === 'yen') {
      const cant = parseInt(args[3]);
      if (!cant || cant <= 0) return msg.reply({ embeds:[embed('⚠️ CANTIDAD INVÁLIDA', `${SEP}\nEjemplo: \`m!owner yen @usuario 1000\``)] });
      t.yen += cant; save();
      return msg.reply({ embeds:[embed('👑 REGALO DEL OWNER', `${SEP}\n<@${target.id}> recibió:\n\n• 💴 **+${cant} Yen**\n↳ Nuevo saldo: **${t.yen} Yen**`, 0xF1C40F)] });
    }
    if (tipo === 'item') {
      const item = ITEMS.find(i => i.id === (args[3] || '').toLowerCase());
      if (!item) return msg.reply({ embeds:[embed('⚠️ ITEM NO EXISTE', `${SEP}\nID válidos: \`arma-01\`, \`acc-01\``)] });
      t.poder += item.poder; t.energia += item.energia;
      t.inventario.push(`${item.emoji} ${item.nombre}`); save();
      return msg.reply({ embeds:[embed('👑 REGALO DEL OWNER', `${SEP}\n<@${target.id}> recibió:\n\n• ${item.emoji} \`${item.id}\` — **${item.nombre}**\n↳ Bonus aplicado: ${item.bonus}`, 0xF1C40F)] });
    }
    if (tipo === 'tecnica') {
      const tec = TECNICAS.find(x => x.id === (args[3] || '').toLowerCase());
      if (!tec) return msg.reply({ embeds:[embed('⚠️ TÉCNICA NO EXISTE', `${SEP}\nID válidos: \`sangre\`, \`sombras\`, \`proporcion\`, \`manipulacion\`, \`construccion\`, \`limitless\``)] });
      t.tecnica = tec.nombre; t.tecnicaId = tec.id; t.poder = tec.poder; save();
      return msg.reply({ embeds:[embed('👑 REGALO DEL OWNER', `${SEP}\n<@${target.id}> recibió una técnica:\n\n• ${tec.emoji} \`tec-${tec.id}\` — **${tec.nombre}**\n↳ Poder: **${tec.poder}**`, 0xF1C40F)] });
    }
    return msg.reply({ embeds:[embed('👑 OWNER', `${SEP}\nUsá \`m!owner\` solo para ver la guía owner.`, 0xF1C40F)] });
  }

  if (!db[id]) return;
  const j = db[id];
  if (!j.inventario) j.inventario = [];
  if (!j.misiones) j.misiones = 0;

  if (cmd === 'm!perfil') {
    const barra = '▰'.repeat(Math.floor(j.exp / 10)) + '▱'.repeat(10 - Math.floor(j.exp / 10));
    const inv = j.inventario.length ? j.inventario.join(', ') : 'Vacío';
    return msg.reply({ embeds:[embed(`👤 FICHA DE HECHICERO — ${j.nombre}`, `${SEP}\n**Grado:** ${getGrado(j.nivel)} · **Nivel:** ${j.nivel}\n**EXP:** \`${barra}\` ${j.exp}/100\n\n• 🩸 Técnica: **${j.tecnica}**\n↳ Poder: **${j.poder}**\n↳ Dominio: 🔒 Nivel 15\n• 💴 Yen: **${j.yen}**\n• ⚡ Energía Maldita: **${j.energia}**\n• ⚔️ Victorias: **${j.victorias}** · 💀 Derrotas: **${j.derrotas}**\n• 📜 Misiones: **${j.misiones}**\n• 🎒 Inventario: ${inv}`)] });
  }
  if (cmd === 'm!mision') {
    const expGan = Math.floor(Math.random() * 40) + 20;
    const yenGan = Math.floor(Math.random() * 100) + 50;
    j.exp += expGan; j.yen += yenGan; j.misiones++;
    let subio = '';
    if (j.exp >= 100) { j.nivel++; j.exp -= 100; j.poder += 3; subio = `\n\n🌟 **¡SUBISTE A NIVEL ${j.nivel}!**\n↳ Ahora sos **${getGrado(j.nivel)}**`; }
    save();
    return msg.reply({ embeds:[embed('📜 MISIÓN COMPLETADA', `${SEP}\nExorcizaste una maldición de 4to Grado.\n\n• 🧪 **+${expGan} EXP**\n• 💴 **+${yenGan} Yen**\n↳ Misiones completadas: **${j.misiones}**${subio}`, 0x2ECC71)] });
  }
  if (cmd === 'm!pelear') {
    const rival = msg.mentions.users.first();
    if (!rival) return msg.reply({ embeds:[embed('⚔️ PvP', `${SEP}\nUsá \`m!pelear @usuario\``)] });
    if (!db[rival.id]) return msg.reply({ embeds:[embed('⚠️ SIN PERSONAJE', `${SEP}\nEse usuario todavía no tiene hechicero.\n↳ Que use \`m!start\``)] });
    const el = db[rival.id];
    const miPoder = j.poder + Math.floor(Math.random() * 20);
    const suPoder = el.poder + Math.floor(Math.random() * 20);
    if (miPoder > suPoder) {
      j.victorias++; j.yen += 100; j.exp += 30; el.derrotas++; save();
      return msg.reply({ embeds:[embed('🏆 VICTORIA', `${SEP}\n**${j.nombre}** (${miPoder}) venció a **${el.nombre}** (${suPoder})\n\n• 💴 **+100 Yen**\n• 🧪 **+30 EXP**`, 0x2ECC71)] });
    } else {
      el.victorias++; el.yen += 100; el.exp += 30; j.derrotas++; save();
      return msg.reply({ embeds:[embed('💀 DERROTA', `${SEP}\n**${el.nombre}** (${suPoder}) te venció (${miPoder})\n\n↳ ${el.nombre} ganó **+100 Yen**`, 0xC0392B)] });
    }
  }
  if (cmd === 'm!tienda') {
    const lista = ITEMS.map(i => `• ${i.emoji} \`${i.id}\` — **${i.nombre}** | 🔵 Rara\n↳ Bonus: ${i.bonus}\n↳ Precio: ${i.precio} Yen`).join('\n');
    return msg.reply({ embeds:[embed('🏮 TIENDA MALDITA', `Usá: \`m!comprar <id>\`\n${SEP}\n${lista}\n\nTu Yen: **${j.yen}**`)] });
  }
  if (cmd === 'm!comprar') {
    const item = ITEMS.find(i => i.id === (args[1] || '').toLowerCase());
    if (!item) return msg.reply({ embeds:[embed('⚠️ ITEM NO EXISTE', `${SEP}\nUsá \`m!tienda\` para ver los ID.`)] });
    if (j.yen < item.precio) return msg.reply({ embeds:[embed('⚠️ YEN INSUFICIENTE', `${SEP}\nNecesitás **${item.precio} Yen** y tenés **${j.yen} Yen**.`)] });
    j.yen -= item.precio; j.poder += item.poder; j.energia += item.energia;
    j.inventario.push(`${item.emoji} ${item.nombre}`); save();
    return msg.reply({ embeds:[embed('🛒 COMPRA REALIZADA', `${SEP}\n• ${item.emoji} \`${item.id}\` — **${item.nombre}**\n↳ Bonus aplicado: ${item.bonus}\n↳ Yen restante: **${j.yen}**`, 0x2ECC71)] });
  }
});
client.login(process.env.TOKEN);
