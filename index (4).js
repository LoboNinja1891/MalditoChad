const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');
const { MongoClient } = require('mongodb');
const app = express();
app.get('/', (req,res)=>res.send('Malditochad online'));
app.listen(process.env.PORT || 3000);
const client = new Client({ intents:[GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
const OWNER_ID='430049928530624512';
const COLOR=0x5865F2;
const SEP='━━━ ✦ ━━━';
let db={}; let coleccion=null;
async function conectarMongo(){
  const mongo=new MongoClient(process.env.MONGO_URI);
  await mongo.connect();
  coleccion=mongo.db('malditochad').collection('jugadores');
  const todos=await coleccion.find({}).toArray();
  for(const j of todos) db[j._id]=j;
  console.log('Mongo conectado, jugadores:',todos.length);
}
async function save(id){ if(coleccion && db[id]) await coleccion.updateOne({_id:id},{$set:db[id]},{upsert:true}); }
const CLASES=[
 {id:'espadachin',nombre:'Espadachín',emoji:'⚔️',poder:14,vida:120},
 {id:'asesino',nombre:'Asesino',emoji:'🗡️',poder:17,vida:90},
 {id:'mago',nombre:'Mago',emoji:'🔮',poder:16,vida:95},
 {id:'arquero',nombre:'Arquero',emoji:'🏹',poder:15,vida:100},
 {id:'tanque',nombre:'Tanque',emoji:'🛡️',poder:11,vida:180},
 {id:'curandero',nombre:'Curandero',emoji:'✨',poder:10,vida:110}
];
// Armas inventadas con nombre propio. Canon solo cuando el owner lo pida.
const ITEMS=[
 {id:'arma-01',nombre:'Colmillo de Acero Gris',tipo:'Arma',emoji:'⚔️',rareza:'⚪ Común',precio:200,poder:5,vida:0},
 {id:'arma-02',nombre:'Daga del Alba Rota',tipo:'Arma',emoji:'🗡️',rareza:'🔵 Raro',precio:450,poder:9,vida:0},
 {id:'arma-03',nombre:'Báculo de Ceniza Azul',tipo:'Arma',emoji:'🔮',rareza:'🔵 Raro',precio:450,poder:9,vida:10},
 {id:'arma-04',nombre:'Arco de Raíz Negra',tipo:'Arma',emoji:'🏹',rareza:'🟣 Épico',precio:900,poder:14,vida:0},
 {id:'arma-05',nombre:'Mandoble del Juicio',tipo:'Arma',emoji:'⚔️',rareza:'🟣 Épico',precio:1000,poder:15,vida:20},
 {id:'acc-01',nombre:'Amuleto de Vida',tipo:'Accesorio',emoji:'🧿',rareza:'⚪ Común',precio:150,poder:0,vida:50},
 {id:'acc-02',nombre:'Capa del Conquistador Menor',tipo:'Accesorio',emoji:'🧥',rareza:'🔴 Mítico',precio:2500,poder:20,vida:30},
 {id:'acc-03',nombre:'Anillo de Sangre Fría',tipo:'Accesorio',emoji:'💍',rareza:'🟣 Épico',precio:800,poder:8,vida:25}
];
function getRango(n){ if(n>=30)return'Rango S'; if(n>=20)return'Rango A'; if(n>=12)return'Rango B'; if(n>=8)return'Rango C'; if(n>=4)return'Rango D'; return'Rango E'; }
function embed(t,d,c=COLOR){ return new EmbedBuilder().setTitle(t).setDescription(d).setColor(c).setFooter({text:'Malditochad • Piso 1'}); }
function itemPorId(id){ return ITEMS.find(i=>i.id===id); }
function asegurar(j){
  if(!Array.isArray(j.inventario)) j.inventario=[];
  // convierte inventario viejo de textos a IDs cuando se reconoce
  j.inventario=j.inventario.map(x=>{
    if(itemPorId(x)) return x;
    const f=ITEMS.find(i=>String(x).includes(i.nombre) || String(x).includes('Espada de Acero') && i.id==='arma-01');
    return f?f.id:x;
  }).filter(x=>itemPorId(x));
  if(!j.equipado) j.equipado={A:null,B:null};
}
function bonus(j){
  asegurar(j); let p=0,v=0;
  for(const s of ['A','B']){ const it=itemPorId(j.equipado[s]); if(it){p+=it.poder;v+=it.vida;} }
  return {poder:p,vida:v};
}
function stats(j){ const b=bonus(j); return {poder:j.poder+b.poder, vida:j.vida+b.vida}; }
const IMG='https://raw.githubusercontent.com/LoboNinja1891/MalditoChad/main/';
function textoItem(it){ return `**${it.nombre}** | ${it.rareza}\n↳ +${it.poder} Poder · +${it.vida} Vida · \`${it.id}\``; }
const pendientes={};

client.on('messageCreate', async msg=>{
 if(msg.author.bot) return;
 const id=msg.author.id;
 const args=msg.content.trim().split(/ +/);
 const cmd=args[0].toLowerCase();

 if(cmd==='m!help'){
  return msg.reply({embeds:[embed('📖 GUÍA DEL CAZADOR',`${SEP}\nSubí de rango, cerrá portales y avanzá de piso.\n\n**🌱 EMPEZAR**\n• \`m!start\` — Te tocan 3 clases, elegís 1\n• \`m!elegir 1\` — Elegir tu clase\n• \`m!perfil\` — Ver tu ficha\n\n**🎒 EQUIPO**\n• \`m!inventario\` — Panel con botones Equipar Ranura A / B y Desequipar\n• \`m!tienda\` — Ver items\n• \`m!item arma-01\` — Ver dibujo del item\n• \`m!comprar arma-01\` — Comprar por ID, va al inventario\n\n**🌀 PROGRESAR**\n• \`m!portal\` — EXP y Oro\n• \`m!pelear @usuario\` — PvP, +100 Oro si ganás\n↳ Rangos: E → D → C → B → A → S`)]});
 }
 if(cmd==='m!owner' && !args[1]){
  if(id!==OWNER_ID) return msg.reply({embeds:[embed('⛔ SOLO EL OWNER',`${SEP}\nEste comando es solo para el owner.`,0xC0392B)]});
  return msg.reply({embeds:[embed('👑 COMANDOS OWNER',`${SEP}\n**🎁 ITEM**\n• \`m!owner item @usuario arma-01\`\n**🪙 ORO**\n• \`m!owner oro @usuario 1000\`\n**⚔️ CLASE**\n• \`m!owner clase @usuario asesino\`\n↳ ID: espadachin asesino mago arquero tanque curandero`,0xF1C40F)]});
 }
 if(cmd==='m!start'){
  if(db[id]) return msg.reply({embeds:[embed('⚠️ YA TENÉS CAZADOR',`${SEP}\nUsá \`m!perfil\``)]});
  const mezcladas=[...CLASES].sort(()=>Math.random()-0.5).slice(0,3);
  pendientes[id]=mezcladas;
  const lista=mezcladas.map((c,i)=>`• **${i+1}.** ${c.emoji} **${c.nombre}**\n↳ Poder: ${c.poder} · Vida: ${c.vida}`).join('\n');
  return msg.reply({embeds:[embed('🌀 DESPERTAR DEL CAZADOR',`${SEP}\n<@${id}>, el Sistema te despertó.\nElegí 1 clase de estas 3:\n\n${lista}\n\nEscribí \`m!elegir 1\`, \`m!elegir 2\` o \`m!elegir 3\``)]});
 }
 if(cmd==='m!elegir'){
  if(db[id]) return msg.reply({embeds:[embed('⚠️ YA TENÉS CLASE',`${SEP}\nUsá \`m!perfil\``)]});
  if(!pendientes[id]) return msg.reply({embeds:[embed('⚠️ PRIMERO EMPEZÁ',`${SEP}\nUsá \`m!start\``)]});
  const c=pendientes[id][parseInt(args[1])-1];
  if(!c) return msg.reply({embeds:[embed('⚠️ ELEGÍ 1, 2 O 3',`${SEP}\nEjemplo: \`m!elegir 1\``)]});
  db[id]={_id:id,nombre:msg.author.username,nivel:1,exp:0,oro:100,clase:c.nombre,claseId:c.id,poder:c.poder,vida:c.vida,victorias:0,derrotas:0,portales:0,inventario:[],equipado:{A:null,B:null}};
  delete pendientes[id]; await save(id);
  return msg.reply({embeds:[embed('✨ CLASE ELEGIDA',`${SEP}\n<@${id}> ahora es ${c.emoji} **${c.nombre}**\n↳ Rango: **E** · Poder: **${c.poder}** · Vida: **${c.vida}**`,0x2ECC71)]});
 }
 if(cmd==='m!owner'){
  if(id!==OWNER_ID) return msg.reply({embeds:[embed('⛔ SOLO EL OWNER',`${SEP}\nEste comando es solo para el owner.`,0xC0392B)]});
  const tipo=(args[1]||'').toLowerCase(); const target=msg.mentions.users.first();
  if(!target || !db[target.id]) return msg.reply({embeds:[embed('👑 OWNER',`${SEP}\nEl usuario tiene que tener cazador con \`m!start\``,0xF1C40F)]});
  const t=db[target.id]; asegurar(t);
  if(tipo==='oro'||tipo==='yen'){
    const cant=parseInt(args[3]); if(!cant||cant<=0) return msg.reply('Cantidad inválida. Ejemplo: `m!owner oro @usuario 1000`');
    t.oro+=cant; await save(target.id);
    return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',`${SEP}\n<@${target.id}> recibió 🪙 **+${cant} Oro**\n↳ Nuevo saldo: **${t.oro}**`,0xF1C40F)]});
  }
  if(tipo==='item'){
    const item=itemPorId((args[3]||'').toLowerCase());
    if(!item) return msg.reply({embeds:[embed('⚠️ ITEM NO EXISTE',`${SEP}\nID: ${ITEMS.map(i=>'`'+i.id+'`').join(' ')}`)]});
    t.inventario.push(item.id); await save(target.id);
    return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',`${SEP}\n<@${target.id}> recibió:\n\n${textoItem(item)}\n↳ Va a su inventario, se equipa con \`m!inventario\``,0xF1C40F)]});
  }
  if(tipo==='clase'||tipo==='tecnica'){
    const c=CLASES.find(x=>x.id===(args[3]||'').toLowerCase());
    if(!c) return msg.reply('Clase no existe. ID: espadachin asesino mago arquero tanque curandero');
    t.clase=c.nombre; t.claseId=c.id; t.poder=c.poder; t.vida=c.vida; await save(target.id);
    return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',`${SEP}\n<@${target.id}> ahora es ${c.emoji} **${c.nombre}**`,0xF1C40F)]});
  }
  return msg.reply({embeds:[embed('👑 OWNER',`${SEP}\nUsá \`m!owner\` solo para la guía.`,0xF1C40F)]});
 }

 if(!db[id]) return;
 const j=db[id]; asegurar(j);

 if(cmd==='m!perfil'){
  const s=stats(j); const b=bonus(j);
  const barra='▰'.repeat(Math.min(10,Math.floor(j.exp/10)))+'▱'.repeat(10-Math.min(10,Math.floor(j.exp/10)));
  const eqA=itemPorId(j.equipado.A), eqB=itemPorId(j.equipado.B);
  return msg.reply({embeds:[embed(`👤 FICHA DE CAZADOR — ${j.nombre}`,`${SEP}\n**${getRango(j.nivel)}** · **Nivel:** ${j.nivel} · **Piso:** 1\n**EXP:** \`${barra}\` ${j.exp}/100\n\n• ⚔️ Clase: **${j.clase}**\n↳ Poder: **${s.poder}** (${j.poder}+${b.poder} equipo) · Vida: **${s.vida}** (${j.vida}+${b.vida} equipo)\n• 🪙 Oro: **${j.oro}**\n• ⚔️ Victorias: **${j.victorias}** · 💀 Derrotas: **${j.derrotas}**\n• 🌀 Portales cerrados: **${j.portales}**\n\n🛡️ **Equipamiento Activo**\n• Slot A: ${eqA?'**'+eqA.nombre+'**':'Vacío'}\n• Slot B: ${eqB?'**'+eqB.nombre+'**':'Vacío'}\n↳ Cambialo con \`m!inventario\``)]});
 }

 if(cmd==='m!inventario' || cmd==='m!inv'){
  if(!j.inventario.length) return msg.reply({embeds:[embed('🎒 INVENTARIO VACÍO',`${SEP}\nComprá algo con \`m!tienda\` y \`m!comprar <id>\``)]});
  let seleccionado=j.inventario[0];
  const armar=()=>{
    const eqA=itemPorId(j.equipado.A), eqB=itemPorId(j.equipado.B);
    const lista=j.inventario.map((x,i)=>{const it=itemPorId(x); const marca=(j.equipado.A===x||j.equipado.B===x)?' ⭐':''; return `• ${textoItem(it)}${marca}`;}).join('\n');
    const sel=itemPorId(seleccionado);
    const e=embed('🎒 INVENTARIO',`${SEP}\n${lista}\n\n🛡️ **Equipamiento Activo**\n• Slot A: ${eqA?'**'+eqA.nombre+'**':'Vacío'}\n• Slot B: ${eqB?'**'+eqB.nombre+'**':'Vacío'}\n\n📌 Seleccionado: ${sel?'**'+sel.nombre+'**':'Ninguno'}\nPanel de equipamiento • Expira en 60s`); if(sel) e.setThumbnail(IMG+sel.id+'.png');
    const menu=new StringSelectMenuBuilder().setCustomId('inv_select').setPlaceholder('Elegí un item')
      .addOptions(j.inventario.slice(0,25).map((x,i)=>{const it=itemPorId(x); return {label:it.nombre.slice(0,100),description:`${it.tipo} · +${it.poder} Poder · +${it.vida} Vida`,value:String(i)};}));
    const botones=new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('eqA').setLabel('Equipar Ranura A').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('eqB').setLabel('Equipar Ranura B').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('deseq').setLabel('Desequipar').setStyle(ButtonStyle.Danger)
    );
    return {embeds:[e],components:[new ActionRowBuilder().addComponents(menu),botones]};
  };
  const mensaje=await msg.reply(armar());
  const collector=mensaje.createMessageComponentCollector({time:60000});
  collector.on('collect', async inter=>{
    if(inter.user.id!==id) return inter.reply({content:'Este inventario no es tuyo.',ephemeral:true});
    if(inter.isStringSelectMenu()) seleccionado=j.inventario[parseInt(inter.values[0])];
    if(inter.isButton()){
      if(inter.customId==='eqA'){ if(j.equipado.B===seleccionado) j.equipado.B=null; j.equipado.A=seleccionado; }
      if(inter.customId==='eqB'){ if(j.equipado.A===seleccionado) j.equipado.A=null; j.equipado.B=seleccionado; }
      if(inter.customId==='deseq'){ if(j.equipado.A===seleccionado) j.equipado.A=null; if(j.equipado.B===seleccionado) j.equipado.B=null; }
      await save(id);
    }
    await inter.update(armar());
  });
  collector.on('end', async ()=>{ try{ await mensaje.edit({components:[]}); }catch(e){} });
  return;
 }

 if(cmd==='m!portal'||cmd==='m!mision'){
  const expGan=Math.floor(Math.random()*40)+20;
  const oroGan=Math.floor(Math.random()*100)+50;
  j.exp+=expGan; j.oro+=oroGan; j.portales++;
  let subio='';
  while(j.exp>=100){ j.nivel++; j.exp-=100; j.poder+=3; subio=`\n\n🌟 **¡SUBISTE A NIVEL ${j.nivel}!**\n↳ Ahora sos **${getRango(j.nivel)}**`; }
  await save(id);
  return msg.reply({embeds:[embed('🌀 PORTAL CERRADO',`${SEP}\nDerrotaste a los monstruos del portal.\n\n• 🧪 **+${expGan} EXP**\n• 🪙 **+${oroGan} Oro**\n↳ Portales cerrados: **${j.portales}**${subio}`,0x2ECC71)]});
 }
 if(cmd==='m!pelear'){
  const rival=msg.mentions.users.first();
  if(!rival) return msg.reply({embeds:[embed('⚔️ PvP',`${SEP}\nUsá \`m!pelear @usuario\``)]});
  if(!db[rival.id]) return msg.reply({embeds:[embed('⚠️ SIN CAZADOR',`${SEP}\nQue use \`m!start\``)]});
  const el=db[rival.id]; asegurar(el);
  const miPoder=stats(j).poder+Math.floor(Math.random()*20);
  const suPoder=stats(el).poder+Math.floor(Math.random()*20);
  if(miPoder>suPoder){
    j.victorias++; j.oro+=100; j.exp+=30; el.derrotas++;
    await save(id); await save(rival.id);
    return msg.reply({embeds:[embed('🏆 VICTORIA',`${SEP}\n**${j.nombre}** (${miPoder}) venció a **${el.nombre}** (${suPoder})\n\n• 🪙 **+100 Oro**\n• 🧪 **+30 EXP**`,0x2ECC71)]});
  } else {
    el.victorias++; el.oro+=100; el.exp+=30; j.derrotas++;
    await save(id); await save(rival.id);
    return msg.reply({embeds:[embed('💀 DERROTA',`${SEP}\n**${el.nombre}** (${suPoder}) te venció (${miPoder})`,0xC0392B)]});
  }
 }

 if(cmd==='m!item'){
  const item=itemPorId((args[1]||'').toLowerCase());
  if(!item) return msg.reply({embeds:[embed('⚠️ ITEM NO EXISTE',`${SEP}\nUsá \`m!tienda\` para ver los ID.`)]});
  const e=embed(item.nombre,`${SEP}\n• \`${item.id}\` — **${item.nombre}** | ${item.rareza}\n↳ Tipo: ${item.tipo}\n↳ Bonus: +${item.poder} Poder · +${item.vida} Vida\n↳ Precio: **${item.precio} Oro**\n\nComprar: \`m!comprar ${item.id}\``);
  e.setImage(IMG+item.id+'.png');
  return msg.reply({embeds:[e]});
 }
 if(cmd==='m!tienda'){
  const lista=ITEMS.map(it=>`${textoItem(it)}\n↳ Precio: **${it.precio} Oro**`).join('\n');
  return msg.reply({embeds:[embed('🏮 TIENDA DEL PISO 1',`Usá: \`m!comprar <id>\` · Ver dibujo: \`m!item <id>\`\n${SEP}\n${lista}\n\nTu Oro: **${j.oro}**`)]});
 }
 if(cmd==='m!comprar'){
  const item=itemPorId((args[1]||'').toLowerCase());
  if(!item) return msg.reply({embeds:[embed('⚠️ ITEM NO EXISTE',`${SEP}\nUsá \`m!tienda\``)]});
  if(j.oro<item.precio) return msg.reply({embeds:[embed('⚠️ ORO INSUFICIENTE',`${SEP}\nNecesitás **${item.precio}** y tenés **${j.oro}**.`)]});
  j.oro-=item.precio; j.inventario.push(item.id); await save(id);
  return msg.reply({embeds:[embed('🛒 COMPRA REALIZADA',`${SEP}\n${textoItem(item)}\n↳ Oro restante: **${j.oro}**\n↳ Equipalo con \`m!inventario\``,0x2ECC71)]});
 }
});
conectarMongo().then(()=>client.login(process.env.TOKEN)).catch(e=>{console.error('Error Mongo:',e.message);client.login(process.env.TOKEN);});
