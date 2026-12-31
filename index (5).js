const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const express = require('express');
const { MongoClient } = require('mongodb');
const app = express();
app.get('/', (req,res)=>res.send('Malditochad online'));
app.listen(process.env.PORT || 3000);
const client = new Client({ intents:[GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
const OWNER_ID='430049928530624512';
const COLOR=0x7C3AED;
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
 {id:'espadachin',nombre:'Espadachín',emoji:'⚔️',poder:14,vida:120,defensa:5,critico:10,velocidad:35},
 {id:'asesino',nombre:'Asesino',emoji:'🗡️',poder:17,vida:90,defensa:2,critico:25,velocidad:55},
 {id:'mago',nombre:'Mago',emoji:'🔮',poder:16,vida:95,defensa:3,critico:12,velocidad:25},
 {id:'arquero',nombre:'Arquero',emoji:'🏹',poder:15,vida:100,defensa:3,critico:20,velocidad:45},
 {id:'tanque',nombre:'Tanque',emoji:'🛡️',poder:11,vida:180,defensa:12,critico:5,velocidad:15},
 {id:'curandero',nombre:'Curandero',emoji:'✨',poder:10,vida:110,defensa:4,critico:8,velocidad:28}
];
const SKILLS={
 espadachin:[
  {nombre:'Corte Rápido',nivel:1,cd:2,mult:1.4,desc:'Daño x1.4'},
  {nombre:'Estocada Veloz',nivel:5,cd:3,mult:1.8,desc:'Daño x1.8'},
  {nombre:'Danza de Filos',nivel:10,cd:5,mult:2.5,desc:'Daño x2.5'}],
 asesino:[
  {nombre:'Puñalada',nivel:1,cd:2,mult:1.3,critExtra:30,desc:'Daño x1.3, +30% crítico'},
  {nombre:'Golpe Sombrío',nivel:5,cd:3,mult:1.7,esquivaNext:true,desc:'Daño x1.7 y esquivás el próximo ataque'},
  {nombre:'Ejecución',nivel:10,cd:5,mult:2.0,ejecucion:true,desc:'Daño x3 si al enemigo le queda poca vida'}],
 mago:[
  {nombre:'Bola de Fuego',nivel:1,cd:2,mult:1.5,desc:'Daño x1.5'},
  {nombre:'Prisión de Hielo',nivel:5,cd:4,mult:1.2,aturde:true,desc:'Daño x1.2 y el enemigo pierde un turno'},
  {nombre:'Meteoro',nivel:10,cd:5,mult:2.8,desc:'Daño x2.8'}],
 arquero:[
  {nombre:'Tiro Preciso',nivel:1,cd:2,mult:1.4,desc:'Daño x1.4'},
  {nombre:'Flecha Venenosa',nivel:5,cd:3,mult:1.2,veneno:3,desc:'Daño x1.2 y veneno 3 turnos'},
  {nombre:'Lluvia de Flechas',nivel:10,cd:5,mult:2.4,desc:'Daño x2.4'}],
 tanque:[
  {nombre:'Golpe de Escudo',nivel:1,cd:2,mult:1.1,escudo:0.5,desc:'Daño x1.1 y reducís el próximo daño a la mitad'},
  {nombre:'Muralla',nivel:5,cd:4,mult:0,escudo:0.2,desc:'Reducís el próximo daño un 80%'},
  {nombre:'Impacto Sísmico',nivel:10,cd:5,mult:2.0,aturde:true,desc:'Daño x2 y aturde 1 turno'}],
 curandero:[
  {nombre:'Luz Sanadora',nivel:1,cd:3,mult:0,cura:0.3,desc:'Te curás 30% de tu vida'},
  {nombre:'Castigo Sagrado',nivel:5,cd:3,mult:1.5,desc:'Daño x1.5'},
  {nombre:'Bendición Mayor',nivel:10,cd:5,mult:0,cura:0.6,desc:'Te curás 60% de tu vida'}]
};
const ITEMS=[
 {id:'arma-01',nombre:'Colmillo de Acero Gris',tipo:'Arma',rareza:'⚪ Común',precio:200,poder:5,vida:0,defensa:0,critico:0,velocidad:0},
 {id:'arma-02',nombre:'Daga del Alba Rota',tipo:'Arma',rareza:'🔵 Raro',precio:450,poder:9,vida:0,defensa:0,critico:5,velocidad:8},
 {id:'arma-03',nombre:'Báculo de Ceniza Azul',tipo:'Arma',rareza:'🔵 Raro',precio:450,poder:9,vida:10,defensa:0,critico:0,velocidad:0},
 {id:'arma-04',nombre:'Arco de Raíz Negra',tipo:'Arma',rareza:'🟣 Épico',precio:900,poder:14,vida:0,defensa:0,critico:8,velocidad:5},
 {id:'arma-05',nombre:'Mandoble del Juicio',tipo:'Arma',rareza:'🟣 Épico',precio:1000,poder:15,vida:20,defensa:3,critico:0,velocidad:-3},
 {id:'acc-01',nombre:'Amuleto de Vida',tipo:'Accesorio',rareza:'⚪ Común',precio:150,poder:0,vida:50,defensa:0,critico:0,velocidad:0},
 {id:'acc-02',nombre:'Capa del Conquistador Menor',tipo:'Accesorio',rareza:'🔴 Mítico',precio:2500,poder:20,vida:30,defensa:2,critico:5,velocidad:15},
 {id:'acc-03',nombre:'Anillo de Sangre Fría',tipo:'Accesorio',rareza:'🟣 Épico',precio:800,poder:8,vida:25,defensa:0,critico:10,velocidad:3}
];
// Imagenes externas por zona (links directos, sin subir archivos)
const ZONAS=[
 {hasta:5,nombre:'Bosque y Llanura',img:'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000&q=80&auto=format&fit=crop'},
 {hasta:10,nombre:'Cueva y Ruinas',img:'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=1000&q=80&auto=format&fit=crop'},
 {hasta:15,nombre:'Pantano y Desierto',img:'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?w=1000&q=80&auto=format&fit=crop'},
 {hasta:19,nombre:'Volcán y Fortaleza',img:'https://images.unsplash.com/photo-1502472584811-0a2f2feb8968?w=1000&q=80&auto=format&fit=crop'},
 {hasta:20,nombre:'Cima de la Torre',img:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&q=80&auto=format&fit=crop'}
];
const NOMBRES_PISO=['Bosque de los Inicios','Llanura Verde','Río de Piedra','Colina del Viento','Claro del Alba','Cueva Húmeda','Ruinas Olvidadas','Mina Abandonada','Templo Hundido','Catacumbas','Pantano Gris','Dunas Rojas','Oasis Perdido','Cañón Seco','Meseta del Sol','Ladera de Ceniza','Fortaleza Negra','Puente de Lava','Sala del Trono Roto','Cima de la Torre'];
const MONSTRUOS=[['Lobo Gris','Jabalí Salvaje','Slime Verde'],['Goblin Explorador','Cuervo Carmesí','Rata de Llanura'],['Tortuga de Río','Serpiente de Piedra','Sapo Gigante'],['Halcón Cortante','Cabra de Guerra','Zorro del Viento'],['Ciervo Espina','Abeja Reina Menor','Oso Joven'],['Murciélago Ciego','Araña de Cueva','Gólem de Barro'],['Esqueleto Errante','Gárgola Rota','Cultista Oscuro'],['Topo de Hierro','Duende Minero','Cristal Viviente'],['Guardia Ahogado','Serpiente del Templo','Sombra Antigua'],['Necrófago','Caballero Sin Cabeza','Alma en Pena'],['Cocodrilo del Pantano','Bruja del Lodo','Sanguijuela Rey'],['Escorpión Rojo','Hiena de Duna','Víbora Solar'],['Espejismo Viviente','Camello de Guerra','Djinn Menor'],['Buitre del Cañón','Lagarto de Roca','Bandido del Desierto'],['Águila Solar','Minotauro Joven','Sacerdote del Sol'],['Imp de Ceniza','Salamandra Ígnea','Perro de Lava'],['Orco de Fortaleza','Ballestero Oscuro','Sabueso Infernal'],['Gólem de Magma','Dragón Menor','Elemental de Fuego'],['Guardia Real Caído','Hechicero de la Corte','Quimera'],['Centinela de la Cima','Ángel Caído Menor','Dragón de la Torre']];
const JEFES=['Rey Jabalí Colmillo Roto','Jefe Goblin Grak','Serpiente Madre del Río','Señor del Viento','Oso Anciano del Claro','Reina Araña de la Cueva','Gárgola Mayor','Gólem de Hierro Negro','Sumo Sacerdote Ahogado','Rey de las Catacumbas','Bruja Madre del Pantano','Escorpión Emperador','Djinn del Oasis','Señor Bandido del Cañón','Minotauro Solar','Salamandra Reina','General Orco de la Fortaleza','Dragón de Lava Joven','Quimera Real','Guardián Final de la Torre'];
function zonaDe(piso){ return ZONAS.find(z=>piso<=z.hasta)||ZONAS[ZONAS.length-1]; }
function datosPiso(piso){
  const i=Math.min(20,Math.max(1,piso))-1;
  return {numero:i+1,nombre:NOMBRES_PISO[i],monstruos:MONSTRUOS[i],jefe:JEFES[i],img:zonaDe(i+1).img,zona:zonaDe(i+1).nombre};
}
function getRango(n){ if(n>=30)return'Rango S'; if(n>=20)return'Rango A'; if(n>=12)return'Rango B'; if(n>=8)return'Rango C'; if(n>=4)return'Rango D'; return'Rango E'; }
function embed(t,d,c=COLOR){ return new EmbedBuilder().setTitle(t).setDescription(d).setColor(c).setFooter({text:'Malditochad • 20 Pisos'}); }
function itemPorId(id){ return ITEMS.find(i=>i.id===id); }
function clasePorId(id){ return CLASES.find(c=>c.id===id); }
function asegurar(j){
  if(!Array.isArray(j.inventario)) j.inventario=[];
  j.inventario=j.inventario.map(x=>{
    if(itemPorId(x)) return x;
    const f=ITEMS.find(i=>String(x).includes(i.nombre) || String(x).includes('Espada de Acero') && i.id==='arma-01');
    return f?f.id:x;
  }).filter(x=>itemPorId(x));
  if(!j.equipado) j.equipado={A:null,B:null};
  if(!j.piso) j.piso=1;
  if(j.pociones===undefined) j.pociones=1;
  if(j.hp===undefined) j.hp=null;
}
function bonus(j){
  asegurar(j); const b={poder:0,vida:0,defensa:0,critico:0,velocidad:0};
  for(const s of ['A','B']){ const it=itemPorId(j.equipado[s]); if(it){ for(const k in b) b[k]+=it[k]||0; } }
  return b;
}
function stats(j){
  const c=clasePorId(j.claseId)||CLASES[0]; const b=bonus(j);
  const poder=j.poder+b.poder;
  const vidaMax=j.vida+b.vida+(j.nivel-1)*10;
  const defensa=c.defensa+b.defensa;
  const critico=c.critico+b.critico;
  const velocidad=Math.max(1,c.velocidad+b.velocidad);
  const esquiva=Math.min(35,Math.floor(velocidad/4));
  const danoMin=Math.max(1,Math.floor(poder*0.8));
  const danoMax=Math.max(danoMin,Math.ceil(poder*1.2));
  const doble=Math.min(30,Math.max(0,Math.floor((velocidad-30)/2)));
  const dps=((danoMin+danoMax)/2)*(1+critico/100*0.5)*(1+doble/100);
  return {poder,vidaMax,defensa,critico,velocidad,esquiva,danoMin,danoMax,doble,dps:Math.round(dps*10)/10,bonus:b};
}
function hpActual(j){ const s=stats(j); if(j.hp===null||j.hp===undefined||j.hp>s.vidaMax) j.hp=s.vidaMax; return j.hp; }
function barra(actual,max){
  const p=Math.max(0,Math.min(1,actual/max));
  const llenos=Math.round(p*10);
  return '█'.repeat(llenos)+'░'.repeat(10-llenos)+' '+Math.max(0,Math.ceil(actual))+'/'+max;
}
const IMG='https://raw.githubusercontent.com/LoboNinja1891/MalditoChad/main/';
function textoItem(it){ return '**'+it.nombre+'** | '+it.rareza+'\n↳ +'+it.poder+' Poder · +'+it.vida+' Vida'+(it.defensa?' · +'+it.defensa+' Defensa':'')+(it.critico?' · +'+it.critico+'% Crítico':'')+(it.velocidad?' · +'+it.velocidad+' Velocidad':'')+' · `'+it.id+'`'; }
function ganarExp(j,exp){
  j.exp+=exp; let txt='';
  while(j.exp>=100){ j.nivel++; j.exp-=100; j.poder+=3; j.hp=stats(j).vidaMax; txt+='\n🌟 **¡SUBISTE A NIVEL '+j.nivel+'!** Ahora sos **'+getRango(j.nivel)+'** · Vida restaurada'; }
  return txt;
}
const pendientes={};
const enCombate=new Set();

async function combate(msg,j,enemigo,opciones){
  const id=msg.author.id;
  if(enCombate.has(id)) return msg.reply({embeds:[embed('⚠️ YA ESTÁS EN COMBATE',SEP+'\nTerminá tu pelea actual primero.')]});
  enCombate.add(id);
  const s=stats(j);
  let hpJ=hpActual(j);
  let hpE=enemigo.vida;
  let turno=1, log='¡Apareció **'+enemigo.nombre+'**!';
  if(s.velocidad<enemigo.velocidad){
    const dmg=Math.max(1,Math.floor(enemigo.dano*(0.8+Math.random()*0.4))-s.defensa);
    if(Math.random()*100<s.esquiva){ log+='\n💨 Es más rápido que vos, pero esquivaste su primer golpe.'; }
    else { hpJ-=dmg; log+='\n⚡ Es más rápido y te pegó primero: **-'+dmg+' HP**'; }
  } else log+='\n⚡ Tu velocidad te da el primer turno.';
  const cds=[0,0,0]; let veneno=0, escudo=1, esquivaNext=false, aturdido=false;
  const skills=SKILLS[j.claseId]||[];
  function armar(final){
    const e=embed((opciones.jefe?'👑 JEFE: ':'⚔️ ')+enemigo.nombre,
      SEP+'\n**Turno '+turno+'** · '+opciones.titulo+'\n\n'+
      '👤 **'+j.nombre+'** ('+j.clase+' Nv.'+j.nivel+')\n`'+barra(hpJ,s.vidaMax)+'`\n'+
      'DPS **'+s.dps+'** · Defensa **'+s.defensa+'** · Crítico **'+s.critico+'%** · Velocidad **'+s.velocidad+'**\n\n'+
      '👹 **'+enemigo.nombre+'**\n`'+barra(hpE,enemigo.vida)+'`\n\n'+log+
      '\n\n🧪 Pociones: **'+j.pociones+'**');
    if(opciones.img) e.setImage(opciones.img);
    if(final) return {embeds:[e],components:[]};
    const fila1=new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('atk').setLabel('Atacar').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('pocion').setLabel('Poción ('+j.pociones+')').setStyle(ButtonStyle.Success).setDisabled(j.pociones<=0),
      new ButtonBuilder().setCustomId('huir').setLabel('Huir').setStyle(ButtonStyle.Secondary)
    );
    const botonesSkill=skills.map((sk,i)=>{
      const bloqueada=j.nivel<sk.nivel;
      return new ButtonBuilder().setCustomId('skill'+i)
        .setLabel(bloqueada?sk.nombre+' Nv.'+sk.nivel:(cds[i]>0?sk.nombre+' ('+cds[i]+')':sk.nombre))
        .setStyle(ButtonStyle.Danger).setDisabled(bloqueada||cds[i]>0);
    });
    return {embeds:[e],components:[fila1,new ActionRowBuilder().addComponents(botonesSkill)]};
  }
  const mensaje=await msg.reply(armar(false));
  const collector=mensaje.createMessageComponentCollector({time:180000});
  collector.on('collect', async inter=>{
    if(inter.user.id!==id) return inter.reply({content:'Este combate no es tuyo, los pisos son solo de a 1.',ephemeral:true});
    log='';
    let huyo=false;
    function golpeJugador(mult,critExtra){
      let dmg=(s.danoMin+Math.random()*(s.danoMax-s.danoMin))*mult;
      const crit=Math.random()*100 < s.critico+(critExtra||0);
      if(crit) dmg*=1.5;
      dmg=Math.max(1,Math.floor(dmg));
      hpE-=dmg;
      return dmg+(crit?' **¡CRÍTICO!**':'');
    }
    if(inter.customId==='huir'){
      const chance=40+s.velocidad;
      if(Math.random()*100<chance){ huyo=true; log='🏃 Escapaste del combate.'; }
      else log='🏃 Intentaste huir y no pudiste.';
    } else if(inter.customId==='pocion'){
      if(j.pociones>0){ j.pociones--; const cura=Math.floor(s.vidaMax*0.4); hpJ=Math.min(s.vidaMax,hpJ+cura); log='🧪 Usaste una poción: **+'+cura+' HP**'; }
    } else if(inter.customId==='atk'){
      log='⚔️ Atacaste: **-'+golpeJugador(1,0)+' HP** al enemigo.';
      if(hpE>0 && Math.random()*100<s.doble){ log+='\n⚡ **Doble golpe** por velocidad: **-'+golpeJugador(1,0)+' HP** más.'; }
    } else if(inter.customId.startsWith('skill')){
      const i=parseInt(inter.customId.slice(5)); const sk=skills[i];
      cds[i]=sk.cd;
      log='✨ **'+sk.nombre+'**';
      if(sk.cura){ const cura=Math.floor(s.vidaMax*sk.cura); hpJ=Math.min(s.vidaMax,hpJ+cura); log+=': te curaste **+'+cura+' HP**'; }
      if(sk.mult>0){
        let mult=sk.mult;
        if(sk.ejecucion && hpE<=enemigo.vida*0.35) mult=3;
        log+=': **-'+golpeJugador(mult,sk.critExtra)+' HP** al enemigo.';
      }
      if(sk.veneno){ veneno=sk.veneno; log+='\n☠️ Enemigo envenenado.'; }
      if(sk.aturde){ aturdido=true; log+='\n💫 Enemigo aturdido.'; }
      if(sk.escudo) escudo=sk.escudo;
      if(sk.esquivaNext) esquivaNext=true;
    }
    if(veneno>0 && hpE>0){ const vd=Math.max(2,Math.floor(s.poder*0.3)); hpE-=vd; veneno--; log+='\n☠️ Veneno: **-'+vd+' HP**'; }
    for(let i=0;i<cds.length;i++) if(cds[i]>0) cds[i]--;
    // Fin del combate
    if(huyo){
      j.hp=Math.max(1,hpJ); await save(id); enCombate.delete(id);
      collector.stop();
      return inter.update(armar(true));
    }
    if(hpE<=0){
      const exp=opciones.exp, oro=opciones.oro;
      j.oro+=oro; j.victorias++;
      let extra='';
      if(opciones.alGanar) extra=opciones.alGanar();
      const subio=ganarExp(j,exp);
      if(!subio) j.hp=Math.max(1,hpJ);
      log+='\n\n🏆 **¡VICTORIA!**\n• 🧪 **+'+exp+' EXP**\n• 🪙 **+'+oro+' Oro**'+extra+subio;
      await save(id); enCombate.delete(id); collector.stop();
      return inter.update(armar(true));
    }
    // Turno enemigo
    if(aturdido){ log+='\n💫 El enemigo está aturdido y pierde su turno.'; aturdido=false; }
    else if(esquivaNext){ log+='\n💨 Esquivaste el ataque enemigo.'; esquivaNext=false; }
    else if(Math.random()*100<s.esquiva){ log+='\n💨 Esquivaste el ataque enemigo por tu velocidad.'; }
    else{
      const dmg=Math.max(1,Math.floor((enemigo.dano*(0.8+Math.random()*0.4)-s.defensa)*escudo));
      hpJ-=dmg; log+='\n👹 **'+enemigo.nombre+'** te pegó: **-'+dmg+' HP**';
    }
    escudo=1;
    if(hpJ<=0){
      const perdido=Math.floor(j.oro*0.10);
      j.oro-=perdido; j.derrotas++; j.hp=Math.floor(s.vidaMax*0.5); hpJ=j.hp;
      log+='\n\n💀 **MORISTE** contra '+enemigo.nombre+'.\n• Perdiste **'+perdido+' Oro** (10%)\n• Volvés con **50% de vida**\n↳ Curate con pociones de la tienda o subí de nivel.';
      await save(id); enCombate.delete(id); collector.stop();
      return inter.update(armar(true));
    }
    j.hp=hpJ; await save(id);
    turno++;
    await inter.update(armar(false));
  });
  collector.on('end', async (collected,reason)=>{
    enCombate.delete(id);
    if(reason==='time'){ try{ await mensaje.edit({components:[]}); }catch(e){} }
  });
}

client.on('messageCreate', async msg=>{
 if(msg.author.bot) return;
 const id=msg.author.id;
 const args=msg.content.trim().split(/ +/);
 const cmd=args[0].toLowerCase();

 if(cmd==='m!help'){
  return msg.reply({embeds:[embed('📖 GUÍA DEL CAZADOR',SEP+'\nHistoria por pisos, raids en portales.\n\n**🌱 EMPEZAR**\n• `m!start` — Te tocan 3 clases, elegís 1\n• `m!elegir 1` — Elegir tu clase\n• `m!perfil` — Ficha con DPS, Defensa, Crítico y Velocidad\n• `m!skills` — Tus skills · `m!skills mago` — De otra clase\n\n**🏰 HISTORIA (solo)**\n• `m!piso` — Ver tu piso actual\n• `m!cazar` — Combatir por turnos contra un monstruo\n• `m!jefe` — Jefe del piso, si ganás subís de piso (20 en total)\n\n**🌀 RAIDS Y ENCARGOS**\n• `m!portal` — Raid repetible, más difícil y mejor recompensa\n• `m!mision` — Encargo rápido\n• `m!pelear @usuario` — PvP\n\n**🎒 EQUIPO**\n• `m!inventario` — Equipar Ranura A / B\n• `m!tienda` — Items y pociones\n• `m!item arma-01` — Dibujo del item\n• `m!comprar arma-01` · `m!comprar pocion`\n\n💀 Si morís perdés 10% de tu oro y volvés con 50% de vida.')]});
 }
 if(cmd==='m!skills'){
  const buscada=(args[1]||'').toLowerCase();
  const clase=buscada?clasePorId(buscada):(db[id]?clasePorId(db[id].claseId):null);
  if(!clase) return msg.reply({embeds:[embed('✨ SKILLS',SEP+'\nUsá `m!skills` con cazador creado, o `m!skills mago`.\n↳ Clases: espadachin asesino mago arquero tanque curandero')]});
  const lista=SKILLS[clase.id].map(sk=>'• **'+sk.nombre+'** — Nv.'+sk.nivel+' · Enfriamiento '+sk.cd+' turnos\n↳ '+sk.desc).join('\n');
  return msg.reply({embeds:[embed('✨ SKILLS — '+clase.emoji+' '+clase.nombre,SEP+'\n'+lista+'\n\nStats base: Vida '+clase.vida+' · Poder '+clase.poder+' · Defensa '+clase.defensa+' · Crítico '+clase.critico+'% · Velocidad '+clase.velocidad)]});
 }
 if(cmd==='m!owner' && !args[1]){
  if(id!==OWNER_ID) return msg.reply({embeds:[embed('⛔ SOLO EL OWNER',SEP+'\nEste comando es solo para el owner.',0xC0392B)]});
  return msg.reply({embeds:[embed('👑 COMANDOS OWNER',SEP+'\n**🎁 ITEM**\n• `m!owner item @usuario arma-01`\n**🪙 ORO**\n• `m!owner oro @usuario 1000`\n**⚔️ CLASE**\n• `m!owner clase @usuario asesino`\n↳ ID: espadachin asesino mago arquero tanque curandero',0xF1C40F)]});
 }
 if(cmd==='m!start'){
  if(db[id]) return msg.reply({embeds:[embed('⚠️ YA TENÉS CAZADOR',SEP+'\nUsá `m!perfil`')]});
  const mezcladas=[...CLASES].sort(()=>Math.random()-0.5).slice(0,3);
  pendientes[id]=mezcladas;
  const lista=mezcladas.map((c,i)=>'• **'+(i+1)+'.** '+c.emoji+' **'+c.nombre+'**\n↳ Poder '+c.poder+' · Vida '+c.vida+' · Defensa '+c.defensa+' · Crítico '+c.critico+'% · Velocidad '+c.velocidad).join('\n');
  return msg.reply({embeds:[embed('🌀 DESPERTAR DEL CAZADOR',SEP+'\n<@'+id+'>, el Sistema te despertó.\nElegí 1 clase de estas 3:\n\n'+lista+'\n\nEscribí `m!elegir 1`, `m!elegir 2` o `m!elegir 3`')]});
 }
 if(cmd==='m!elegir'){
  if(db[id]) return msg.reply({embeds:[embed('⚠️ YA TENÉS CLASE',SEP+'\nUsá `m!perfil`')]});
  if(!pendientes[id]) return msg.reply({embeds:[embed('⚠️ PRIMERO EMPEZÁ',SEP+'\nUsá `m!start`')]});
  const c=pendientes[id][parseInt(args[1])-1];
  if(!c) return msg.reply({embeds:[embed('⚠️ ELEGÍ 1, 2 O 3',SEP+'\nEjemplo: `m!elegir 1`')]});
  db[id]={_id:id,nombre:msg.author.username,nivel:1,exp:0,oro:100,clase:c.nombre,claseId:c.id,poder:c.poder,vida:c.vida,victorias:0,derrotas:0,portales:0,piso:1,hp:c.vida,pociones:1,inventario:[],equipado:{A:null,B:null}};
  delete pendientes[id]; await save(id);
  return msg.reply({embeds:[embed('✨ CLASE ELEGIDA',SEP+'\n<@'+id+'> ahora es '+c.emoji+' **'+c.nombre+'**\n↳ Empezás en el **Piso 1**. Usá `m!piso` y después `m!cazar`.',0x2ECC71)]});
 }
 if(cmd==='m!owner'){
  if(id!==OWNER_ID) return msg.reply({embeds:[embed('⛔ SOLO EL OWNER',SEP+'\nEste comando es solo para el owner.',0xC0392B)]});
  const tipo=(args[1]||'').toLowerCase(); const target=msg.mentions.users.first();
  if(!target || !db[target.id]) return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nEl usuario tiene que tener cazador con `m!start`',0xF1C40F)]});
  const t=db[target.id]; asegurar(t);
  if(tipo==='item'){
    const item=itemPorId((args[3]||'').toLowerCase());
    if(!item) return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nItem no existe. Ejemplo: `m!owner item @usuario arma-01`',0xF1C40F)]});
    t.inventario.push(item.id); await save(target.id);
    return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',SEP+'\n<@'+target.id+'> recibió **'+item.nombre+'**',0xF1C40F)]});
  }
  if(tipo==='oro'){
    const cant=parseInt(args[3])||0; t.oro+=cant; await save(target.id);
    return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',SEP+'\n<@'+target.id+'> recibió **'+cant+' Oro**',0xF1C40F)]});
  }
  if(tipo==='clase'){
    const c=clasePorId((args[3]||'').toLowerCase());
    if(!c) return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nClase no existe. ID: espadachin asesino mago arquero tanque curandero',0xF1C40F)]});
    t.clase=c.nombre; t.claseId=c.id; t.poder=c.poder; t.vida=c.vida; t.hp=null; await save(target.id);
    return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',SEP+'\n<@'+target.id+'> ahora es '+c.emoji+' **'+c.nombre+'**',0xF1C40F)]});
  }
  return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nUsá `m!owner` solo para la guía.',0xF1C40F)]});
 }

 if(!db[id]) return;
 const j=db[id]; asegurar(j);

 if(cmd==='m!perfil'){
  const s=stats(j); const hp=hpActual(j);
  const barraExp='▰'.repeat(Math.min(10,Math.floor(j.exp/10)))+'▱'.repeat(10-Math.min(10,Math.floor(j.exp/10)));
  const eqA=itemPorId(j.equipado.A), eqB=itemPorId(j.equipado.B);
  const p=datosPiso(j.piso);
  return msg.reply({embeds:[embed('👤 FICHA DE CAZADOR — '+j.nombre,
   SEP+'\n**'+getRango(j.nivel)+'** · **Nivel:** '+j.nivel+' · **Piso:** '+j.piso+'/20 — '+p.nombre+
   '\n**EXP:** `'+barraExp+'` '+j.exp+'/100'+
   '\n❤️ **Vida:** `'+barra(hp,s.vidaMax)+'`'+
   '\n\n• Clase: **'+j.clase+'**'+
   '\n• Daño: **'+s.danoMin+'-'+s.danoMax+'** · DPS: **'+s.dps+'**'+
   '\n• Defensa: **'+s.defensa+'** · Crítico: **'+s.critico+'%**'+
   '\n• Velocidad: **'+s.velocidad+'** · Esquiva: **'+s.esquiva+'%** · Doble golpe: **'+s.doble+'%**'+
   '\n• 🪙 Oro: **'+j.oro+'** · 🧪 Pociones: **'+j.pociones+'**'+
   '\n• Victorias: **'+j.victorias+'** · Derrotas: **'+j.derrotas+'** · Raids: **'+j.portales+'**'+
   '\n\n🛡️ **Equipamiento Activo**\n• Ranura A: '+(eqA?'**'+eqA.nombre+'**':'Vacía')+'\n• Ranura B: '+(eqB?'**'+eqB.nombre+'**':'Vacía')+
   '\n↳ Cambialo con `m!inventario` · Skills con `m!skills`')]});
 }
 if(cmd==='m!piso'){
  const p=datosPiso(j.piso);
  const e=embed('🏰 PISO '+p.numero+'/20 — '+p.nombre,
   SEP+'\nZona: **'+p.zona+'**\n\n👹 **Monstruos:** '+p.monstruos.join(' · ')+
   '\n👑 **Jefe:** '+p.jefe+
   '\n\n• `m!cazar` — Combatir contra un monstruo (solo, por turnos)'+
   '\n• `m!jefe` — Pelear contra el jefe para subir de piso'+
   '\n• `m!portal` — Raid para farmear equipo y oro');
  e.setImage(p.img);
  return msg.reply({embeds:[e]});
 }
 if(cmd==='m!cazar'){
  const p=datosPiso(j.piso);
  const nombre=p.monstruos[Math.floor(Math.random()*p.monstruos.length)];
  const enemigo={nombre:nombre,vida:60+j.piso*35,dano:6+j.piso*3,velocidad:15+j.piso*2};
  return combate(msg,j,enemigo,{titulo:'Piso '+p.numero+' — '+p.nombre,img:p.img,exp:25+j.piso*5,oro:40+j.piso*15});
 }
 if(cmd==='m!jefe'){
  const p=datosPiso(j.piso);
  const enemigo={nombre:p.jefe,vida:180+j.piso*80,dano:10+j.piso*4,velocidad:20+j.piso*2};
  return combate(msg,j,enemigo,{titulo:'Jefe del Piso '+p.numero,img:p.img,jefe:true,exp:60+j.piso*10,oro:150+j.piso*40,
   alGanar:function(){
     if(j.piso>=20) return '\n👑 **¡COMPLETASTE LOS 20 PISOS!** Sos el campeón de la torre.';
     j.piso++; j.hp=null;
     const np=datosPiso(j.piso);
     return '\n🏰 **¡DESBLOQUEASTE EL PISO '+j.piso+' — '+np.nombre+'!** Vida restaurada.';
   }});
 }
 if(cmd==='m!portal'){
  const p=datosPiso(j.piso);
  const biomas=['Bosque Corrupto','Cueva de Cristal','Ruinas Flotantes','Pantano Tóxico','Volcán Dormido','Fortaleza Sombría'];
  const bioma=biomas[Math.floor(Math.random()*biomas.length)];
  const escala=j.nivel+j.piso;
  const enemigo={nombre:'Guardián del Portal — '+bioma,vida:120+escala*45,dano:9+escala*3,velocidad:25+escala};
  return combate(msg,j,enemigo,{titulo:'🌀 Raid: '+bioma,img:p.img,jefe:true,exp:45+escala*6,oro:120+escala*25,
   alGanar:function(){ j.portales++; return '\n🌀 Raids completadas: **'+j.portales+'**'; }});
 }
 if(cmd==='m!mision'){
  const expGan=Math.floor(Math.random()*30)+15;
  const oroGan=Math.floor(Math.random()*70)+30;
  j.oro+=oroGan;
  const subio=ganarExp(j,expGan);
  await save(id);
  return msg.reply({embeds:[embed('📜 ENCARGO COMPLETADO',SEP+'\nAyudaste a los aldeanos del Piso '+j.piso+'.\n\n• 🧪 **+'+expGan+' EXP**\n• 🪙 **+'+oroGan+' Oro**'+subio,0x2ECC71)]});
 }
 if(cmd==='m!inventario' || cmd==='m!inv'){
  if(!j.inventario.length) return msg.reply({embeds:[embed('🎒 INVENTARIO VACÍO',SEP+'\nComprá algo con `m!tienda` y `m!comprar <id>`')]});
  let seleccionado=j.inventario[0];
  const armar=()=>{
    const eqA=itemPorId(j.equipado.A), eqB=itemPorId(j.equipado.B);
    const lista=j.inventario.map(x=>{const it=itemPorId(x); const marca=(j.equipado.A===x||j.equipado.B===x)?' ⭐':''; return '• '+textoItem(it)+marca;}).join('\n');
    const sel=itemPorId(seleccionado);
    const e=embed('🎒 INVENTARIO',SEP+'\n'+lista+'\n\n🛡️ **Equipamiento Activo**\n• Ranura A: '+(eqA?'**'+eqA.nombre+'**':'Vacía')+'\n• Ranura B: '+(eqB?'**'+eqB.nombre+'**':'Vacía')+'\n\n📌 Seleccionado: '+(sel?'**'+sel.nombre+'**':'Ninguno')+'\nPanel de equipamiento • Expira en 60s');
    if(sel) e.setThumbnail(IMG+sel.id+'.png');
    const menu=new StringSelectMenuBuilder().setCustomId('inv_select').setPlaceholder('Elegí un item')
      .addOptions(j.inventario.slice(0,25).map((x,i)=>{const it=itemPorId(x); return {label:it.nombre.slice(0,100),description:it.tipo+' · +'+it.poder+' Poder · +'+it.vida+' Vida',value:String(i)};}));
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
      j.hp=null;
      await save(id);
    }
    await inter.update(armar());
  });
  collector.on('end', async ()=>{ try{ await mensaje.edit({components:[]}); }catch(e){} });
  return;
 }
 if(cmd==='m!pelear'){
  const rival=msg.mentions.users.first();
  if(!rival) return msg.reply({embeds:[embed('⚔️ PvP',SEP+'\nUsá `m!pelear @usuario`')]});
  if(!db[rival.id]) return msg.reply({embeds:[embed('⚠️ SIN CAZADOR',SEP+'\nQue use `m!start`')]});
  const el=db[rival.id]; asegurar(el);
  const miPoder=Math.round(stats(j).dps+Math.random()*20);
  const suPoder=Math.round(stats(el).dps+Math.random()*20);
  if(miPoder>suPoder){
    j.victorias++; j.oro+=100; const subio=ganarExp(j,30); el.derrotas++;
    await save(id); await save(rival.id);
    return msg.reply({embeds:[embed('🏆 VICTORIA',SEP+'\n**'+j.nombre+'** (DPS '+miPoder+') venció a **'+el.nombre+'** (DPS '+suPoder+')\n\n• 🪙 **+100 Oro**\n• 🧪 **+30 EXP**'+subio,0x2ECC71)]});
  } else {
    el.victorias++; el.oro+=100; ganarExp(el,30); j.derrotas++;
    await save(id); await save(rival.id);
    return msg.reply({embeds:[embed('💀 DERROTA',SEP+'\n**'+el.nombre+'** (DPS '+suPoder+') te venció (DPS '+miPoder+')',0xC0392B)]});
  }
 }
 if(cmd==='m!item'){
  const item=itemPorId((args[1]||'').toLowerCase());
  if(!item) return msg.reply({embeds:[embed('⚠️ ITEM NO EXISTE',SEP+'\nUsá `m!tienda` para ver los ID.')]});
  const e=embed(item.nombre,SEP+'\n• `'+item.id+'` — **'+item.nombre+'** | '+item.rareza+'\n↳ Tipo: '+item.tipo+'\n↳ Bonus: +'+item.poder+' Poder · +'+item.vida+' Vida\n↳ Precio: **'+item.precio+' Oro**\n\nComprar: `m!comprar '+item.id+'`');
  e.setImage(IMG+item.id+'.png');
  return msg.reply({embeds:[e]});
 }
 if(cmd==='m!tienda'){
  const lista=ITEMS.map(it=>textoItem(it)+'\n↳ Precio: **'+it.precio+' Oro**').join('\n');
  return msg.reply({embeds:[embed('🏮 TIENDA', 'Usá: `m!comprar <id>` · Ver dibujo: `m!item <id>`\n'+SEP+'\n'+lista+'\n• **Poción de Vida** — Cura 40% en combate · `pocion`\n↳ Precio: **50 Oro**\n\nTu Oro: **'+j.oro+'** · Pociones: **'+j.pociones+'**')]});
 }
 if(cmd==='m!comprar'){
  const buscado=(args[1]||'').toLowerCase();
  if(buscado==='pocion'){
    if(j.oro<50) return msg.reply({embeds:[embed('⚠️ ORO INSUFICIENTE',SEP+'\nLa poción cuesta **50** y tenés **'+j.oro+'**.')]});
    j.oro-=50; j.pociones++; await save(id);
    return msg.reply({embeds:[embed('🛒 COMPRA REALIZADA',SEP+'\n🧪 **Poción de Vida**\n↳ Pociones: **'+j.pociones+'** · Oro restante: **'+j.oro+'**',0x2ECC71)]});
  }
  const item=itemPorId(buscado);
  if(!item) return msg.reply({embeds:[embed('⚠️ ITEM NO EXISTE',SEP+'\nUsá `m!tienda`')]});
  if(j.oro<item.precio) return msg.reply({embeds:[embed('⚠️ ORO INSUFICIENTE',SEP+'\nNecesitás **'+item.precio+'** y tenés **'+j.oro+'**.')]});
  j.oro-=item.precio; j.inventario.push(item.id); await save(id);
  return msg.reply({embeds:[embed('🛒 COMPRA REALIZADA',SEP+'\n'+textoItem(item)+'\n↳ Oro restante: **'+j.oro+'**\n↳ Equipalo con `m!inventario`',0x2ECC71)]});
 }
});
conectarMongo().then(()=>client.login(process.env.TOKEN)).catch(e=>{console.error('Error Mongo:',e.message);client.login(process.env.TOKEN);});
