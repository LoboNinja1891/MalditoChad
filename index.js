const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const 【entity-express¦canonical_name=express】 = require('【entity-express¦canonical_name=express】');
const { MongoClient } = require('【entity-mongodb¦canonical_name=mongodb】');
const app = 【entity-express¦canonical_name=express】();
app.get('/', (req, res) => res.send('Malditochad online'));
app.listen(process.env.PORT || 3000);
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
const OWNER_ID = '430049928530624512';
const COLOR = 0x5865F2;
const SEP = '━━━ ✦ ━━━';
let db = {};
let coleccion = null;
async function conectarMongo() {
  const mongo = new MongoClient(process.env.MONGO_URI);
  await mongo.connect();
  coleccion = mongo.db('malditochad').collection('jugadores');
  const todos = await coleccion.find({}).toArray();
  for (const j of todos) db[j._id] = j;
  console.log('Mongo conectado, jugadores:', todos.length);
}
async function save(id) {
  if (!coleccion || !db[id]) return;
  await coleccion.updateOne({ _id: id }, { $set: db[id] }, { upsert: true });
}
const CLASES = [
  { id:'espadachin', nombre:'Espadachín', emoji:'⚔️', poder:14, vida:120 },
  { id:'asesino', nombre:'Asesino', emoji:'🗡️', poder:17, vida:90 },
  { id:'mago', nombre:'Mago', emoji:'🔮', poder:16, vida:95 },
  { id:'arquero', nombre:'Arquero', emoji:'🏹', poder:15, vida:100 },
  { id:'tanque', nombre:'Tanque', emoji:'🛡️', poder:11, vida:180 },
  { id:'curandero', nombre:'Curandero', emoji:'✨', poder:10, vida:110 }
];
const ITEMS = [
  { id:'arma-01', nombre:'Espada de Acero', emoji:'⚔️', precio:200, bonus:'+5 Poder', poder:5, vida:0 },
  { id:'acc-01', nombre:'Amuleto de Vida', emoji:'🧿', precio:150, bonus:'+50 Vida', poder:0, vida:50 }
];
function getRango(nivel) {
  if (nivel >= 30) return 'Rango S';
  if (nivel >= 20) return 'Rango A';
  if (nivel >= 12) return 'Rango B';
  if (nivel >= 8) return 'Rango C';
  if (nivel >= 4) return 'Rango D';
  return 'Rango E';
}
function embed(titulo, descripcion, color = COLOR) {
  return new EmbedBuilder().setTitle(titulo).setDescription(descripcion).setColor(color).setFooter({ text:'Malditochad · Piso 1' });
}
const pendientes = {};
client.on('messageCreate', async msg => {
  if (msg.author.bot) return;
  const id = msg.author.id;
  const args = msg.content.trim().split(/ +/);
  const cmd = args[0].toLowerCase();
  if (cmd === 'm!help') {
    return msg.reply({ embeds:[embed('📖 GUÍA DEL CAZADOR', `${SEP}\nSubí de rango, cerrá portales y avanzá de piso.\n\n**🌱 EMPEZAR**\n• \`m!start\` — Te tocan 3 clases, elegís 1\n• \`m!elegir 1\` — Elegir tu clase\n• \`m!perfil\` — Ver tu ficha\n\n**🌀 PROGRESAR**\n• \`m!portal\` — Entrar a un portal, ganar EXP y Oro\n• \`m!mision\` — Lo mismo que portal\n↳ Rangos: E → D → C → B → A → S\n\n**⚔️ PELEAR**\n• \`m!pelear @usuario\` — PvP, +100 Oro si ganás\n\n**🏮 TIENDA**\n• \`m!tienda\` — Ver items\n• \`m!comprar arma-01\` — Comprar por ID\n\n**❓** \`m!help\` — Esta guía`)] });
  }
  if (cmd === 'm!owner' && !args[1]) {
    if (id !== OWNER_ID) return msg.reply({ embeds:[embed('⛔ SOLO EL OWNER', `${SEP}\nEste comando es solo para el owner.`, 0xC0392B)] });
    return msg.reply({ embeds:[embed('👑 COMANDOS OWNER', `${SEP}\n**🎁 ITEM**\n• \`m!owner item @usuario arma-01\`\n**🪙 ORO**\n• \`m!owner oro @usuario 1000\`\n**⚔️ CLASE**\n• \`m!owner clase @usuario asesino\`\n↳ ID: espadachin asesino mago arquero tanque curandero`, 0xF1C40F)] });
  }
  if (cmd === 'm!start') {
    if (db[id]) return msg.reply({ embeds:[embed('⚠️ YA TENÉS CAZADOR', `${SEP}\nUsá \`m!perfil\` para ver tu ficha.`)] });
    const mezcladas = [...CLASES].sort(() => Math.random() - 0.5).slice(0, 3);
    pendientes[id] = mezcladas;
    const lista = mezcladas.map((c, i) => `• **${i + 1}.** ${c.emoji} **${c.nombre}**\n↳ Poder: ${c.poder} · Vida: ${c.vida}`).join('\n');
    return msg.reply({ embeds:[embed('🌀 DESPERTAR DEL CAZADOR', `${SEP}\n<@${id}>, el Sistema te despertó.\nElegí 1 clase de estas 3:\n\n${lista}\n\nEscribí \`m!elegir 1\`, \`m!elegir 2\` o \`m!elegir 3\``)] });
  }
  if (cmd === 'm!elegir') {
    if (db[id]) return msg.reply({ embeds:[embed('⚠️ YA TENÉS CLASE', `${SEP}\nUsá \`m!perfil\``)] });
    if (!pendientes[id]) return msg.reply({ embeds:[embed('⚠️ PRIMERO EMPEZÁ', `${SEP}\nUsá \`m!start\` para que te toquen 3 clases.`)] });
    const n = parseInt(args[1]);
    const c = pendientes[id][n - 1];
    if (!c) return msg.reply({ embeds:[embed('⚠️ ELEGÍ 1, 2 O 3', `${SEP}\nEjemplo: \`m!elegir 1\``)] });
    db[id] = { _id:id, nombre:msg.author.username, nivel:1, exp:0, oro:100, clase:c.nombre, claseId:c.id, poder:c.poder, vida:c.vida, victorias:0, derrotas:0, portales:0, inventario:[] };
    delete pendientes[id];
    await save(id);
    return msg.reply({ embeds:[embed('✨ CLASE ELEGIDA', `${SEP}\n<@${id}> ahora es ${c.emoji} **${c.nombre}**\n↳ Rango: **E** · Poder: **${c.poder}** · Vida: **${c.vida}**\n\nUsá \`m!perfil\` y \`m!portal\` para empezar.`, 0x2ECC71)] });
  }
  if (cmd === 'm!owner') {
    if (id !== OWNER_ID) return msg.reply({ embeds:[embed('⛔ SOLO EL OWNER', `${SEP}\nEste comando es solo para el owner.`, 0xC0392B)] });
    const tipo = (args[1] || '').toLowerCase();
    const target = msg.mentions.users.first();
    if (!target || !db[target.id]) return msg.reply({ embeds:[embed('👑 OWNER', `${SEP}\nEl usuario tiene que tener cazador con \`m!start\`\nUsá \`m!owner\` solo para la guía.`, 0xF1C40F)] });
    const t = db[target.id];
    if (tipo === 'oro' || tipo === 'yen') {
      const cant = parseInt(args[3]);
      if (!cant || cant <= 0) return msg.reply({ embeds:[embed('⚠️ CANTIDAD INVÁLIDA', `${SEP}\nEjemplo: \`m!owner oro @usuario 1000\``)] });
      t.oro += cant; await save(target.id);
      return msg.reply({ embeds:[embed('👑 REGALO DEL OWNER', `${SEP}\n<@${target.id}> recibió:\n\n• 🪙 **+${cant} Oro**\n↳ Nuevo saldo: **${t.oro}**`, 0xF1C40F)] });
    }
    if (tipo === 'item') {
      const item = ITEMS.find(i => i.id === (args[3] || '').toLowerCase());
      if (!item) return msg.reply({ embeds:[embed('⚠️ ITEM NO EXISTE', `${SEP}\nID: \`arma-01\`, \`acc-01\``)] });
      t.poder += item.poder; t.vida += item.vida;
      t.inventario.push(`${item.emoji} ${item.nombre}`); await save(target.id);
      return msg.reply({ embeds:[embed('👑 REGALO DEL OWNER', `${SEP}\n<@${target.id}> recibió:\n\n• ${item.emoji} \`${item.id}\` — **${item.nombre}**\n↳ Bonus: ${item.bonus}`, 0xF1C40F)] });
    }
    if (tipo === 'clase' || tipo === 'tecnica') {
      const c = CLASES.find(x => x.id === (args[3] || '').toLowerCase());
      if (!c) return msg.reply({ embeds:[embed('⚠️ CLASE NO EXISTE', `${SEP}\nID: espadachin asesino mago arquero tanque curandero`)] });
      t.clase = c.nombre; t.claseId = c.id; t.poder = c.poder; t.vida = c.vida; await save(target.id);
      return msg.reply({ embeds:[embed('👑 REGALO DEL OWNER', `${SEP}\n<@${target.id}> ahora es:\n\n• ${c.emoji} **${c.nombre}**\n↳ Poder: **${c.poder}** · Vida: **${c.vida}**`, 0xF1C40F)] });
    }
    return msg.reply({ embeds:[embed('👑 OWNER', `${SEP}\nUsá \`m!owner\` solo para la guía.`, 0xF1C40F)] });
  }
  if (!db[id]) return;
  const j = db[id];
  if (cmd === 'm!perfil') {
    const barra = '▰'.repeat(Math.floor(j.exp / 10)) + '▱'.repeat(10 - Math.floor(j.exp / 10));
    const inv = j.inventario.length ? j.inventario.join(', ') : 'Vacío';
    return msg.reply({ embeds:[embed(`👤 FICHA DE CAZADOR — ${j.nombre}`, `${SEP}\n**${getRango(j.nivel)}** · **Nivel:** ${j.nivel} · **Piso:** 1\n**EXP:** \`${barra}\` ${j.exp}/100\n\n• ⚔️ Clase: **${j.clase}**\n↳ Poder: **${j.poder}** · Vida: **${j.vida}**\n• 🪙 Oro: **${j.oro}**\n• ⚔️ Victorias: **${j.victorias}** · 💀 Derrotas: **${j.derrotas}**\n• 🌀 Portales cerrados: **${j.portales}**\n• 🎒 Inventario: ${inv}`)] });
  }
  if (cmd === 'm!portal' || cmd === 'm!mision') {
    const expGan = Math.floor(Math.random() * 40) + 20;
    const oroGan = Math.floor(Math.random() * 100) + 50;
    j.exp += expGan; j.oro += oroGan; j.portales++;
    let subio = '';
    if (j.exp >= 100) { j.nivel++; j.exp -= 100; j.poder += 3; subio = `\n\n🌟 **¡SUBISTE A NIVEL ${j.nivel}!**\n↳ Ahora sos **${getRango(j.nivel)}**`; }
    await save(id);
    return msg.reply({ embeds:[embed('🌀 PORTAL CERRADO', `${SEP}\nDerrotaste a los monstruos del portal.\n\n• 🧪 **+${expGan} EXP**\n• 🪙 **+${oroGan} Oro**\n↳ Portales cerrados: **${j.portales}**${subio}`, 0x2ECC71)] });
  }
  if (cmd === 'm!pelear') {
    const rival = msg.mentions.users.first();
    if (!rival) return msg.reply({ embeds:[embed('⚔️ PvP', `${SEP}\nUsá \`m!pelear @usuario\``)] });
    if (!db[rival.id]) return msg.reply({ embeds:[embed('⚠️ SIN CAZADOR', `${SEP}\nQue use \`m!start\``)] });
    const el = db[rival.id];
    const miPoder = j.poder + Math.floor(Math.random() * 20);
    const suPoder = el.poder + Math.floor(Math.random() * 20);
    if (miPoder > suPoder) {
      j.victorias++; j.oro += 100; j.exp += 30; el.derrotas++;
      await save(id); await save(rival.id);
      return msg.reply({ embeds:[embed('🏆 VICTORIA', `${SEP}\n**${j.nombre}** (${miPoder}) venció a **${el.nombre}** (${suPoder})\n\n• 🪙 **+100 Oro**\n• 🧪 **+30 EXP**`, 0x2ECC71)] });
    } else {
      el.victorias++; el.oro += 100; el.exp += 30; j.derrotas++;
      await save(id); await save(rival.id);
      return msg.reply({ embeds:[embed('💀 DERROTA', `${SEP}\n**${el.nombre}** (${suPoder}) te venció (${miPoder})`, 0xC0392B)] });
    }
  }
  if (cmd === 'm!tienda') {
    const lista = ITEMS.map(i => `• ${i.emoji} \`${i.id}\` — **${i.nombre}** | 🔵 Raro\n↳ Bonus: ${i.bonus}\n↳ Precio: ${i.precio} Oro`).join('\n');
    return msg.reply({ embeds:[embed('🏮 TIENDA DEL PISO 1', `Usá: \`m!comprar <id>\`\n${SEP}\n${lista}\n\nTu Oro: **${j.oro}**`)] });
  }
  if (cmd === 'm!comprar') {
    const item = ITEMS.find(i => i.id === (args[1] || '').toLowerCase());
    if (!item) return msg.reply({ embeds:[embed('⚠️ ITEM NO EXISTE', `${SEP}\nUsá \`m!tienda\``)] });
    if (j.oro < item.precio) return msg.reply({ embeds:[embed('⚠️ ORO INSUFICIENTE', `${SEP}\nNecesitás **${item.precio}** y tenés **${j.oro}**.`)] });
    j.oro -= item.precio; j.poder += item.poder; j.vida += item.vida;
    j.inventario.push(`${item.emoji} ${item.nombre}`); await save(id);
    return msg.reply({ embeds:[embed('🛒 COMPRA REALIZADA', `${SEP}\n• ${item.emoji} \`${item.id}\` — **${item.nombre}**\n↳ Bonus: ${item.bonus}\n↳ Oro restante: **${j.oro}**`, 0x2ECC71)] });
  }
});
conectarMongo().then(() => client.login(process.env.TOKEN)).catch(e => { console.error('Error Mongo:', e.message); client.login(process.env.TOKEN); });
