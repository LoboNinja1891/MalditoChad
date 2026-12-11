const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const express = require('express');
const fs = require('fs');
const app = express();
app.get('/', (req,res) => res.send('Malditochad online'));
app.listen(3000);
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
let db = {};
if (fs.existsSync('db.json')) db = JSON.parse(fs.readFileSync('db.json'));
function save(){ fs.writeFileSync('db.json', JSON.stringify(db)); }
const TECNICAS = [
  { nombre: "10 Sombras", poder: 15 },
  { nombre: "Proporción", poder: 12 },
  { nombre: "Sangre", poder: 13 },
  { nombre: "Manipulación de Maldiciones", poder: 16 },
  { nombre: "Construcción", poder: 11 },
  { nombre: "Limitless / Infinito", poder: 25 }
];
function getGrado(nivel){
  if(nivel >= 30) return "Grado Especial";
  if(nivel >= 20) return "1er Grado";
  if(nivel >= 12) return "2do Grado";
  if(nivel >= 6) return "3er Grado";
  return "4to Grado";
}
client.on('messageCreate', async msg => {
  if(msg.author.bot) return;
  const id = msg.author.id;
  const args = msg.content.trim().split(/ +/);
  const cmd = args[0].toLowerCase();
  if(cmd === 'n!start'){
    if(db[id]) return msg.reply("Ya tenés tu hechicero, usá `n!perfil`");
    const t = TECNICAS[Math.floor(Math.random()*TECNICAS.length)];
    db[id] = { nombre: msg.author.username, nivel:1, exp:0, yen:100, energia:100, tecnica: t.nombre, poder: t.poder, victorias:0, derrotas:0 };
    save();
    return msg.reply(`🔥 ¡Bienvenido al mundo de Jujutsu Kaisen!\nTu técnica es: **${t.nombre}**\nGrado: 4to Grado\nUsá \`n!perfil\` para ver tu ficha.`);
  }
  if(!db[id]) return;
  if(cmd === 'n!perfil'){
    const j = db[id];
    const embed = new EmbedBuilder().setTitle(`Perfil de ${j.nombre}`).setDescription(`**Grado:** ${getGrado(j.nivel)}\n**Nivel:** ${j.nivel}\n**EXP:** ${j.exp}/100\n**Yen:** ${j.yen}\n**Energía Maldita:** ${j.energia}\n**Técnica:** ${j.tecnica}\n**Poder:** ${j.poder}\n**Victorias:** ${j.victorias} | **Derrotas:** ${j.derrotas}`).setColor(0x8B0000);
    return msg.reply({ embeds: [embed] });
  }
  if(cmd === 'n!mision'){
    const j = db[id];
    const expGan = Math.floor(Math.random()*40)+20;
    const yenGan = Math.floor(Math.random()*100)+50;
    j.exp += expGan; j.yen += yenGan;
    let subio = "";
    if(j.exp >= 100){ j.nivel++; j.exp = j.exp-100; j.poder+=3; subio = `\n¡SUBISTE A NIVEL ${j.nivel}! Ahora sos ${getGrado(j.nivel)}`; }
    save();
    return msg.reply(`Exorcizaste una maldición Grado 4!\n+${expGan} EXP\n+${yenGan} Yen${subio}`);
  }
  if(cmd === 'n!pelear'){
    const rival = msg.mentions.users.first();
    if(!rival) return msg.reply("Usá `n!pelear @alguien`");
    if(!db[rival.id]) return msg.reply("Ese usuario todavía no tiene personaje. Que use `n!start`");
    const yo = db[id]; const el = db[rival.id];
    const miPoder = yo.poder + Math.floor(Math.random()*20);
    const suPoder = el.poder + Math.floor(Math.random()*20);
    if(miPoder > suPoder){ yo.victorias++; yo.yen+=100; yo.exp+=30; el.derrotas++; save(); return msg.reply(`¡GANASTE! ${yo.nombre} (${miPoder}) venció a ${el.nombre} (${suPoder})\n+100 Yen | +30 EXP`); }
    else { el.victorias++; el.yen+=100; el.exp+=30; yo.derrotas++; save(); return msg.reply(`PERDISTE ${el.nombre} (${suPoder}) te venció (${miPoder})\n${el.nombre} ganó +100 Yen`); }
  }
  if(cmd === 'n!tienda'){
    return msg.reply(`TIENDA MALDITA\n1. Espada Maldita - 200 Yen - \`n!comprar espada\`\n2. Talismán de Energía - 150 Yen - \`n!comprar talisman\`\nTenés: ${db[id].yen} Yen`);
  }
  if(cmd === 'n!comprar'){
    const j = db[id];
    const item = args[1];
    if(item === 'espada' && j.yen >= 200){ j.yen-=200; j.poder+=5; save(); return msg.reply(`Compraste Espada Maldita! Poder +5. Te quedan ${j.yen} Yen`); }
    if(item === 'talisman' && j.yen >= 150){ j.yen-=150; j.energia+=50; save(); return msg.reply(`Compraste Talismán! Energía +50. Te quedan ${j.yen} Yen`); }
    return msg.reply("No tenés suficiente Yen o el item no existe. Usá `n!tienda`");
  }
  if(cmd === 'n!help'){
    return msg.reply(`AYUDA MALDITOCHAD\n\`n!start\` - Crear tu hechicero\n\`n!perfil\` - Ver tu ficha real\n\`n!mision\` - Ganar EXP y Yen\n\`n!pelear @usuario\` - Pelear PvP\n\`n!tienda\` - Ver tienda`);
  }
});
client.login(process.env.TOKEN);
