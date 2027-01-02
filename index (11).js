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
process.on('unhandledRejection',e=>console.error('Error no atrapado:',e));
let db={}; let coleccion=null; let colTiradas=null; const tiradas={};
async function conectarMongo(){
  const mongo=new MongoClient(process.env.MONGO_URI);
  await mongo.connect();
  coleccion=mongo.db('malditochad').collection('jugadores');
  colTiradas=mongo.db('malditochad').collection('tiradas');
  const todos=await coleccion.find({}).toArray();
  for(const j of todos) db[j._id]=j;
  for(const t of await colTiradas.find({}).toArray()) tiradas[t._id]=t.clases;
  console.log('Mongo conectado, jugadores:',todos.length);
}
async function save(id){ if(coleccion && db[id]) await coleccion.updateOne({_id:id},{$set:db[id]},{upsert:true}); }
async function guardarTirada(id){ if(colTiradas) await colTiradas.updateOne({_id:id},{$set:{_id:id,clases:tiradas[id]}},{upsert:true}); }
async function borrarTirada(id){ delete tiradas[id]; if(colTiradas) await colTiradas.deleteOne({_id:id}); }

const CLASES=[
 {id:'espadachin',nombre:'Espadachín',emoji:'⚔️',poder:14,vida:120,defensa:5,critico:10,velocidad:35},
 {id:'asesino',nombre:'Asesino',emoji:'🗡️',poder:17,vida:90,defensa:2,critico:25,velocidad:55},
 {id:'mago',nombre:'Mago',emoji:'🔮',poder:16,vida:95,defensa:3,critico:12,velocidad:25},
 {id:'arquero',nombre:'Arquero',emoji:'🏹',poder:15,vida:100,defensa:3,critico:20,velocidad:45},
 {id:'tanque',nombre:'Tanque',emoji:'🛡️',poder:11,vida:180,defensa:12,critico:5,velocidad:15},
 {id:'curandero',nombre:'Curandero',emoji:'✨',poder:10,vida:110,defensa:4,critico:8,velocidad:28}
];
const CLASES_OCULTAS=[
 {id:'berserker',nombre:'Berserker',emoji:'🪓',poder:19,vida:140,defensa:4,critico:18,velocidad:32,oculta:true,chance:5},
 {id:'invocador',nombre:'Invocador',emoji:'👁️',poder:18,vida:105,defensa:5,critico:14,velocidad:30,oculta:true,chance:3},
 {id:'monarca',nombre:'Monarca de las Sombras',emoji:'👑',poder:22,vida:130,defensa:7,critico:20,velocidad:42,oculta:true,chance:1},
 {id:'ilimitado',nombre:'El Ilimitado',emoji:'♾️',poder:24,vida:125,defensa:6,critico:22,velocidad:48,oculta:true,chance:0.5}
];
const TODAS_CLASES=[...CLASES,...CLASES_OCULTAS];
const RAREZA={comun:'<:rareza_comun:1588253885368115202> Común',raro:'<:rareza_raro:1588253982541746206> Raro',epico:'<:rareza_epico:1588253910047653948> Épico',mitico:'<:rareza_mitico:1588253951353159974> Mítico',leyenda:'♾️ Leyenda'};
const CLASE_INFO={
 espadachin:{rareza:'comun',salida:'~32% de salir entre tus 2 opciones',desc:'Equilibrado y directo. Pega fuerte sin depender de la suerte, ideal para empezar.',rol:'Daño constante'},
 asesino:{rareza:'comun',salida:'~32% de salir entre tus 2 opciones',desc:'Poca vida, mucho crítico y velocidad. Mata rápido o muere rápido.',rol:'Crítico y esquiva'},
 mago:{rareza:'comun',salida:'~32% de salir entre tus 2 opciones',desc:'Daño mágico alto y control: congela y aturde enemigos.',rol:'Daño y control'},
 arquero:{rareza:'comun',salida:'~32% de salir entre tus 2 opciones',desc:'Rápido y preciso, envenena y pega críticos desde lejos.',rol:'Velocidad y veneno'},
 tanque:{rareza:'comun',salida:'~32% de salir entre tus 2 opciones',desc:'Mucha vida y defensa. Aguanta jefes que a otros los borran.',rol:'Aguante'},
 curandero:{rareza:'comun',salida:'~32% de salir entre tus 2 opciones',desc:'Se cura en combate y las pociones le rinden el doble. Casi no muere.',rol:'Curación'},
 berserker:{rareza:'raro',salida:'5% de salir en m!start',desc:'Clase oculta. Daño brutal, y cuanto menos vida le queda, más pega.',rol:'Daño extremo'},
 invocador:{rareza:'epico',salida:'3% de salir en m!start',desc:'Clase oculta. Su sombra pelea con él y pega golpes extra.',rol:'Invocación'},
 monarca:{rareza:'mitico',salida:'1% de salir en m!start',desc:'Clase oculta. Stats altos en todo y un ejército que pelea y tanquea por él.',rol:'Todo en uno'},
 ilimitado:{rareza:'leyenda',salida:'0.5% de salir en m!start',desc:'Clase oculta Leyenda, la más rara del juego. El espacio entre él y el enemigo se estira: muchos golpes ni llegan a tocarlo.',rol:'Infinito y daño extremo'}};
function infoClase(c){ return CLASE_INFO[c.id]||{rareza:'comun',salida:'-',desc:'',rol:'-'}; }
const SKILLS={
 espadachin:[{nombre:'Corte Rápido',nivel:1,cd:2,mult:1.4,critExtra:10,desc:'Daño x1.4, +10% crítico'},{nombre:'Estocada Veloz',nivel:5,cd:3,mult:1.8,desc:'Daño x1.8'},{nombre:'Danza de Filos',nivel:10,cd:5,mult:2.5,desc:'Daño x2.5'},{nombre:'Corte del Amanecer',nivel:15,cd:6,mult:3.2,desc:'Daño x3.2'}],
 asesino:[{nombre:'Puñalada',nivel:1,cd:2,mult:1.3,critExtra:30,desc:'Daño x1.3, +30% crítico'},{nombre:'Golpe Sombrío',nivel:5,cd:3,mult:1.7,esquivaNext:true,desc:'Daño x1.7 y esquivás el próximo ataque'},{nombre:'Ejecución',nivel:10,cd:5,mult:2,ejecucion:true,desc:'Daño x3 si al enemigo le queda poca vida'},{nombre:'Mil Sombras',nivel:15,cd:6,mult:2.6,critExtra:50,desc:'Daño x2.6, +50% crítico'}],
 mago:[{nombre:'Bola de Fuego',nivel:1,cd:2,mult:1.5,veneno:2,desc:'Daño x1.5 y quemadura 2 turnos'},{nombre:'Prisión de Hielo',nivel:5,cd:4,mult:1.2,aturde:true,desc:'Daño x1.2 y aturde 1 turno'},{nombre:'Meteoro',nivel:10,cd:5,mult:2.8,desc:'Daño x2.8'},{nombre:'Juicio Arcano',nivel:15,cd:6,mult:3.4,desc:'Daño x3.4'}],
 arquero:[{nombre:'Tiro Preciso',nivel:1,cd:2,mult:1.4,critExtra:20,desc:'Daño x1.4, +20% crítico'},{nombre:'Flecha Venenosa',nivel:5,cd:3,mult:1.2,veneno:3,desc:'Daño x1.2 y veneno 3 turnos'},{nombre:'Lluvia de Flechas',nivel:10,cd:5,mult:2.4,desc:'Daño x2.4'},{nombre:'Flecha Celestial',nivel:15,cd:6,mult:3,critExtra:25,desc:'Daño x3, +25% crítico'}],
 tanque:[{nombre:'Golpe de Escudo',nivel:1,cd:2,mult:1.1,escudo:0.5,desc:'Daño x1.1 y reducís el próximo daño a la mitad'},{nombre:'Muralla',nivel:5,cd:4,mult:0,escudo:0.2,desc:'Reducís el próximo daño un 80%'},{nombre:'Impacto Sísmico',nivel:10,cd:5,mult:2,aturde:true,desc:'Daño x2 y aturde 1 turno'},{nombre:'Fortaleza Viviente',nivel:15,cd:6,mult:1.6,escudo:0.1,desc:'Daño x1.6 y reducís el próximo daño un 90%'}],
 berserker:[{nombre:'Hachazo Brutal',nivel:1,cd:2,mult:1.6,critExtra:10,desc:'Daño x1.6, +10% crítico'},{nombre:'Furia Sangrienta',nivel:5,cd:4,mult:2,desc:'Daño x2'},{nombre:'Torbellino de Guerra',nivel:10,cd:5,mult:2.7,desc:'Daño x2.7'},{nombre:'Ira del Dios Caído',nivel:15,cd:6,mult:3.6,desc:'Daño x3.6'}],
 invocador:[{nombre:'Garra Espectral',nivel:1,cd:2,mult:1.5,veneno:2,desc:'Daño x1.5 y veneno 2 turnos'},{nombre:'Atadura del Vacío',nivel:5,cd:4,mult:1.3,aturde:true,desc:'Daño x1.3 y aturde'},{nombre:'Legión Menor',nivel:10,cd:5,mult:2.6,desc:'Daño x2.6'},{nombre:'Puerta del Abismo',nivel:15,cd:6,mult:3.3,aturde:true,desc:'Daño x3.3 y aturde'}],
 monarca:[{nombre:'Orden: Levantate',nivel:1,cd:2,mult:1.7,desc:'Abre tus sombras: Soldado Nv.1 · Tank Nv.6 · Igris Nv.12 · Beru Nv.20'},{nombre:'Ejército de Sombras',nivel:5,cd:4,mult:2.2,desc:'Daño x2.2'},{nombre:'Dominio del Monarca',nivel:10,cd:5,mult:2.9,esquivaNext:true,desc:'Daño x2.9 y esquivás el próximo ataque'},{nombre:'Autoridad Absoluta',nivel:15,cd:6,mult:4,desc:'Daño x4'}],
 ilimitado:[{nombre:'Azul: Atracción',nivel:1,cd:2,mult:1.6,critExtra:15,desc:'Daño x1.6, +15% crítico. Atrae al enemigo hacia el vacío'},{nombre:'Rojo: Repulsión',nivel:5,cd:4,mult:2,aturde:true,desc:'Daño x2 y aturde 1 turno'},{nombre:'Vacío Infinito',nivel:10,cd:5,mult:2.6,esquivaNext:true,desc:'Daño x2.6 y el próximo golpe no te toca'},{nombre:'Púrpura',nivel:15,cd:7,mult:4.4,critExtra:20,desc:'Daño x4.4, +20% crítico. Borra todo lo que toca'}],
 curandero:[{nombre:'Luz Sanadora',nivel:1,cd:3,mult:0,cura:0.3,desc:'Te curás 30% de tu vida'},{nombre:'Castigo Sagrado',nivel:5,cd:3,mult:1.6,critExtra:10,desc:'Daño x1.6, +10% crítico'},{nombre:'Bendición Mayor',nivel:10,cd:5,mult:0,cura:0.6,desc:'Te curás 60% de tu vida'},{nombre:'Resurrección Menor',nivel:15,cd:7,mult:1,cura:0.8,desc:'Daño x1 y te curás 80% de tu vida'}]
};
const SOMBRAS=[
 {id:'soldado',nombre:'Soldado de Sombras',emoji:'👤',nivel:1,cd:4,mult:0.5,intercepta:30,vidaPct:0.35,desc:'Pega x0.5 · 30% de recibir el golpe por vos'},
 {id:'tank',nombre:'Tank',emoji:'🐻',nivel:6,cd:6,mult:0.3,intercepta:70,vidaPct:0.8,desc:'Pega x0.3 · 70% de recibir el golpe por vos, mucha vida'},
 {id:'igris',nombre:'Igris',emoji:'🩸',nivel:12,cd:6,mult:0.9,critExtra:25,intercepta:40,vidaPct:0.5,desc:'Pega x0.9 con +25% crítico · 40% de cubrirte'},
 {id:'beru',nombre:'Beru',emoji:'🐜',nivel:20,cd:7,mult:0.4,intercepta:35,vidaPct:0.45,desc:'Pega x0.4, envenena y te cura 8% · 35% de cubrirte'}];
function crearSombra(sh,vidaMax){ const hp=Math.max(10,Math.floor(vidaMax*(sh.vidaPct||0.4))); return {...sh,turnos:3,recien:true,hp:hp,hpMax:hp}; }
// Devuelve texto si la sombra intercepto el golpe (y le resta su vida), o null si no.
function interceptaSombra(holder,d){ const sh=holder&&holder.sombra; if(!sh||Math.random()*100>=(sh.intercepta||0))return null; sh.hp-=d; let t=sh.emoji+' **'+sh.nombre+'** se metió en el medio y recibió **-'+d+' HP** por **'+holder.j.nombre+'** ('+Math.max(0,Math.ceil(sh.hp))+'/'+sh.hpMax+' HP de sombra)'; if(sh.hp<=0){t+='\n🌑 **'+sh.nombre+'** se deshizo protegiéndolo.';holder.sombra=null;} return t; }
function textoSombra(sh){ return sh?' '+sh.emoji+' **'+sh.nombre+'** ('+sh.turnos+' turnos · '+Math.max(0,Math.ceil(sh.hp))+'/'+sh.hpMax+' HP · cubre '+sh.intercepta+'%)':''; }
const SKILL_ICONO={'Corte Rápido':'🗡️','Estocada Veloz':'💨','Danza de Filos':'🌪️','Corte del Amanecer':'🌅','Puñalada':'🔪','Golpe Sombrío':'🌑','Ejecución':'💀','Mil Sombras':'👥','Bola de Fuego':'🔥','Prisión de Hielo':'❄️','Meteoro':'☄️','Juicio Arcano':'🔮','Tiro Preciso':'🎯','Flecha Venenosa':'☠️','Lluvia de Flechas':'🌧️','Flecha Celestial':'🌟','Golpe de Escudo':'🛡️','Muralla':'🧱','Impacto Sísmico':'🌍','Fortaleza Viviente':'🏰','Hachazo Brutal':'🪓','Furia Sangrienta':'🩸','Torbellino de Guerra':'🌀','Ira del Dios Caído':'😈','Garra Espectral':'👻','Atadura del Vacío':'🕳️','Legión Menor':'👁️','Puerta del Abismo':'🚪','Orden: Levantate':'🖐️','Ejército de Sombras':'⚔️','Dominio del Monarca':'👑','Autoridad Absoluta':'♟️','Luz Sanadora':'💚','Castigo Sagrado':'✝️','Bendición Mayor':'🙏','Resurrección Menor':'🕊️','Azul: Atracción':'🔵','Rojo: Repulsión':'🔴','Vacío Infinito':'♾️','Púrpura':'🟣'};
const SKILL_TIER=['🟢 Básica','🔵 Avanzada','🟣 Élite','🟡 Definitiva'];
// Items SIN imagen: cada uno lleva un icono ilustrado donde iria el emoji, tipo Nakamacord.
// Si despues subis emojis propios a la aplicacion del bot (Developer Portal > Emojis),
// reemplazas el icono por su codigo, ej: icono:'<:arma01:123456789>' y anda en cualquier sv sin ocupar emojis del servidor.
const ITEMS=[
 {id:'arma-01',nombre:'Colmillo de Acero Gris',tipo:'Arma',rareza:'<:rareza_comun:1588253885368115202> Común',precio:200,poder:5,vida:0,defensa:0,critico:0,velocidad:0,icono:'<:arma01:1588253750387278076>',em:'arma01'},
 {id:'arma-02',nombre:'Daga del Alba Rota',tipo:'Arma',rareza:'<:rareza_raro:1588253982541746206> Raro',precio:450,req:3,poder:9,vida:0,defensa:0,critico:5,velocidad:8,icono:'<:arma02:1588253769127170109>',em:'arma02'},
 {id:'arma-03',nombre:'Báculo de Ceniza Azul',tipo:'Arma',rareza:'<:rareza_raro:1588253982541746206> Raro',precio:450,req:3,poder:9,vida:10,defensa:0,critico:0,velocidad:0,icono:'<:arma03:1588253796814037225>',em:'arma03'},
 {id:'arma-04',nombre:'Arco de Raíz Negra',tipo:'Arma',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:2500,req:6,poder:14,vida:0,defensa:0,critico:8,velocidad:5,icono:'<:arma04:1588253827054837800>',em:'arma04'},
 {id:'arma-05',nombre:'Mandoble del Juicio',tipo:'Arma',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:2500,req:6,poder:15,vida:20,defensa:3,critico:0,velocidad:-3,icono:'<:arma05:1588253852778369158>',em:'arma05'},
 {id:'acc-01',nombre:'Amuleto de Vida',tipo:'Accesorio',rareza:'<:rareza_comun:1588253885368115202> Común',precio:150,poder:0,vida:50,defensa:0,critico:0,velocidad:0,icono:'<:acc01:1588253351542522099>',em:'acc01'},
 {id:'acc-02',nombre:'Capa del Conquistador Menor',tipo:'Accesorio',rareza:'<:rareza_mitico:1588253951353159974> Mítico',precio:12000,req:12,poder:20,vida:30,defensa:2,critico:5,velocidad:15,icono:'<:acc02:1588253642786340894>',em:'acc02'},
 {id:'arma-06',nombre:'Katana del Viento Cortante',tipo:'Arma',rareza:'<:rareza_raro:1588253982541746206> Raro',precio:600,req:3,poder:11,vida:0,defensa:0,critico:10,velocidad:10,icono:'<:arma06:1588419134700519425>'},
 {id:'arma-07',nombre:'Lanza del Cazador de Dragones',tipo:'Arma',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:2800,req:6,poder:18,vida:15,defensa:2,critico:8,velocidad:4,icono:'<:arma07:1588419104576905358>'},
 {id:'arma-08',nombre:'Guadaña de la Luna Negra',tipo:'Arma',rareza:'<:rareza_mitico:1588253951353159974> Mítico',precio:12000,req:12,poder:26,vida:0,defensa:0,critico:20,velocidad:12,icono:'<:arma08:1588423855704375502>'},
 {id:'arma-09',nombre:'Martillo de la Montaña',tipo:'Arma',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:2500,req:6,poder:20,vida:40,defensa:5,critico:0,velocidad:-8,icono:'<:arma09:1588419055990345860>'},
 {id:'arma-10',nombre:'Ballesta de Repetición',tipo:'Arma',rareza:'<:rareza_raro:1588253982541746206> Raro',precio:700,req:3,poder:12,vida:0,defensa:0,critico:12,velocidad:15,icono:'<:arma10:1588419031394943086>'},
 {id:'arma-11',nombre:'Espada del Monarca Caído',tipo:'Arma',rareza:'<:rareza_mitico:1588253951353159974> Mítico',precio:20000,req:12,poder:34,vida:50,defensa:6,critico:15,velocidad:10,icono:'<:arma11:1588418993759199292>'},
 {id:'arma-12',nombre:'Dagas Gemelas del Eclipse',tipo:'Arma',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:3200,req:6,poder:17,vida:0,defensa:0,critico:22,velocidad:20,icono:'<:arma12:1588418961609851030>'},
 {id:'arm-01',nombre:'Armadura de Cuero Reforzado',tipo:'Armadura',rareza:'<:rareza_comun:1588253885368115202> Común',precio:350,poder:0,vida:60,defensa:5,critico:0,velocidad:0,icono:'<:arm01:1588419184285450423>'},
 {id:'arm-02',nombre:'Coraza de Mithril',tipo:'Armadura',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:3000,req:6,poder:5,vida:120,defensa:12,critico:0,velocidad:5,icono:'<:arm02:1588419212051877979>'},
 {id:'arm-03',nombre:'Manto de Sombras Vivas',tipo:'Armadura',rareza:'<:rareza_mitico:1588253951353159974> Mítico',precio:14000,req:12,poder:12,vida:90,defensa:9,critico:10,velocidad:25,icono:'<:arm03:1588419155911114887>'},
 {id:'acc-04',nombre:'Botas del Viento',tipo:'Accesorio',rareza:'<:rareza_raro:1588253982541746206> Raro',precio:550,req:3,poder:3,vida:20,defensa:0,critico:5,velocidad:25,icono:'<:acc04:1588423903280365793>'},
 {id:'acc-05',nombre:'Ojo del Francotirador',tipo:'Accesorio',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:2500,req:6,poder:10,vida:0,defensa:0,critico:25,velocidad:5,icono:'<:acc05:1588423887421444097>'},
 {id:'acc-06',nombre:'Corazón de Dragón',tipo:'Accesorio',rareza:'<:rareza_mitico:1588253951353159974> Mítico',precio:16000,req:12,poder:18,vida:150,defensa:8,critico:10,velocidad:8,icono:'<:acc06:1588423872414351410>'},
 {id:'acc-03',nombre:'Anillo de Sangre Fría',tipo:'Accesorio',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:2500,req:6,poder:8,vida:25,defensa:0,critico:10,velocidad:3,icono:'<:acc03:1588253724718010458>',em:'acc03'},
 {id:'craft-01',nombre:'Garra del Rey Jabalí',tipo:'Arma',rareza:'<:rareza_raro:1588253982541746206> Raro',precio:0,crafteo:true,poder:13,vida:20,defensa:2,critico:6,velocidad:4,icono:'<:craft01:1588423831603773612>'},
 {id:'craft-02',nombre:'Corona de la Catacumba',tipo:'Accesorio',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:0,req:6,crafteo:true,poder:10,vida:70,defensa:6,critico:8,velocidad:0,icono:'<:craft02:1588423810393309295>'},
 {id:'craft-03',nombre:'Colmillo del Desierto',tipo:'Arma',rareza:'<:rareza_epico:1588253910047653948> Épico',precio:0,req:11,crafteo:true,poder:24,vida:30,defensa:3,critico:14,velocidad:10,icono:'<:craft03:1588423787370647675>'},
 {id:'craft-04',nombre:'Coraza de Ceniza Viva',tipo:'Armadura',rareza:'<:rareza_mitico:1588253951353159974> Mítico',precio:0,req:16,crafteo:true,poder:14,vida:140,defensa:14,critico:5,velocidad:6,icono:'<:craft04:1588423753136742500>'},
 {id:'krampus-01',nombre:'Cadena de Krampus',tipo:'Arma',rareza:'<:rareza_mitico:1588253951353159974> Mítico',precio:0,req:8,dropExclusivo:'Krampus',poder:28,vida:40,defensa:4,critico:12,velocidad:6,icono:'⛓️'},
 {id:'craft-05',nombre:'Fragmento de la Cima',tipo:'Accesorio',rareza:'<:rareza_mitico:1588253951353159974> Mítico',precio:0,req:20,crafteo:true,poder:30,vida:100,defensa:10,critico:18,velocidad:18,icono:'<:craft05:1588423727413207101>'}
];
const POCIONES={
 chica:{id:'pocion-chica',nombre:'Poción Chica',campo:'pocionesChicas',cura:0.25,precio:30,icono:'🧪',tipo:'Consumible',rareza:'<:rareza_comun:1588253885368115202> Común',poder:0,vida:0,defensa:0,critico:0,velocidad:0},
 normal:{id:'pocion',nombre:'Poción de Vida',campo:'pociones',cura:0.4,precio:50,icono:'🧪',tipo:'Consumible',rareza:'<:rareza_comun:1588253885368115202> Común',poder:0,vida:0,defensa:0,critico:0,velocidad:0},
 grande:{id:'pocion-grande',nombre:'Poción Grande',campo:'pocionesGrandes',cura:0.7,precio:120,icono:'⚗️',tipo:'Consumible',rareza:'<:rareza_raro:1588253982541746206> Raro',poder:0,vida:0,defensa:0,critico:0,velocidad:0},
 elixir:{id:'elixir',nombre:'Elixir Total',campo:'elixires',cura:1,precio:300,icono:'✨',tipo:'Consumible',rareza:'<:rareza_epico:1588253910047653948> Épico',poder:0,vida:0,defensa:0,critico:0,velocidad:0}};
const PASIVAS={
 espadachin:{nombre:'Filo Constante',desc:'+10% de Poder'},
 asesino:{nombre:'Ojo Asesino',desc:'+8% de Crítico'},
 mago:{nombre:'Mente Arcana',desc:'+12% de Poder'},
 arquero:{nombre:'Pies Ligeros',desc:'+10 de Velocidad (más esquiva y doble golpe)'},
 tanque:{nombre:'Muralla Viviente',desc:'+15% de Vida y +3 de Defensa'},
 curandero:{nombre:'Manos Santas',desc:'Las pociones curan 50% más y regenerás 3% de vida por turno en combate'},
 berserker:{nombre:'Furia Final',desc:'Con menos de 35% de vida, tu daño sube 30%'},
 invocador:{nombre:'Sombra Aliada',desc:'20% de que tu sombra pegue un golpe extra de 50%'},
 monarca:{nombre:'Autoridad del Monarca',desc:'+10% de Poder y +10% de Vida'},
 ilimitado:{nombre:'Infinito',desc:'25% de que cualquier golpe enemigo se frene antes de tocarte y no te haga daño'}};
function nivelMaestria(j){ return Math.min(10,Math.floor(((j&&j.maestria)||0)/100)+1); }
const POCION={id:'pocion',nombre:'Poción de Vida',tipo:'Consumible',rareza:'<:rareza_comun:1588253885368115202> Común',precio:50,poder:0,vida:0,defensa:0,critico:0,velocidad:0,icono:'🧪'};
const EMOJI_ID={'arma01': '1588253750387278076', 'arma02': '1588253769127170109', 'arma03': '1588253796814037225', 'arma04': '1588253827054837800', 'arma05': '1588253852778369158', 'acc01': '1588253351542522099', 'acc02': '1588253642786340894', 'acc03': '1588253724718010458', 'rareza_comun': '1588253885368115202', 'rareza_raro': '1588253982541746206', 'rareza_epico': '1588253910047653948', 'rareza_mitico': '1588253951353159974'};
function emojiMenu(it){ if(it.em&&EMOJI_ID[it.em])return {id:EMOJI_ID[it.em],name:it.em}; const m=String(it.icono||'').match(/^<a?:(\w+):(\d+)>$/); if(m)return {id:m[2],name:m[1]}; return it.icono||'🔹'; }
const U=id=>'https://images.unsplash.com/photo-'+id+'?w=1000&q=80&auto=format&fit=crop';
// Una imagen distinta para cada piso (link externo, sin subir archivos)
const IMG_PISOS=[
 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgS_iaDiIiJ1pL1A0EsHtVMVOcgtMaaMjWLsFclex4pZ95Grpj2OmLP45Fwlus08g6jTGbYIh76EBJ3GybxCipRUlLsdfS8qHOKaMq_Y8kO_qZk-ymgmmMYdpOa69dud2AII2abkf9KJaYh06FM58g06hTAOxDXBGXyWTWH8OedTQHrJKFMndkap9ibKZHU/s16000-rw/princess-mononoke-006.jpg',
 'https://animesolution.com/wp-content/uploads/2020/01/Violet-Evergarden-10-BD_21.04_2020.01.06_03.46.04.jpg',
 'https://www.themoviedb.org/t/p/w1000_and_h563_face/bo53Yk3OuRivHtSAB4WLRWWPHq9.jpg',
 'https://animesolution.com/wp-content/uploads/2018/03/Violet-Evergarden-10_20.50_2018.03.15_21.50.29.jpg',
 'https://i.pinimg.com/originals/11/35/b5/1135b5e25a81f86779493a9e16b4f777.jpg',
 'https://blog.sakugabooru.com/wp-content/uploads/2017/10/abyss12-1038x576.jpg',
 'https://i.pinimg.com/originals/db/63/f1/db63f170b6fb054d5020039f9324003d.png',
 'https://sunublo.com/wp-content/uploads/2026/11/spot09-akayama.jpg',
 'https://i0.wp.com/i.kek.sh/6DtMbQJvamk.jpg?ssl=1',
 'https://assetstorev1-prd-cdn.unity3d.com/key-image/53d26fd2-d1d0-41ee-acad-bab6b6468bca.jpg?v=1',
 'https://www.nautiljon.com/images/breves/00/94/1692599454701_image.webp',
 'https://wallpaperaccess.com/full/9223831.png',
 'https://animesolution.com/wp-content/uploads/2019/04/Kimetsu-no-Yaiba-02_00.42_2019.04.13_15.28.41.jpg',
 'https://cdni.fancaps.net/file/fancaps-animeimages/13588212.jpg',
 'https://animesolution.com/wp-content/uploads/2020/08/Overlord-09_15.45_2020.08.28_21.04.49.jpg',
 'https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/fd39b0c9-fc35-4a4e-96c7-e4639e0887d7/de08gcj-74205a7f-26f1-4442-a7a9-1025c20360b0.jpg/v1/fill/w_1192,h_670,q_70,strp/background_study___castle_in_the_sky_by_martulen_de08gcj-pre.jpg',
 'https://images.kinorium.com/movie/shot/301948/w1500_47595882.jpg',
 'https://animerants.net/wp-content/uploads/2020/12/made-in-abyss-2.png?w=1400&h=1000&crop=1',
 'https://pbs.twimg.com/media/ExyklenU4AUwNfy.jpg',
 'https://cdn.oneesports.gg/wp-content/uploads/2024/04/Anime_SoloLevelingArise_ThroneRoom-1024x576.jpg'
].map(x=>x.startsWith('http')?x:U(x));
// Y otra imagen distinta para cada jefe
const IMG_JEFES=[
 'https://i.gyazo.com/2ae794fe774c3f2b4fdbcd53712ee080.gif',
 'https://5b0988e595225.cdn.sohucs.com/images/20181121/34a6edb6876f4707b5c8a1a563828a8d.gif',
 'https://media1.tenor.com/m/gypntG2lG6YAAAAd/nola-nola-one-piece.gif',
 'https://img.soogif.com/zwSBPoqFiuG6aPGTWOpgLNHbAsc1Nw28.gif',
 'https://i.pinimg.com/originals/e0/0e/97/e00e971de19d9379ebb509d6dee43a06.gif',
 'https://i.pinimg.com/originals/db/cf/33/dbcf331520bead0b658f8427522d0069.gif',
 'https://media1.tenor.com/m/43eNvKQbam4AAAAC/fire-force-shinrabanshoman.gif',
 'https://comicvine.gamespot.com/a/uploads/original/11124/111246273/7980926-alucardstrength8.gif',
 'https://nekotsuki-studio.com/Picts/Forum-picts/Reviews-Falls-2017/The-Ancient-Magus-Bride/The%20Ancient%20Magus%20Bride%20-%20Elias%20Vs%20Kid%2001.gif',
 'https://media1.tenor.com/m/hv3HcMJnuhEAAAAC/ainz-ooal-gown-overlord.gif',
 'https://i.pinimg.com/originals/26/0c/a8/260ca8c5f5267ddff13e7f2693c57ad3.gif',
 'http://lookpic.com/cdn/i2/s/10262023073902-001.png',
 'https://wallpaper.papik.pro/uploads/posts/2025-02/m7et0011-p-11-anime-na-klaviaturu-klinok-rassekajuschij-demonov.jpg',
 'https://otakuauthor.com/wp-content/uploads/2023/01/Fire-Force-Episode-29-Charon-using-stored-energy.jpg',
 'https://animesolution.com/wp-content/uploads/2020/07/Overlord-03_04.35_2020.07.17_14.49.31.jpg',
 'https://www.epicdope.com/wp-content/uploads/2022/05/kaido-1-1280x720.jpg',
 'https://2ch.su/a/src/8021910/17875847829412230219.jpg',
 'https://animeland.website/api/proxy-image?url=https%3A%2F%2Fshikimori.one%2Fsystem%2Fscreenshots%2Foriginal%2F81e976fa166513405ee171f0d7b6252a361d3701.jpg%3F1676718591',
 'https://static1.srcdn.com/wordpress/wp-content/uploads/2024/06/bleach-ulquiorra-segunda-etapa.jpg',
 'https://api.duniagames.co.id/api/content/upload/file/14781453251632391477.jpg'
].map(x=>x.startsWith('http')?x:U(x));
const ZONAS=['Bosque y Llanura','Cueva y Ruinas','Tierras Extremas','Cima de la Torre'];
const NOMBRES_PISO=['Bosque de los Inicios','Llanura Verde','Río de Piedra','Colina del Viento','Claro del Alba','Cueva Húmeda','Ruinas Olvidadas','Mina Abandonada','Templo Hundido','Catacumbas','Pantano Venenoso','Desierto de Ceniza','Bosque Nevado','Tierras Volcánicas','Fortaleza Oscura','Islas Flotantes','Reino Submarino','El Abismo','Mundo Hueco','Trono del Monarca'];
const MONSTRUOS=[['Lobo Gris','Jabalí Salvaje','Slime Verde'],['Goblin Explorador','Cuervo Carmesí','Rata de Llanura'],['Tortuga de Río','Serpiente de Piedra','Sapo Gigante'],['Halcón Cortante','Cabra de Guerra','Zorro del Viento'],['Ciervo Espina','Abeja Reina Menor','Oso Joven'],['Murciélago Ciego','Araña de Cueva','Gólem de Barro'],['Esqueleto Errante','Gárgola Rota','Cultista Oscuro'],['Topo de Hierro','Duende Minero','Cristal Viviente'],['Guardia Ahogado','Serpiente del Templo','Sombra Antigua'],['Necrófago','Caballero Sin Cabeza','Alma en Pena'],['Cocodrilo del Pantano','Bruja del Lodo','Sanguijuela Rey'],['Escorpión Rojo','Hiena de Duna','Víbora Solar'],['Espejismo Viviente','Camello de Guerra','Djinn Menor'],['Buitre del Cañón','Lagarto de Roca','Bandido del Desierto'],['Águila Solar','Minotauro Joven','Sacerdote del Sol'],['Imp de Ceniza','Salamandra Ígnea','Perro de Lava'],['Orco de Fortaleza','Ballestero Oscuro','Sabueso Infernal'],['Gólem de Magma','Dragón Menor','Elemental de Fuego'],['Guardia Real Caído','Hechicero de la Corte','Quimera'],['Centinela de la Cima','Ángel Caído Menor','Dragón de la Torre']];
const JEFES=['Rey Jabalí Colmillo Roto','Jefe Goblin Grak','Serpiente Madre del Río','Señor del Viento','Oso Anciano del Claro','Reina Araña de la Cueva','Gárgola Mayor','Gólem de Hierro Negro','Sumo Sacerdote Ahogado','Rey de las Catacumbas','Bruja Madre del Pantano','Señor de la Arena','Demonio Araña','Guardián de Fuego','Rey No Muerto','Dragón Celestial','Kraken','Bestia del Abismo','Demonio Alado','Monarca de la Destrucción'];
function datosPiso(piso){ const i=Math.min(20,Math.max(1,piso))-1; const zona=ZONAS[Math.floor(i/5)]; return {numero:i+1,nombre:NOMBRES_PISO[i],monstruos:MONSTRUOS[i],jefe:JEFES[i],img:IMG_PISOS[i],jefeImg:IMG_JEFES[i],zona:zona}; }
const MATERIALES=[{id:'mat-1',nombre:'Fragmento de Colmillo',icono:'🦷',pisos:'1-5'},{id:'mat-2',nombre:'Hueso de Catacumba',icono:'🦴',pisos:'6-10'},{id:'mat-3',nombre:'Veneno Cristalizado',icono:'🧪',pisos:'11-15'},{id:'mat-4',nombre:'Núcleo de Ceniza',icono:'🔥',pisos:'16-19'},{id:'mat-5',nombre:'Esquirla de la Cima',icono:'💎',pisos:'20'}];
const RECETAS=[{item:'craft-01',mat:'mat-1',cantidad:3,oro:300},{item:'craft-02',mat:'mat-2',cantidad:3,oro:1000},{item:'craft-03',mat:'mat-3',cantidad:3,oro:2500},{item:'craft-04',mat:'mat-4',cantidad:3,oro:6000},{item:'craft-05',mat:'mat-5',cantidad:2,oro:10000}];
function materialDePiso(n){ return MATERIALES[n<=5?0:n<=10?1:n<=15?2:n<=19?3:4]; }
function tituloCazador(j){ return j.piso>=20?'👑 Conquistador de la Torre':j.piso>=16?'🌋 Azote de la Fortaleza':j.piso>=11?'🦂 Superviviente del Desierto':j.piso>=6?'💀 Explorador de Ruinas':j.piso>=3?'⚔️ Cazador en Ascenso':'🌱 Novato de la Torre'; }
function dropsPiso(n){ return {cazaExp:25+n*5,cazaOro:40+n*15,jefeExp:80+n*12,jefeOro:200+n*55,misExp:[10+n*3,25+n*5],misOro:[25+n*8,60+n*14]}; }
function textoDrops(n){ const d=dropsPiso(n); return '⚔️ Caza: **'+d.cazaExp+' EXP** · **'+d.cazaOro+' Oro** · 15% poción\n👑 Jefe: **'+d.jefeExp+' EXP** · **'+d.jefeOro+' Oro** · 35% poción · '+materialDePiso(n).icono+' **'+materialDePiso(n).nombre+'** asegurado\n📜 Misión: **'+d.misExp[0]+'-'+d.misExp[1]+' EXP** · **'+d.misOro[0]+'-'+d.misOro[1]+' Oro**'; }
function pisoPedido(args,j){ if(!args[1]) return {p:datosPiso(j.piso)}; const n=parseInt(args[1]); if(isNaN(n)||n<1||n>20) return {error:'El piso tiene que ser un número del **1 al 20**. Ejemplo: `m!cazar 3`'}; if(n>j.piso) return {error:'🔒 El **Piso '+n+'** todavía está bloqueado. Estás en el **'+j.piso+'**, primero vencé a su jefe con `m!jefe '+j.piso+'`.'}; return {p:datosPiso(n)}; }
function getRango(n){ if(n>=30)return'Rango S'; if(n>=20)return'Rango A'; if(n>=12)return'Rango B'; if(n>=8)return'Rango C'; if(n>=4)return'Rango D'; return'Rango E'; }
function embed(t,d,c=COLOR){ return new EmbedBuilder().setTitle(t).setDescription(d).setColor(c).setFooter({text:'Malditochad • 20 Pisos • v21'}); }
function itemPorId(id){ return ITEMS.find(i=>i.id===id); }
function buscarItem(txt){ if(!txt)return null; const norm=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); const t=norm(txt); return ITEMS.find(i=>i.id===t)||ITEMS.find(i=>norm(i.nombre)===t)||ITEMS.find(i=>norm(i.nombre).includes(t)); }

function clasePorId(id){ return TODAS_CLASES.find(c=>c.id===id); }
function asegurar(j){
  if(!Array.isArray(j.inventario)) j.inventario=[];
  j.inventario=j.inventario.map(x=>{ if(itemPorId(x))return x; const f=ITEMS.find(i=>String(x).includes(i.nombre)||(String(x).includes('Espada de Acero')&&i.id==='arma-01')); return f?f.id:x; }).filter(x=>itemPorId(x));
  if(!j.equipado) j.equipado={A:null,B:null};
  if(!j.piso) j.piso=1;
  if(j.pociones===undefined) j.pociones=1; j.oro=Number(j.oro)||0;
  if(j.hp===undefined) j.hp=null;
  if(j.pvpG===undefined){j.pvpG=0;j.pvpP=0;} if(!j.materiales||typeof j.materiales!=='object')j.materiales={}; if(j.ultimaMision===undefined)j.ultimaMision=0; if(j.jefesVencidos===undefined)j.jefesVencidos=0; if(j.pocionesChicas===undefined)j.pocionesChicas=0; if(j.pocionesGrandes===undefined)j.pocionesGrandes=0; if(j.elixires===undefined)j.elixires=0; if(j.maestria===undefined)j.maestria=0; if(j.ultimoDiario===undefined)j.ultimoDiario=0; if(j.racha===undefined)j.racha=0; if(j.nombreCustom===undefined)j.nombreCustom=null; if(j.foto===undefined)j.foto=null; if(j.frase===undefined)j.frase=null; if(j.colorPerfil===undefined)j.colorPerfil=null;
}
function bonus(j){ asegurar(j); const b={poder:0,vida:0,defensa:0,critico:0,velocidad:0}; for(const s of ['A','B']){ const it=itemPorId(j.equipado[s]); if(it) for(const k in b) b[k]+=it[k]||0; } return b; }
function stats(j){
  const c=clasePorId(j.claseId)||CLASES[0]; const b=bonus(j);
  const ma=nivelMaestria(j)-1; // +2% poder y vida por nivel de maestria
  let poder=Math.floor((j.poder+b.poder)*(1+ma*0.02)), vidaMax=Math.floor((j.vida+b.vida+(j.nivel-1)*10)*(1+ma*0.02));
  let defensa=c.defensa+b.defensa, critico=c.critico+b.critico, velocidad=Math.max(1,c.velocidad+b.velocidad);
  if(j.claseId==='espadachin')poder=Math.floor(poder*1.1);
  if(j.claseId==='mago')poder=Math.floor(poder*1.12);
  if(j.claseId==='asesino')critico+=8;
  if(j.claseId==='arquero')velocidad+=10;
  if(j.claseId==='tanque'){vidaMax=Math.floor(vidaMax*1.15);defensa+=3;}
  if(j.claseId==='monarca'){poder=Math.floor(poder*1.1);vidaMax=Math.floor(vidaMax*1.1);}
  if(j.claseId==='ilimitado'){poder=Math.floor(poder*1.08);}
  const esquiva=Math.min(35,Math.floor(velocidad/4));
  const danoMin=Math.max(1,Math.floor(poder*0.8)), danoMax=Math.max(danoMin,Math.ceil(poder*1.2));
  const doble=Math.min(30,Math.max(0,Math.floor((velocidad-30)/2)));
  const dps=Math.round(((danoMin+danoMax)/2)*(1+critico/100*0.5)*(1+doble/100)*10)/10;
  return {poder,vidaMax,defensa,critico,velocidad,esquiva,danoMin,danoMax,doble,dps};
}
function hpActual(j){ const s=stats(j); if(j.hp===null||j.hp===undefined||j.hp>s.vidaMax) j.hp=s.vidaMax; return j.hp; }
function barra(a,m){ const p=Math.max(0,Math.min(1,a/m)); const l=Math.round(p*10); return '█'.repeat(l)+'░'.repeat(10-l)+' '+Math.max(0,Math.ceil(a))+'/'+m; }
function textoItem(it){ return (it.icono||'🔹')+' **'+it.nombre+'** | '+it.rareza+'\n↳ +'+it.poder+' Poder · +'+it.vida+' Vida'+(it.defensa?' · +'+it.defensa+' Defensa':'')+(it.critico?' · +'+it.critico+'% Crítico':'')+(it.velocidad?' · +'+it.velocidad+' Velocidad':'')+(it.req?' · 🔒 Piso '+it.req+'+':'')+' · `'+it.id+'`'; }
function ganarExp(j,exp){ j.exp+=exp; let t=''; while(j.exp>=100){ j.nivel++; j.exp-=100; j.poder+=3; j.hp=stats(j).vidaMax; t+='\n🌟 **¡SUBISTE A NIVEL '+j.nivel+'!** Ahora sos **'+getRango(j.nivel)+'** · Vida restaurada'; } return t; }
function usarPocion(j,tipo){
  asegurar(j); const p=POCIONES[tipo]||POCIONES.normal;
  const s=stats(j); const hp=hpActual(j);
  if(j[p.campo]<=0) return {ok:false,msg:'No tenés '+p.nombre+'. Comprá con `m!tienda` o `m!comprar '+p.id+'`.'};
  if(hp>=s.vidaMax) return {ok:false,msg:'Ya tenés la vida llena, no gastes la poción.'};
  j[p.campo]--;
  const mult=j.claseId==='curandero'?1.5:1;
  const cura=Math.min(Math.floor(s.vidaMax*p.cura*mult), s.vidaMax-hp);
  j.hp=hp+cura;
  return {ok:true,cura:cura,nombre:p.nombre,restantes:j[p.campo]};
}
const pendientes={}; const enCombate=new Set();

async function combate(msg,j,enemigo,op){
  const id=msg.author.id;
  if(enCombate.has(id)) return msg.reply({embeds:[embed('⚠️ YA ESTÁS EN COMBATE',SEP+'\nTerminá tu pelea actual primero.')]});
  enCombate.add(id);
  const s=stats(j); let hpJ=hpActual(j), hpE=enemigo.vida, turno=1;
  let log=['Te cruzaste con **'+enemigo.nombre+'**. No parece que te vaya a dejar pasar.','**'+enemigo.nombre+'** salió de entre las sombras y te cortó el paso.','Escuchaste un ruido, te diste vuelta y ahí estaba **'+enemigo.nombre+'**.'][Math.floor(Math.random()*3)];
  if(s.velocidad<enemigo.velocidad){
    if(Math.random()*100<s.esquiva) log+='\n💨 Es más rápido, pero esquivaste su primer golpe.';
    else { const d=Math.max(1,Math.floor(enemigo.dano*(0.8+Math.random()*0.4))-s.defensa); hpJ-=d; log+='\n⚡ Te agarró desprevenido y te pegó primero: **-'+d+' HP**'; }
  } else log+='\n⚡ Llegaste a moverte antes. Empezás vos.';
  const cds=(SKILLS[j.claseId]||[]).map(()=>0); let furiaJefe=false; let veneno=0,escudo=1,esquivaNext=false,aturdido=false; let menuSombra=false,sombra=null,sombraCds={}; const yoSolo={j:j,get sombra(){return sombra;},set sombra(v){sombra=v;}};
  const skills=SKILLS[j.claseId]||[];
  function armar(final){
    const e=embed((op.jefe?'👑 JEFE: ':'⚔️ ')+enemigo.nombre, SEP+'\n**Turno '+turno+'** · '+op.titulo+'\n\n👤 **'+j.nombre+'** ('+j.clase+' Nv.'+j.nivel+')\n`'+barra(hpJ,s.vidaMax)+'`'+textoSombra(sombra)+'\nDPS **'+s.dps+'** · Defensa **'+s.defensa+'** · Crítico **'+s.critico+'%** · Velocidad **'+s.velocidad+'**\n\n👹 **'+enemigo.nombre+'**\n`'+barra(hpE,enemigo.vida)+'`\n\n'+log+'\n\n🧪 Chicas **'+j.pocionesChicas+'** · Pociones **'+j.pociones+'** · Grandes **'+j.pocionesGrandes+'** · Elixir **'+j.elixires+'**');
    if(op.img) e.setImage(op.img);
    if(op.thumb) e.setThumbnail(op.thumb);
    if(final) return {embeds:[e],components:[]};
    if(menuSombra){
      const fS=new ActionRowBuilder().addComponents(SOMBRAS.map(sh=>new ButtonBuilder().setCustomId('sombra_'+sh.id).setLabel(j.nivel<sh.nivel?sh.emoji+' '+sh.nombre+' Nv.'+sh.nivel:((sombraCds[sh.id]||0)>0?sh.emoji+' '+sh.nombre+' ('+sombraCds[sh.id]+')':sh.emoji+' '+sh.nombre)).setStyle(ButtonStyle.Danger).setDisabled(j.nivel<sh.nivel||(sombraCds[sh.id]||0)>0)));
      const fV=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('sombra_volver').setLabel('↩️ Volver').setStyle(ButtonStyle.Secondary));
      return {embeds:[e],components:[fS,fV]};
    }
    const f1=new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('atk').setLabel('Atacar').setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId('pocion_chica').setLabel('Chica ('+j.pocionesChicas+')').setStyle(ButtonStyle.Success).setDisabled(j.pocionesChicas<=0),
      new ButtonBuilder().setCustomId('pocion').setLabel('Poción ('+j.pociones+')').setStyle(ButtonStyle.Success).setDisabled(j.pociones<=0),
      new ButtonBuilder().setCustomId('pocion_grande').setLabel('Grande ('+j.pocionesGrandes+')').setStyle(ButtonStyle.Success).setDisabled(j.pocionesGrandes<=0),
      new ButtonBuilder().setCustomId('huir').setLabel('Huir').setStyle(ButtonStyle.Secondary));
    const f2=new ActionRowBuilder().addComponents(skills.map((sk,i)=>{
      const bloq=j.nivel<sk.nivel;
      return new ButtonBuilder().setCustomId('skill'+i).setLabel(bloq?sk.nombre+' Nv.'+sk.nivel:(cds[i]>0?sk.nombre+' ('+cds[i]+')':sk.nombre)).setStyle(ButtonStyle.Danger).setDisabled(bloq||cds[i]>0);
    }));
    f2.addComponents(new ButtonBuilder().setCustomId('elixir').setLabel('✨ Elixir ('+j.elixires+')').setStyle(ButtonStyle.Success).setDisabled(j.elixires<=0)); return {embeds:[e],components:[f1,f2]};
  }
  const mensaje=await msg.reply(armar(false));
  const collector=mensaje.createMessageComponentCollector({time:180000});
  collector.on('collect',async inter=>{
    if(inter.user.id!==id) return inter.reply({content:'Este combate no es tuyo, los pisos son solo de a 1.',ephemeral:true});
    if(inter.customId==='sombra_volver'){ menuSombra=false; log='↩️ Bajaste la mano. Elegí otra acción.'; return inter.update(armar(false)); }
    if(inter.customId==='skill0'&&j.claseId==='monarca'){ menuSombra=true; log='👑 *«Levantate.»*\n'+SOMBRAS.map(sh=>'• '+sh.emoji+' **'+sh.nombre+'**'+(j.nivel<sh.nivel?' 🔒 Nv.'+sh.nivel:'')+' — '+sh.desc).join('\n'); return inter.update(armar(false)); }
    log=''; let huyo=false;
    function golpe(mult,critExtra){ if(j.claseId==='berserker'&&hpJ<=s.vidaMax*0.35)mult*=1.3; let d=(s.danoMin+Math.random()*(s.danoMax-s.danoMin))*mult; const crit=Math.random()*100<s.critico+(critExtra||0); if(crit)d*=1.5; d=Math.max(1,Math.floor(d)); hpE-=d; return d+(crit?' **¡CRÍTICO!**':''); }
    if(inter.customId==='huir'){ if(Math.random()*100<40+s.velocidad){huyo=true;log='🏃 Escapaste del combate.';} else log='🏃 Intentaste huir y no pudiste.'; }
    else if(inter.customId.startsWith('pocion')||inter.customId==='elixir'){ const tipo=inter.customId==='pocion'?'normal':inter.customId==='elixir'?'elixir':inter.customId.replace('pocion_',''); const p=POCIONES[tipo]; if(j[p.campo]>0){ j[p.campo]--; const cura=Math.floor(s.vidaMax*p.cura*(j.claseId==='curandero'?1.5:1)); hpJ=Math.min(s.vidaMax,hpJ+cura); log=p.icono+' Usaste **'+p.nombre+'**: **+'+cura+' HP**'; } }
    else if(inter.customId==='atk'){ log=['⚔️ Le diste de lleno: **-'+golpe(1,0)+' HP**.','⚔️ Tu golpe entró limpio: **-'+golpe(1,0)+' HP**.','⚔️ Lo alcanzaste antes de que retrocediera: **-'+golpe(1,0)+' HP**.'][Math.floor(Math.random()*3)]; if(hpE>0&&Math.random()*100<s.doble) log+='\n⚡ **Doble golpe**: **-'+golpe(1,0)+' HP** más.'; if(hpE>0&&j.claseId==='invocador'&&Math.random()<0.2) log+='\n👁️ Tu **sombra** pegó también: **-'+golpe(0.5,0)+' HP**.'; }
    else if(inter.customId.startsWith('sombra_')){
      const sh=SOMBRAS.find(x=>x.id===inter.customId.slice(7)); menuSombra=false; sombra=crearSombra(sh,s.vidaMax); sombraCds[sh.id]=sh.cd; cds[0]=2;
      log='👑 Levantaste a '+sh.emoji+' **'+sh.nombre+'** ('+sombra.hp+' HP · cubre '+sh.intercepta+'%): **-'+golpe(sh.mult,sh.critExtra||0)+' HP**';
      if(sh.id==='beru'){veneno=Math.max(veneno,3);const c=Math.floor(s.vidaMax*0.08);hpJ=Math.min(s.vidaMax,hpJ+c);log+='\n🐜 Beru envenena al enemigo y te cura **+'+c+' HP**.';}
    }
    else if(inter.customId.startsWith('skill')){
      const i=parseInt(inter.customId.slice(5)), sk=skills[i]; cds[i]=sk.cd; log='✨ **'+sk.nombre+'**';
      if(sk.cura){ const cura=Math.floor(s.vidaMax*sk.cura); hpJ=Math.min(s.vidaMax,hpJ+cura); log+=': te curaste **+'+cura+' HP**'; }
      if(sk.mult>0){ let m=sk.mult; if(sk.ejecucion&&hpE<=enemigo.vida*0.35)m=3; log+=': **-'+golpe(m,sk.critExtra)+' HP** al enemigo.'; }
      if(sk.veneno){veneno=sk.veneno;log+='\n☠️ Enemigo envenenado.';}
      if(sk.aturde){aturdido=true;log+='\n💫 Enemigo aturdido.';}
      if(sk.escudo)escudo=sk.escudo;
      if(sk.esquivaNext)esquivaNext=true;
    }
    if(j.claseId==='curandero'&&hpJ>0&&hpJ<s.vidaMax){ const rg=Math.max(1,Math.floor(s.vidaMax*0.03)); hpJ=Math.min(s.vidaMax,hpJ+rg); log+='\n✨ Regeneración: **+'+rg+' HP**'; }
    if(sombra&&hpE>0&&hpJ>0){ if(sombra.recien)sombra.recien=false; else{ log+='\n'+sombra.emoji+' **'+sombra.nombre+'** ataca: **-'+golpe(sombra.mult,sombra.critExtra||0)+' HP**'; if(sombra.id==='beru'){veneno=Math.max(veneno,3);const c=Math.floor(s.vidaMax*0.08);hpJ=Math.min(s.vidaMax,hpJ+c);log+=' · te cura +'+c+' HP';} sombra.turnos--; if(sombra.turnos<=0){log+='\n🌑 **'+sombra.nombre+'** volvió a tu sombra.';sombra=null;} } }
    for(const k in sombraCds) if(sombraCds[k]>0)sombraCds[k]--;
    if(veneno>0&&hpE>0){ const vd=Math.max(2,Math.floor(s.poder*0.3)); hpE-=vd; veneno--; log+='\n☠️ Veneno: **-'+vd+' HP**'; }
    for(let i=0;i<cds.length;i++) if(cds[i]>0)cds[i]--;
    if(huyo){ j.hp=Math.max(1,hpJ); await save(id); enCombate.delete(id); collector.stop(); await inter.deferUpdate(); try{await panelMsg.edit({components:[]});}catch(e){} return mensaje.channel.send(armar(true)); }
    if(hpE<=0){
      j.oro+=op.oro; j.victorias++; const maAntes=nivelMaestria(j); j.maestria=(j.maestria||0)+(op.jefe?25:10); const maSubio=nivelMaestria(j)>maAntes?'\n🎓 **¡Maestría nivel '+nivelMaestria(j)+'!** +2% Poder y Vida':' ';
      let extra=op.alGanar?op.alGanar():'';
      const subio=ganarExp(j,op.exp);
      if(!subio) j.hp=Math.max(1,hpJ);
      log+='\n\n🏆 **Cayó.** Pelea terminada.\n• 🧪 **+'+op.exp+' EXP**\n• 🪙 **+'+op.oro+' Oro**'+extra+subio+(maSubio.trim()?maSubio:'');
      await save(id); enCombate.delete(id); collector.stop(); await inter.deferUpdate(); try{await panelMsg.edit({components:[]});}catch(e){} return msg.channel.send(armar(true));
    }
    if(aturdido){ log+='\n💫 El enemigo está aturdido y pierde su turno.'; aturdido=false; }
    else if(esquivaNext){ log+='\n💨 Esquivaste el ataque enemigo.'; esquivaNext=false; }
    else if(j.claseId==='ilimitado'&&Math.random()<0.25){ log+='\n♾️ **Infinito**: el golpe se frenó antes de tocarte. **0 daño**.'; }
    else if(Math.random()*100<s.esquiva){ log+='\n💨 Esquivaste el ataque enemigo por tu velocidad.'; }
    else { let mult=1,extra=''; if(op.jefe&&turno%3===0){mult=1.8;extra=' 💥 **¡ATAQUE ESPECIAL!**';} if(op.jefe&&hpE<=enemigo.vida*0.3){mult*=1.5; if(!furiaJefe){furiaJefe=true;extra+=' 🔥 **¡ENTRÓ EN FURIA!**';}} const critE=op.jefe&&Math.random()*100<15; if(critE)mult*=1.5; const d=Math.max(1,Math.floor((enemigo.dano*mult*(0.8+Math.random()*0.4)-s.defensa)*escudo)); const interS=interceptaSombra(yoSolo,d); if(interS)log+='\n👹 **'+enemigo.nombre+'** contraatacó'+extra+'\n'+interS; else {hpJ-=d; log+='\n👹 **'+enemigo.nombre+'** contraatacó: **-'+d+' HP**'+extra+(critE?' **¡CRÍTICO!**':'');} }
    escudo=1;
    if(hpJ<=0){
      const perdido=Math.floor(j.oro*0.10); j.oro-=perdido; j.derrotas++; j.hp=Math.floor(s.vidaMax*0.5); hpJ=j.hp;
      log+='\n\n💀 **'+enemigo.nombre+' te dejó tirado.**\n• Perdiste **'+perdido+' Oro** (10%)\n• Volvés con **50% de vida**\n↳ Curate desde `m!inventario` antes de volver a pelear.';
      await save(id); enCombate.delete(id); collector.stop(); return inter.update(armar(true));
    }
    j.hp=hpJ; await save(id); turno++;
    await inter.update(armar(false));
  });
  collector.on('end',async (c,reason)=>{ enCombate.delete(id); if(reason==='time'){ try{await mensaje.edit({components:[]});}catch(e){} } });
}

client.on('messageCreate',async msg=>{
 if(msg.author.bot) return;
 const id=msg.author.id;
 const args=msg.content.trim().split(/ +/);
 const cmd=args[0].toLowerCase();

 if(cmd==='m!help'||cmd==='m!guia'||cmd==='m!ayuda'){
  const SECCIONES={
   inicio:{emoji:'🌱',nombre:'Empezar',txt:'**🌱 EMPEZAR**\n• `m!start` — Te tocan **2 clases** al azar y elegís 1 con botón\n↳ 🎲 La tirada queda guardada: no se puede re-tirar esperando una oculta\n• `m!clases` — Todas las clases, rareza y % de salida\n• `m!clase mago` — Una clase en detalle\n• `m!skills` — Tus skills · `m!skills @usuario` · `m!skills mago`\n• `m!maestria` — Tu maestría y tu pasiva de clase\n• `m!diario` — Recompensa diaria con racha 🔥'},
   historia:{emoji:'🏰',nombre:'Historia',txt:'**🏰 HISTORIA (solo)**\nSubí los 20 pisos peleando solo. Para avanzar tenés que vencer al jefe de tu piso.\n\n• `m!piso` — Resumen de la torre y drops de tu piso\n• `m!piso 3` — Un piso en detalle, con imagen\n• `m!cazar` — Cazar en tu piso · `m!cazar 3` en uno ya desbloqueado\n• `m!jefe` — Jefe de tu piso: si ganás, subís\n• `m!mision 3` — Encargo rápido en ese piso (cooldown 10 min)\n\n💀 Si morís perdés 10% de tu oro y volvés con 50% de vida.'},
   raids:{emoji:'🌀',nombre:'Raids',txt:'**🌀 RAIDS Y BOSSES**\nLos portales son para farmear en grupo sin avanzar historia.\n\n• `m!portal` — Menú de raids numerado (por ahora solo Krampus)\n• `m!portal krampus` — Directo a la sala de Krampus 🎄👹\n↳ ⛓️ Cadena de Krampus mítica: **2%** de drop para cada uno\n\n↳ En el lobby tocás **Unirme** y el que abrió toca **Empezar**.'},
   equipo:{emoji:'🎒',nombre:'Equipo',txt:'**🎒 EQUIPO, TIENDA Y CURACIÓN**\n• `m!inventario` — Equipar Ranura A / B y tomar pociones\n• `m!tienda` — Panel con menú y botón Comprar\n• `m!comprar colmillo` — Comprar directo por nombre o código (`arma-01`)\n• `m!item colmillo` — Ver un item antes de comprarlo\n• `m!craftear` — Items exclusivos con materiales de jefe\n• `m!pocion` — Poción rápida · `m!pocion chica/grande/elixir` las otras\n\n↳ Los míticos de tienda piden piso alto, y el de Krampus no se compra: solo dropea.'},
   perfil:{emoji:'🎨',nombre:'Perfil',txt:'**🎨 TU FICHA**\n• `m!perfil` — Tu ficha completa\n• `m!perfil @usuario` — La ficha de otro\n• `m!personalizar` — Guía para dejarla a tu manera\n• `m!nombre Satoru Gojo` — Nombre de tu cazador\n• `m!foto` + imagen adjunta — Foto de tu ficha\n• `m!frase El más fuerte` — Tu frase o palabra\n• `m!color #7B2FF7` — Color del borde\n\n↳ Sacar algo: `m!nombre quitar`, `m!foto quitar`, etc.'},
   social:{emoji:'⚔️',nombre:'Social',txt:'**⚔️ SOCIAL**\n• `m!pvp @usuario` — Lo desafías y puede **aceptar o rechazar**\n• `m!ranking` — Top cazadores del servidor\n• `m!perfil @usuario` — Ver la ficha de otro\n• `m!skills @usuario` — Ver las skills de otro\n\n↳ Para pelear en grupo contra un boss: `m!portal`'}
  };
  const ALIAS={empezar:'inicio',inicio:'inicio',clases:'inicio',historia:'historia',pisos:'historia',piso:'historia',raid:'raids',raids:'raids',portal:'raids',portales:'raids',boss:'raids',equipo:'equipo',tienda:'equipo',items:'equipo',item:'equipo',pociones:'equipo',perfil:'perfil',ficha:'perfil',personalizar:'perfil',social:'social',pvp:'social',ranking:'social'};
  let actual=ALIAS[(args[1]||'').toLowerCase()]||null;
  const armar=()=>{
    const botones=Object.keys(SECCIONES).map(k=>new ButtonBuilder().setCustomId('guia_'+k).setLabel(SECCIONES[k].nombre).setEmoji(SECCIONES[k].emoji).setStyle(k===actual?ButtonStyle.Primary:ButtonStyle.Secondary));
    botones.push(new ButtonBuilder().setCustomId('guia_home').setLabel('Índice').setEmoji('📖').setStyle(actual?ButtonStyle.Secondary:ButtonStyle.Primary));
    const filas=[new ActionRowBuilder().addComponents(botones.slice(0,4)),new ActionRowBuilder().addComponents(botones.slice(4))];
    const cuerpo=actual?SECCIONES[actual].txt:'Subí los **20 pisos** peleando solo. Los **portales** son para farmear en grupo sin avanzar historia.\n\nTocá una sección 👇\n'+Object.values(SECCIONES).map(x=>'• '+x.emoji+' **'+x.nombre+'**').join('\n')+'\n\n↳ También directo: `m!guia tienda`, `m!guia raids`, `m!guia perfil`...';
    return {embeds:[embed('📖 GUÍA DEL CAZADOR'+(actual?' — '+SECCIONES[actual].emoji+' '+SECCIONES[actual].nombre:''),SEP+'\n'+cuerpo)],components:filas};
  };
  const mensaje=await msg.reply(armar());
  const collector=mensaje.createMessageComponentCollector({time:180000});
  collector.on('collect',async inter=>{
    if(inter.user.id!==id) return inter.reply({content:'Esta guía no es tuya, usá m!guia.',ephemeral:true});
    actual=inter.customId==='guia_home'?null:inter.customId.slice(5);
    await inter.update(armar());
  });
  collector.on('end',async ()=>{ try{await mensaje.edit({components:[]});}catch(e){} });
  return;
 }
 if(cmd==='m!clases'||cmd==='m!clase'){
   const buscada=(args[1]||'').toLowerCase();
   if(cmd==='m!clase'&&buscada){
     const c=clasePorId(buscada);
     if(!c) return msg.reply({embeds:[embed('📚 CLASES',SEP+'\nEsa clase no existe. Mirá la lista con `m!clases`.')]});
     const inf=infoClase(c), pas=PASIVAS[c.id];
     const sk=SKILLS[c.id].map((x,n)=>(SKILL_ICONO[x.nombre]||'✨')+' **'+x.nombre+'** '+SKILL_TIER[n]+' · Nv.'+x.nivel+'\n↳ '+x.desc).join('\n');
     return msg.reply({embeds:[embed(c.emoji+' '+c.nombre.toUpperCase(),SEP+'\n'+RAREZA[inf.rareza]+' · 🎲 Salida: **'+inf.salida+'**\n🎯 Rol: **'+inf.rol+'**\n\n'+inf.desc+'\n\n📊 ❤️ Vida '+c.vida+' · ⚔️ Poder '+c.poder+' · 🛡️ Defensa '+c.defensa+' · 🎯 Crítico '+c.critico+'% · 💨 Velocidad '+c.velocidad+'\n🌟 **Pasiva: '+(pas?pas.nombre:'-')+'** ↳ '+(pas?pas.desc:'')+'\n\n**Skills**\n'+sk)]});
   }
   const linea=c=>{const inf=infoClase(c);return c.emoji+' **'+c.nombre+'** · '+RAREZA[inf.rareza]+' · 🎲 '+inf.salida+'\n↳ '+inf.rol+' — `m!clase '+c.id+'`';};
   return msg.reply({embeds:[embed('📚 CLASES DEL CAZADOR',SEP+'\nEn `m!start` te tocan **2 clases** al azar y elegís 1. La tirada queda guardada: no se puede re-tirar esperando una oculta.\n\n**Clases normales**\n'+CLASES.map(linea).join('\n')+'\n\n**🌟 Clases ocultas** (reemplazan una opción si salen)\n'+CLASES_OCULTAS.map(linea).join('\n')+'\n\n↳ Detalle de cada una: `m!clase mago` · Skills: `m!skills mago`')]});
 }
 if(cmd==='m!skills'){
   const mencionado=msg.mentions.users.first();
   let clase=null, dueno=null;
   if(mencionado&&db[mencionado.id]){ dueno=db[mencionado.id]; asegurar(dueno); clase=clasePorId(dueno.claseId); }
   else if(args[1]&&!mencionado) clase=clasePorId(args[1].toLowerCase());
   else if(db[id]){ dueno=db[id]; asegurar(dueno); clase=clasePorId(dueno.claseId); }
   if(!clase) return msg.reply({embeds:[embed('✨ SKILLS',SEP+'\nUsá `m!skills` (las tuyas), `m!skills @usuario` o `m!skills mago`.\n↳ Clases: espadachin asesino mago arquero tanque curandero\n🌟 Ocultas (salen en m!start): berserker 5% · invocador 3% · monarca 1% · ilimitado 0.5% ♾️ Leyenda')]});
   const st=dueno?stats(dueno):null;
   const lista=SKILLS[clase.id].map((sk,n)=>{
     const desbloqueada=!dueno||dueno.nivel>=sk.nivel;
     const efectos=[sk.aturde?'💫 Aturde':null,sk.veneno?'☠️ Veneno '+sk.veneno+' turnos':null,sk.escudo?'🛡️ Reduce daño':null,sk.esquivaNext?'💨 Esquiva el próximo':null,sk.critExtra?'🎯 +'+sk.critExtra+'% crítico':null,sk.cura?'💚 Cura '+Math.round(sk.cura*100)+'%':null,sk.ejecucion?'💀 Ejecuta con poca vida':null].filter(Boolean).join(' · ');
     const danoEst=st&&sk.mult>0?' · Daño aprox **'+Math.floor(st.danoMin*sk.mult)+'-'+Math.floor(st.danoMax*sk.mult)+'**':'';
     return (desbloqueada?'':'🔒 ')+(SKILL_ICONO[sk.nombre]||'✨')+' **'+sk.nombre+'**  '+SKILL_TIER[n]+'\n↳ '+sk.desc+danoEst+'\n↳ '+(desbloqueada?'✅ Desbloqueada':'🔒 Se desbloquea en **Nv.'+sk.nivel+'**')+' · ⏳ Enfriamiento **'+sk.cd+' turnos**'+(efectos?'\n↳ '+efectos:'');
   }).join('\n\n');
   const pas=PASIVAS[clase.id];
   const prox=dueno?SKILLS[clase.id].find(sk=>dueno.nivel<sk.nivel):null;
   return msg.reply({embeds:[embed('✨ SKILLS — '+clase.emoji+' '+clase.nombre+(dueno?' · '+dueno.nombre:''),SEP+'\n'+lista+'\n\n'+SEP+'\n🌟 **Pasiva: '+(pas?pas.nombre:'-')+'**\n↳ '+(pas?pas.desc:'')+'\n\n📊 Stats base: ❤️ '+clase.vida+' · ⚔️ '+clase.poder+' · 🛡️ '+clase.defensa+' · 🎯 '+clase.critico+'% · 💨 '+clase.velocidad+(prox?'\n🔜 Próxima skill: **'+prox.nombre+'** en Nv.'+prox.nivel:''))]});
 }
 if(cmd==='m!start'){
  if(db[id]) return msg.reply({embeds:[embed('⚠️ YA TENÉS CAZADOR',SEP+'\nUsá `m!perfil`')]});
  let dos, yaTiro=false;
  if(tiradas[id]){ dos=tiradas[id].map(x=>clasePorId(x)).filter(Boolean); yaTiro=dos.length===2; }
  if(!yaTiro){
    dos=[...CLASES].sort(()=>Math.random()-0.5).slice(0,2);
    const tirada=Math.random()*100; let acum=0;
    for(const oc of CLASES_OCULTAS){ acum+=oc.chance; if(tirada<acum){ dos[1]=oc; break; } }
    tiradas[id]=dos.map(c=>c.id); await guardarTirada(id);
  }
  pendientes[id]=dos;
  const lista=dos.map((c,i)=>'• **'+(i+1)+'.** '+c.emoji+' **'+c.nombre+'** · '+RAREZA[infoClase(c).rareza]+(c.oculta?' 🌟 **¡CLASE OCULTA!**':'')+'\n↳ 🎲 '+infoClase(c).salida+' · '+infoClase(c).rol+'\n↳ Poder '+c.poder+' · Vida '+c.vida+' · Defensa '+c.defensa+' · Crítico '+c.critico+'% · Velocidad '+c.velocidad).join('\n\n');
  const fila=new ActionRowBuilder().addComponents(dos.map((c,i)=>
    new ButtonBuilder().setCustomId('clase'+i).setLabel(c.nombre).setEmoji(c.emoji).setStyle(i===0?ButtonStyle.Primary:ButtonStyle.Success)));
  const mensaje=await msg.reply({embeds:[embed('🌀 DESPERTAR DEL CAZADOR',SEP+'\n<@'+id+'>, el Sistema te despertó.\n'+(yaTiro?'🎲 Esta es tu tirada guardada de antes.\n':'')+'Te tocaron **2 clases** al azar, elegí 1 con los botones:\n\n'+lista+'\n\n⏳ Tenés 60 segundos para tocar el botón. 🎲 Tu tirada queda guardada: si se vence, al volver te tocan estas mismas 2 clases, no se puede re-tirar.')],components:[fila]});
  const collector=mensaje.createMessageComponentCollector({time:60000});
  collector.on('collect',async inter=>{
    if(inter.user.id!==id) return inter.reply({content:'Este despertar no es tuyo, usá m!start.',ephemeral:true});
    if(db[id]) return inter.reply({content:'Ya tenés cazador.',ephemeral:true});
    const c=dos[parseInt(inter.customId.slice(5))];
    db[id]={_id:id,nombre:msg.author.username,nivel:1,exp:0,oro:100,clase:c.nombre,claseId:c.id,poder:c.poder,vida:c.vida,victorias:0,derrotas:0,portales:0,piso:1,hp:c.vida,pociones:1,inventario:[],equipado:{A:null,B:null}};
    delete pendientes[id]; await borrarTirada(id); await save(id); collector.stop();
    await inter.update({embeds:[embed('✨ CLASE ELEGIDA',SEP+'\n<@'+id+'> ahora es '+c.emoji+' **'+c.nombre+'**\n↳ Empezás en el **Piso 1** con 1 poción.\nUsá `m!piso` y después `m!cazar`.',0x2ECC71)],components:[]});
  });
  collector.on('end',async (c,reason)=>{ if(reason==='time'&&!db[id]){ delete pendientes[id]; try{await mensaje.edit({components:[]});}catch(e){} } });
  return;
 }
 if(cmd==='m!elegir'){
  if(db[id]) return msg.reply({embeds:[embed('⚠️ YA TENÉS CLASE',SEP+'\nUsá `m!perfil`')]});
  if(!pendientes[id]) return msg.reply({embeds:[embed('⚠️ PRIMERO EMPEZÁ',SEP+'\nUsá `m!start` y tocá el botón de tu clase.')]});
  const c=pendientes[id][parseInt(args[1])-1];
  if(!c) return msg.reply({embeds:[embed('⚠️ ELEGÍ 1 O 2',SEP+'\nO tocá el botón de la clase.')]});
  db[id]={_id:id,nombre:msg.author.username,nivel:1,exp:0,oro:100,clase:c.nombre,claseId:c.id,poder:c.poder,vida:c.vida,victorias:0,derrotas:0,portales:0,piso:1,hp:c.vida,pociones:1,inventario:[],equipado:{A:null,B:null}};
  delete pendientes[id]; await borrarTirada(id); await save(id);
  return msg.reply({embeds:[embed('✨ CLASE ELEGIDA',SEP+'\n<@'+id+'> ahora es '+c.emoji+' **'+c.nombre+'**\n↳ Usá `m!piso` y después `m!cazar`.',0x2ECC71)]});
 }
 if(cmd==='m!reset'){ args.splice(1,0,'reset'); }
 if(cmd==='m!owner'&&!args[1]){
  if(id!==OWNER_ID) return msg.reply({embeds:[embed('⛔ SOLO EL OWNER',SEP+'\nEste comando es solo para el owner.',0xC0392B)]});
  return msg.reply({embeds:[embed('👑 COMANDOS OWNER',SEP+'\n• `m!owner item @usuario arma-01`\n• `m!owner oro @usuario 1000`\n• `m!owner clase @usuario asesino`\n• `m!owner reset @usuario` — Borra su cazador y su tirada, empieza de 0\n• `m!owner reroll @usuario` — Le libera la tirada de clases guardada\n↳ ID: espadachin asesino mago arquero tanque curandero berserker invocador monarca ilimitado',0xF1C40F)]});
 }
 if(cmd==='m!owner'||cmd==='m!reset'){
  if(id!==OWNER_ID) return msg.reply({embeds:[embed('⛔ SOLO EL OWNER',SEP+'\nEste comando es solo para el owner.',0xC0392B)]});
  const tipo=(args[1]||'').toLowerCase(); let target=msg.mentions.users.first(); if(!target&&args[2]&&/^\d{15,}$/.test(args[2])) target={id:args[2]};
  if(!target) return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nFalta mencionar al usuario. Ejemplo: `m!owner reset @usuario` o `m!reset @usuario`',0xF1C40F)]});
  if(tipo==='reroll'&&!db[target.id]){ await borrarTirada(target.id); return msg.reply({embeds:[embed('🎲 TIRADA LIBERADA',SEP+'\n<@'+target.id+'> puede tirar clases de nuevo con `m!start`.',0xF1C40F)]}); }
   if(!db[target.id]) return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nEse usuario no tiene cazador creado.',0xF1C40F)]});
  const t=db[target.id]; asegurar(t);
  if(tipo==='reset'){
    const fila=new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('reset_si').setLabel('Sí, resetear a '+t.nombre).setEmoji('🗑️').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId('reset_no').setLabel('Cancelar').setStyle(ButtonStyle.Secondary));
    const mensaje=await msg.reply({embeds:[embed('⚠️ RESETEAR CAZADOR',SEP+'\nVas a borrar a **'+t.nombre+'** ('+t.clase+' Nv.'+t.nivel+' · Piso '+t.piso+' · '+t.oro+' Oro).\nPierde nivel, oro, items y progreso. Empieza de 0 con `m!start`.\n\n¿Seguro?',0xC0392B)],components:[fila]});
    const collector=mensaje.createMessageComponentCollector({time:30000});
    collector.on('collect',async inter=>{
      if(inter.user.id!==OWNER_ID) return inter.reply({content:'Solo el owner puede confirmar.',ephemeral:true});
      collector.stop();
      if(inter.customId==='reset_no') return inter.update({embeds:[embed('✅ CANCELADO',SEP+'\nNo se reseteó a nadie.')],components:[]});
      delete db[target.id]; await borrarTirada(target.id);
      if(coleccion) await coleccion.deleteOne({_id:target.id});
      await inter.update({embeds:[embed('🗑️ CAZADOR RESETEADO',SEP+'\n<@'+target.id+'> fue reseteado por el owner.\n↳ Usá `m!start` para empezar de 0.',0xC0392B)],components:[]});
    });
    collector.on('end',async (c,reason)=>{ if(reason==='time'){try{await panelMsg.edit({components:[]});}catch(e){}} });
    return;
  }
  if(tipo==='reroll'){ await borrarTirada(target.id); return msg.reply({embeds:[embed('🎲 TIRADA LIBERADA',SEP+'\n<@'+target.id+'> puede tirar clases de nuevo con `m!start` (solo si no tiene cazador).',0xF1C40F)]}); }
   if(tipo==='item'){ const item=itemPorId((args[3]||'').toLowerCase()); if(!item) return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nItem no existe.',0xF1C40F)]}); t.inventario.push(item.id); await save(target.id); return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',SEP+'\n<@'+target.id+'> recibió **'+item.nombre+'**',0xF1C40F)]}); }
  if(tipo==='oro'){ const cant=parseInt(args[3])||0; t.oro+=cant; await save(target.id); return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',SEP+'\n<@'+target.id+'> recibió **'+cant+' Oro**',0xF1C40F)]}); }
  if(tipo==='clase'){ const c=clasePorId((args[3]||'').toLowerCase()); if(!c) return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nClase no existe.',0xF1C40F)]}); t.clase=c.nombre; t.claseId=c.id; t.poder=c.poder; t.vida=c.vida; t.hp=null; await save(target.id); return msg.reply({embeds:[embed('👑 REGALO DEL OWNER',SEP+'\n<@'+target.id+'> ahora es '+c.emoji+' **'+c.nombre+'**',0xF1C40F)]}); }
  return msg.reply({embeds:[embed('👑 OWNER',SEP+'\nUsá `m!owner` solo para la guía.',0xF1C40F)]});
 }

 if(!db[id]) return;
 const j=db[id]; asegurar(j);

 if(cmd==='m!perfil'){
  const mencionado=msg.mentions.users.first();
  if(mencionado&&!db[mencionado.id]) return msg.reply({embeds:[embed('⚠️ SIN CAZADOR',SEP+'\n<@'+mencionado.id+'> todavía no tiene cazador. Que use `m!start`.')]});
  const pj=mencionado?db[mencionado.id]:j; asegurar(pj);
  const s=stats(pj), hp=hpActual(pj);
  const barraExp='▰'.repeat(Math.min(10,Math.floor(pj.exp/10)))+'▱'.repeat(10-Math.min(10,Math.floor(pj.exp/10)));
  const eqA=itemPorId(pj.equipado.A), eqB=itemPorId(pj.equipado.B), p=datosPiso(pj.piso);
  const ePerfil=embed('👤 FICHA DE CAZADOR — '+(pj.nombreCustom||pj.nombre),SEP+'\n'+(pj.frase?'💬 *"'+pj.frase+'"*\n':'')+tituloCazador(pj)+'\n**'+getRango(pj.nivel)+'** · **Nivel:** '+pj.nivel+' · **Piso:** '+pj.piso+'/20 — '+p.nombre+'\n**EXP:** `'+barraExp+'` '+pj.exp+'/100\n❤️ **Vida:** `'+barra(hp,s.vidaMax)+'`\n\n• Clase: **'+pj.clase+'**\n• Daño: **'+s.danoMin+'-'+s.danoMax+'** · DPS: **'+s.dps+'**\n• Defensa: **'+s.defensa+'** · Crítico: **'+s.critico+'%**\n• Velocidad: **'+s.velocidad+'** · Esquiva: **'+s.esquiva+'%** · Doble golpe: **'+s.doble+'%**\n• 🪙 Oro: **'+pj.oro+'** · 🧪 Chicas **'+pj.pocionesChicas+'** · Pociones **'+pj.pociones+'** · Grandes **'+pj.pocionesGrandes+'** · Elixir **'+pj.elixires+'**\n• 🎓 Maestría: **Nv.'+nivelMaestria(pj)+'** ('+(pj.maestria%100)+'/100) · Pasiva: **'+(PASIVAS[pj.claseId]?PASIVAS[pj.claseId].nombre:'-')+'** · 🔥 Racha diaria: **'+pj.racha+'**\n• Victorias: **'+pj.victorias+'** · Derrotas: **'+pj.derrotas+'** · Raids: **'+pj.portales+'**\n• 👑 Jefes vencidos: **'+pj.jefesVencidos+'** · ⚔️ PvP: **'+pj.pvpG+'G / '+pj.pvpP+'P**\n• 🎒 Materiales: **'+Object.values(pj.materiales).reduce((a,b)=>a+b,0)+'** ↳ `m!craftear`\n\n🛡️ **Equipamiento Activo**\n• Ranura A: '+(eqA?'**'+eqA.nombre+'**':'Vacía')+'\n• Ranura B: '+(eqB?'**'+eqB.nombre+'**':'Vacía')+'\n↳ `m!skills @usuario` para ver sus skills'+(mencionado?'':'\n🎨 Personalizá tu ficha: `m!personalizar`') ,pj.colorPerfil||COLOR); ePerfil.setThumbnail(pj.foto||(mencionado?mencionado.displayAvatarURL():msg.author.displayAvatarURL())); return msg.reply({embeds:[ePerfil]});
 }
 if(cmd==='m!personalizar'||cmd==='m!nombre'||cmd==='m!foto'||cmd==='m!frase'||cmd==='m!lema'||cmd==='m!color'){
   const limpio=t=>String(t||'').replace(/@/g,'').replace(/\s+/g,' ').trim();
   if(cmd==='m!personalizar') return msg.reply({embeds:[embed('🎨 TU FICHA, A TU MANERA',SEP+'\n• `m!nombre Satoru Gojo` — Nombre de tu cazador (máx 24)\n• `m!foto` + imagen adjunta, o `m!foto <link>` — Foto de tu ficha\n• `m!frase El más fuerte` — Tu frase o palabra (máx 60)\n• `m!color #7B2FF7` — Color de tu ficha\n• Sacar algo: `m!nombre quitar` · `m!foto quitar` · `m!frase quitar` · `m!color quitar`\n\n↳ Mirala con `m!perfil`',j.colorPerfil||COLOR)]});
   const resto=limpio(msg.content.split(/\s+/).slice(1).join(' '));
   if(cmd==='m!nombre'){
     if(!resto) return msg.reply({embeds:[embed('🎨 NOMBRE',SEP+'\nUsá `m!nombre TuNombre` (máx 24 caracteres) o `m!nombre quitar`.')]});
     j.nombreCustom=/^quitar$/i.test(resto)?null:resto.slice(0,24); await save(id);
     return msg.reply({embeds:[embed('🎨 NOMBRE LISTO',SEP+'\nTu cazador ahora se llama **'+(j.nombreCustom||j.nombre)+'**. Miralo en `m!perfil`.',0x2ECC71)]});
   }
   if(cmd==='m!frase'||cmd==='m!lema'){
     if(!resto) return msg.reply({embeds:[embed('🎨 FRASE',SEP+'\nUsá `m!frase tu frase` (máx 60) o `m!frase quitar`.')]});
     j.frase=/^quitar$/i.test(resto)?null:resto.slice(0,60); await save(id);
     return msg.reply({embeds:[embed('🎨 FRASE LISTA',SEP+'\n'+(j.frase?'💬 *"'+j.frase+'"*':'Frase sacada.')+'\n↳ `m!perfil`',0x2ECC71)]});
   }
   if(cmd==='m!color'){
     if(/^quitar$/i.test(resto)){ j.colorPerfil=null; await save(id); return msg.reply({embeds:[embed('🎨 COLOR',SEP+'\nColor sacado, vuelve el de siempre.')]}) ; }
     const m=resto.match(/^#?([0-9a-fA-F]{6})$/); if(!m) return msg.reply({embeds:[embed('🎨 COLOR',SEP+'\nUsá un código hex, ej: `m!color #7B2FF7` (violeta), `#E74C3C` (rojo), `#2ECC71` (verde), `#F1C40F` (dorado).')]});
     j.colorPerfil=parseInt(m[1],16); await save(id);
     return msg.reply({embeds:[embed('🎨 COLOR LISTO',SEP+'\nAsí se va a ver tu ficha. Mirala en `m!perfil`.',j.colorPerfil)]});
   }
   if(/^quitar$/i.test(resto)){ j.foto=null; await save(id); return msg.reply({embeds:[embed('🎨 FOTO',SEP+'\nFoto sacada, vuelve tu avatar de Discord.')]}) ; }
   const adj=msg.attachments.first();
   const url=adj?adj.url:(resto.match(/https?:\/\/\S+/)||[])[0];
   if(!url) return msg.reply({embeds:[embed('🎨 FOTO',SEP+'\nMandá `m!foto` con una imagen adjunta, o `m!foto <link de imagen>`.\n↳ Para sacarla: `m!foto quitar`')]});
   if(!adj&&!/\.(png|jpe?g|gif|webp)(\?|$)/i.test(url)&&!/cdn\.discordapp\.com|media\.discordapp\.net/i.test(url)) return msg.reply({embeds:[embed('🎨 FOTO',SEP+'\nEse link no parece una imagen. Tiene que terminar en .png, .jpg, .gif o .webp. Mejor: adjuntá la imagen con `m!foto`.')]});
   j.foto=url; await save(id);
   const eF=embed('🎨 FOTO LISTA',SEP+'\nEsta va a ser la foto de tu ficha. Mirala en `m!perfil`.',0x2ECC71); eF.setThumbnail(url);
   return msg.reply({embeds:[eF]});
 }
 if(cmd==='m!diario'){
   const ahora=Date.now(), espera=20*60*60*1000;
   if(ahora-j.ultimoDiario<espera){ const falta=espera-(ahora-j.ultimoDiario); const h=Math.floor(falta/3600000), m=Math.floor(falta%3600000/60000); return msg.reply({embeds:[embed('🎁 DIARIO',SEP+'\nYa reclamaste hoy. Volvé en **'+h+'h '+m+'m**.\n🔥 Racha actual: **'+j.racha+' día(s)**')]}); }
   j.racha=(ahora-j.ultimoDiario<48*60*60*1000)?j.racha+1:1; j.ultimoDiario=ahora;
   const oro=100+j.nivel*20+j.piso*10+j.racha*25; j.oro+=oro; j.pociones++;
   let bonus=''; if(j.racha%3===0){j.pocionesGrandes++;bonus+='\n⚗️ Bonus de racha: **+1 Poción Grande**';}
   if(j.racha%7===0){j.elixires++;bonus+='\n✨ Bonus de semana: **+1 Elixir Total**';}
   const subio=ganarExp(j,30); await save(id);
   return msg.reply({embeds:[embed('🎁 RECOMPENSA DIARIA',SEP+'\n🔥 Racha: **'+j.racha+' día(s)** seguidos\n• 🪙 **+'+oro+' Oro**\n• 🧪 **+1 Poción de Vida**\n• ✨ **+30 EXP**'+bonus+subio+'\n↳ Volvé mañana para no perder la racha.',0xF1C40F)]});
 }
 if(cmd==='m!maestria'||cmd==='m!pasiva'){
   const p=PASIVAS[j.claseId];
   return msg.reply({embeds:[embed('🎓 MAESTRÍA — '+j.clase,SEP+'\n**Nivel de Maestría: '+nivelMaestria(j)+'/10** · Progreso: '+(j.maestria%100)+'/100\n↳ Cada nivel da **+2% Poder y +2% Vida** (ahora +'+(nivelMaestria(j)-1)*2+'%)\n↳ Sube peleando: cazar +10 · jefe/portal +25\n\n**Pasiva: '+(p?p.nombre:'-')+'**\n↳ '+(p?p.desc:'')+'\n\n🔥 Racha diaria: **'+j.racha+'** ↳ `m!diario`')]});
 }
 if(cmd==='m!pocion'||cmd==='m!curar'){
  if(enCombate.has(id)) return msg.reply({embeds:[embed('⚠️ EN COMBATE',SEP+'\nUsá el botón Poción de la pelea.')]});
  const r=usarPocion(j);
  if(!r.ok) return msg.reply({embeds:[embed('🧪 POCIÓN',SEP+'\n'+r.msg)]});
  await save(id); const s=stats(j);
  return msg.reply({embeds:[embed('🧪 POCIÓN TOMADA',SEP+'\n'+r.nombre+': te curaste **+'+r.cura+' HP**\n❤️ `'+barra(j.hp,s.vidaMax)+'`\n↳ Restantes: **'+r.restantes+'**',0x2ECC71)]});
 }
 if(cmd==='m!piso'){
  if(!args[1]){
   const p=datosPiso(j.piso);
   return msg.reply({embeds:[embed('🏰 LA TORRE — 20 PISOS',SEP+'\nEstás en el **Piso '+j.piso+'/20 — '+p.nombre+'** ('+p.zona+')\n👑 Jefe de tu piso: **'+p.jefe+'**\n\n🎁 **Lo que dropea tu piso**\n'+textoDrops(j.piso)+'\n\n**Zonas**\n• Pisos 1-5 · Bosque y Llanura\n• Pisos 6-10 · Cueva y Ruinas\n• Pisos 11-15 · Pantano y Desierto\n• Pisos 16-19 · Volcán y Fortaleza\n• Piso 20 · Cima de la Torre\n\n↳ `m!piso 3` para ver un piso · `m!cazar 3` · `m!jefe 3` · `m!mision 3`')]});
  }
  const n=parseInt(args[1]);
  if(isNaN(n)||n<1||n>20) return msg.reply({embeds:[embed('🏰 PISOS',SEP+'\nEl piso tiene que ser un número del **1 al 20**. Ejemplo: `m!piso 3`')]});
  const p=datosPiso(n), estado=n<j.piso?'✅ Ya lo pasaste':(n===j.piso?'📍 Estás acá':'🔒 Bloqueado, llegá venciendo al jefe del Piso '+(n-1));
  const e=embed('🏰 PISO '+p.numero+'/20 — '+p.nombre,SEP+'\n'+estado+'\nZona: **'+p.zona+'**\n\n👹 **Monstruos:** '+p.monstruos.join(' · ')+'\n👑 **Jefe:** '+p.jefe+'\n\n🎁 **Drops**\n'+textoDrops(n)+(n<=j.piso?'\n\n• `m!cazar '+n+'` · `m!jefe '+n+'` · `m!mision '+n+'`':''));
  e.setImage(p.img); if(p.jefeImg) e.setThumbnail(p.jefeImg);
  return msg.reply({embeds:[e]});
 }
 if(cmd==='m!cazar'){
  const r=pisoPedido(args,j); if(r.error) return msg.reply({embeds:[embed('⚔️ CAZA',SEP+'\n'+r.error)]});
  const p=r.p, d=dropsPiso(p.numero);
  const nombre=p.monstruos[Math.floor(Math.random()*p.monstruos.length)];
  return combate(msg,j,{nombre:nombre,vida:60+p.numero*35,dano:6+p.numero*3,velocidad:15+p.numero*2},{titulo:'Piso '+p.numero+' — '+p.nombre,img:p.img,exp:d.cazaExp,oro:d.cazaOro,alGanar:function(){ if(Math.random()<0.15){j.pociones++; return '\n🧪 **Drop:** 1 poción';} return ''; }});
 }
 if(cmd==='m!jefe'){
  const r=pisoPedido(args,j); if(r.error) return msg.reply({embeds:[embed('👑 JEFE',SEP+'\n'+r.error)]});
  const p=r.p, d=dropsPiso(p.numero), esActual=p.numero===j.piso;
  return combate(msg,j,{nombre:p.jefe,vida:260+p.numero*110,dano:13+p.numero*5,velocidad:20+p.numero*2},{titulo:'Jefe del Piso '+p.numero+' — '+p.nombre,img:p.img,thumb:p.jefeImg,jefe:true,exp:d.jefeExp,oro:d.jefeOro,alGanar:function(){
    j.jefesVencidos++; const mat=materialDePiso(p.numero); const cantMat=Math.random()<0.4?2:1; j.materiales[mat.id]=(j.materiales[mat.id]||0)+cantMat; let txt='\n'+mat.icono+' **Drop de jefe:** '+cantMat+'x '+mat.nombre+' (tenés '+j.materiales[mat.id]+') ↳ `m!craftear`'; if(Math.random()<0.35){j.pociones++; txt+='\n🧪 **Drop:** 1 poción';}
    if(!esActual) return txt+'\n↳ Ya habías pasado este piso, no avanzás de nuevo.';
    if(j.piso>=20) return txt+'\n👑 **¡COMPLETASTE LOS 20 PISOS!**';
    j.piso++; j.hp=null; const np=datosPiso(j.piso);
    return txt+'\n🏰 **¡DESBLOQUEASTE EL PISO '+j.piso+' — '+np.nombre+'!** Vida restaurada.';
  }});
 }
 if((cmd==='m!portal'&&!args[1])||cmd==='m!portales'){
   if(enCombate.has(id)) return msg.reply({embeds:[embed('⚠️ EN COMBATE',SEP+'
Terminá tu pelea actual primero.')]});
   const RAIDS_MENU=[{n:1,emoji:'🎄👹',nombre:'Krampus',desc:'⛓️ Cadena Helada: cada 3 rondas congela a uno. 🌨️ Ventisca: cada 6 golpea a todo el grupo.',drops:'⛓️ Cadena de Krampus (Mítico) **2%** · ⚗️ Poción Grande **50%** · Material **100%** · Oro/EXP x1.8'}];
   const lista=RAIDS_MENU.map(r=>'**'+r.n+'.** '+r.emoji+' **'+r.nombre+'**
↳ '+r.desc+'
↳ 🎁 '+r.drops).join('

')+'

**2.** 🔒 **Próximamente**
**3.** 🔒 **Próximamente**
**4.** 🔒 **Próximamente**
**5.** 🔒 **Próximamente**';
   const fila=new ActionRowBuilder().addComponents([1,2,3,4,5].map(n=>new ButtonBuilder().setCustomId('raidmenu_'+n).setLabel(String(n)).setStyle(n===1?ButtonStyle.Primary:ButtonStyle.Secondary).setDisabled(n!==1)));
   const fila2=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('raidmenu_ant').setLabel('◀ Anterior').setStyle(ButtonStyle.Secondary).setDisabled(true),new ButtonBuilder().setCustomId('raidmenu_sig').setLabel('Siguiente ▶').setStyle(ButtonStyle.Secondary).setDisabled(true),new ButtonBuilder().setCustomId('raidmenu_cerrar').setLabel('❌ Cerrar').setStyle(ButtonStyle.Danger));
   const mensaje=await msg.reply({embeds:[embed('🌀 PORTAL DE RAIDS',SEP+'
Elegí una raid con los números. Grupo de hasta **4 cazadores**.

'+lista+'

↳ Página **1/1** · También directo: `m!portal krampus`')],components:[fila,fila2]});
   const col=mensaje.createMessageComponentCollector({time:90000});
   col.on('collect',async inter=>{
     if(inter.user.id!==id) return inter.reply({content:'Este portal lo abrió '+j.nombre+', usá m!portal para abrir el tuyo.',ephemeral:true});
     col.stop();
     if(inter.customId==='raidmenu_cerrar') return inter.update({embeds:[embed('🌀 PORTAL CERRADO',SEP+'
Cerraste el portal de raids.')],components:[]});
     await inter.update({embeds:[embed('🎄👹 KRAMPUS',SEP+'
Abriendo la sala de la raid...')],components:[]});
     msg.content='m!portal krampus'; client.emit('messageCreate',msg);
   });
   col.on('end',async (c,reason)=>{ if(reason==='time'){try{await mensaje.edit({components:[]});}catch(e){}} });
   return;
 }
 if(cmd==='m!portal'){
   if(enCombate.has(id)) return msg.reply({embeds:[embed('⚠️ EN COMBATE',SEP+'\nTerminá tu pelea actual primero.')]});
   const p=datosPiso(j.piso);
   const BOSSES_PORTAL={krampus:{nombre:'Krampus',titulo:'🎄👹 KRAMPUS',bioma:'Noche de Krampus',img:'https://cdn.darkerdb.com/codex/314a2c60ee86f7aefe04460c16ea0bb4c389f7787a14017be59f9260299ad524',vidaMult:1.6,danoMult:1.25,recompensaMult:1.8,dropItem:'krampus-01',dropChance:2,desc:'⛓️ Cada 3 rondas congela a uno con su **Cadena Helada**. 🌨️ Cada 6, **Ventisca** contra todo el grupo. 🎁 Recompensa x1.8, material asegurado y ⛓️ **Cadena de Krampus** mítica con **2%** de drop.'}};
   const bossEspecial=BOSSES_PORTAL[(args[1]||'').toLowerCase()]||null;
   if(args[1]&&!bossEspecial) return msg.reply({embeds:[embed('🌀 PORTALES',SEP+'\nEse boss no existe todavía. Mirá los disponibles con `m!portales`.')]});
   const biomas=[['Bosque Corrupto',0],['Cueva de Cristal',5],['Ruinas Olvidadas',6],['Pantano Gris',10],['Ladera de Ceniza',15],['Fortaleza Negra',16]];
   const elegido=biomas[Math.floor(Math.random()*biomas.length)]; const bioma=bossEspecial?bossEspecial.bioma:elegido[0];
   const imgPortal=bossEspecial?bossEspecial.img:(IMG_PISOS[elegido[1]]===p.img?IMG_PISOS[(elegido[1]+3)%20]:IMG_PISOS[elegido[1]]);
   const party=[{u:msg.author,j:j}]; enCombate.add(id);
   const barraR=(a,m)=>{const pc=Math.max(0,Math.min(100,Math.round(a/m*100)));const l=Math.round(pc/10);return '🟩'.repeat(l)+'⬜'.repeat(10-l)+' **'+pc+'%**';};
   const armarLobby=()=>({embeds:[embed(bossEspecial?bossEspecial.titulo+' — PORTAL ABIERTO':'🌀 PORTAL ABIERTO — '+bioma,SEP+'\n'+(bossEspecial?bossEspecial.desc+'\n\n':'Un Guardián espera del otro lado. ')+'Entren en grupo, solo es mucho más duro.\n\n👥 **Grupo ('+party.length+'/4)**\n'+party.map(x=>'• **'+x.j.nombre+'** ('+x.j.clase+' Nv.'+x.j.nivel+' · Piso '+x.j.piso+')').join('\n')+'\n\n🎮 **Botones**\n• 🌀 **Unirse**: entrás al grupo (máx. 4)\n• ⚔️ **Iniciar raid**: solo el que abrió el portal\n• ❌ **Cancelar**: solo el que abrió el portal\n\n🎁 **Drops por jugador al ganar**\n'+(bossEspecial?'• ⛓️ **Cadena de Krampus** (Mítico) — **2%**\n• ⚗️ Poción Grande — **50%**\n• Material asegurado — **100%**':'• Material del bioma — **40%**')+'\n• 🪙 Oro y EXP según tu daño (el MVP se lleva más)\n• Si no te sale drop raro, igual cobrás el oro completo.').setImage(imgPortal)],components:[new ActionRowBuilder().addComponents(
     new ButtonBuilder().setCustomId('raid_unirse').setLabel('🌀 Unirse').setStyle(ButtonStyle.Primary).setDisabled(party.length>=4),
     new ButtonBuilder().setCustomId('raid_iniciar').setLabel('⚔️ Iniciar raid').setStyle(ButtonStyle.Success),
     new ButtonBuilder().setCustomId('raid_cancelar').setLabel('❌ Cancelar').setStyle(ButtonStyle.Danger))]});
   const mensaje=await msg.reply(armarLobby());
   let empezada=false;
   const lobby=mensaje.createMessageComponentCollector({time:90000});
   lobby.on('collect',async inter=>{
     if(inter.customId==='raid_unirse'){
       if(party.some(x=>x.u.id===inter.user.id)) return inter.reply({content:'Ya estás en el grupo.',ephemeral:true});
       if(!db[inter.user.id]) return inter.reply({content:'Primero creá tu cazador con m!start',ephemeral:true});
       if(enCombate.has(inter.user.id)) return inter.reply({content:'Estás en otra pelea.',ephemeral:true});
       if(party.length>=4) return inter.reply({content:'Grupo lleno (4).',ephemeral:true});
       asegurar(db[inter.user.id]); party.push({u:inter.user,j:db[inter.user.id]}); enCombate.add(inter.user.id);
       return inter.update(armarLobby());
     }
     if(inter.user.id!==id) return inter.reply({content:'Solo el que abrió el portal puede iniciar o cancelar.',ephemeral:true});
     if(inter.customId==='raid_cancelar'){ lobby.stop('cancel'); party.forEach(x=>enCombate.delete(x.u.id)); return inter.update({embeds:[embed('🌀 PORTAL CERRADO',SEP+'\nEl portal se cerró sin entrar nadie.')],components:[]}); }
     if(inter.customId==='raid_iniciar'){ empezada=true; lobby.stop('start'); await inter.deferUpdate(); iniciarRaid(); }
   });
   lobby.on('end',async (c,reason)=>{ if(!empezada&&reason==='time'){ party.forEach(x=>enCombate.delete(x.u.id)); try{await mensaje.edit({embeds:[embed('🌀 PORTAL CERRADO',SEP+'\nNadie entró y el portal se cerró.')],components:[]});}catch(e){} } });
   async function iniciarRaid(){
     const esc=Math.round(party.reduce((a,x)=>a+x.j.nivel+x.j.piso,0)/party.length);
     const jefe={nombre:bossEspecial?bossEspecial.nombre:'Guardián del Portal — '+bioma,vidaMax:Math.floor((200+esc*60)*(0.7+0.55*party.length)*(bossEspecial?bossEspecial.vidaMult:1)),dano:Math.floor((9+esc*3)*(bossEspecial?bossEspecial.danoMult:1))};
     let hpE=jefe.vidaMax, turno=1, idx=0, log='⚔️ **¡'+jefe.nombre+' apareció!**';
     let veneno=0,sangrado=0,bossAturdido=0,vulnerable=false;
     party.forEach(x=>{x.s=stats(x.j);x.hp=hpActual(x.j);x.cds=(SKILLS[x.j.claseId]||[]).map(()=>0);x.danoTotal=0;x.aturdido=0;x.escudo=1;x.esquivaNext=false;x.sombra=null;x.sombraCds={};}); let menuSombra=false,panelMsg=mensaje;
     party.sort((a,b)=>b.s.velocidad-a.s.velocidad);
     const vivos=()=>party.filter(x=>x.hp>0);
     const armar=(final)=>{
       const e=embed(bossEspecial?bossEspecial.titulo+' — RAID':'🌀 RAID — '+bioma,SEP+'\n**Ronda '+turno+'**\n👹 **'+jefe.nombre+'** · '+Math.max(0,Math.ceil(hpE))+'/'+jefe.vidaMax+' HP\n'+barraR(hpE,jefe.vidaMax)+(veneno>0?'\n☠️ Envenenado ('+veneno+' rondas)':'')+(sangrado>0?'\n🩸 Sangrado interno ('+sangrado+' rondas)':'')+(bossAturdido>0?'\n💫 Aturdido':'')+(vulnerable?'\n🎯 Vulnerable: próximo golpe +30%':'')+'\n\n'+party.map((x,n)=>(!final&&n===idx&&x.hp>0?'🎯 ':'• ')+'**'+x.j.nombre+'** ('+x.j.clase+' Nv.'+x.j.nivel+') '+(x.hp<=0?'💀 Caído':x.aturdido>0?'💫 Aturdido':'') +textoSombra(x.sombra)+'\n'+barraR(x.hp,x.s.vidaMax)+' · '+Math.max(0,Math.ceil(x.hp))+'/'+x.s.vidaMax+' HP · ⚔️ Daño: '+x.danoTotal).join('\n')+'\n\n'+log+(final?'':'\n\n🎯 Turno de <@'+party[idx].u.id+'>'));
       e.setImage(imgPortal);
       if(final) return {embeds:[e],components:[]};
       const yo=party[idx], sk=SKILLS[yo.j.claseId]||[];
       if(menuSombra){
         const fS=new ActionRowBuilder().addComponents(SOMBRAS.map(sh=>new ButtonBuilder().setCustomId('raid_sombra_'+sh.id).setLabel(yo.j.nivel<sh.nivel?sh.emoji+' '+sh.nombre+' Nv.'+sh.nivel:((yo.sombraCds[sh.id]||0)>0?sh.emoji+' '+sh.nombre+' ('+yo.sombraCds[sh.id]+')':sh.emoji+' '+sh.nombre)).setStyle(ButtonStyle.Danger).setDisabled(yo.j.nivel<sh.nivel||(yo.sombraCds[sh.id]||0)>0)));
         const fV=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('raid_sombra_volver').setLabel('↩️ Volver').setStyle(ButtonStyle.Secondary));
         return {embeds:[e],components:[fS,fV]};
       }
       const f1=new ActionRowBuilder().addComponents(
         new ButtonBuilder().setCustomId('raid_atk').setLabel('Atacar').setStyle(ButtonStyle.Primary),
         new ButtonBuilder().setCustomId('raid_pocion').setLabel('Poción ('+yo.j.pociones+')').setStyle(ButtonStyle.Success).setDisabled(yo.j.pociones<=0),
         new ButtonBuilder().setCustomId('raid_huir').setLabel('Huir').setStyle(ButtonStyle.Secondary));
       const f2=new ActionRowBuilder().addComponents(sk.map((x,n)=>new ButtonBuilder().setCustomId('raid_skill'+n).setLabel(yo.j.nivel<x.nivel?x.nombre+' Nv.'+x.nivel:(yo.cds[n]>0?x.nombre+' ('+yo.cds[n]+')':x.nombre)).setStyle(ButtonStyle.Danger).setDisabled(yo.j.nivel<x.nivel||yo.cds[n]>0)));
       return {embeds:[e],components:[f1,f2]};
     };
     panelMsg=await mensaje.channel.send(armar(false));
     const collector=mensaje.channel.createMessageComponentCollector({filter:i=>i.message.id===panelMsg.id,time:600000});
     const reenviar=async inter=>{ await inter.deferUpdate(); try{await panelMsg.edit({components:[]});}catch(e){} panelMsg=await mensaje.channel.send(armar(false)); };
     const terminar=async (inter,ganaron)=>{
       collector.stop('fin');
       for(const x of party){ x.j.hp=x.hp>0?Math.max(1,Math.ceil(x.hp)):Math.floor(x.s.vidaMax*0.5); enCombate.delete(x.u.id); }
       if(ganaron){
         const totalDano=Math.max(1,party.reduce((a,x)=>a+x.danoTotal,0));
         const mvp=[...party].sort((a,b)=>b.danoTotal-a.danoTotal)[0];
         log+='\n\n🏆 **¡'+(bossEspecial?bossEspecial.nombre.toUpperCase():'EL GUARDIÁN')+' CAYÓ!** 👑 MVP: **'+mvp.j.nombre+'** ('+mvp.danoTotal+' de daño)';
         for(const x of party){
           const share=x.danoTotal/totalDano;
           const oro=Math.floor((120+esc*25)*(0.7+0.6*share)*(bossEspecial?bossEspecial.recompensaMult:1)), exp=Math.floor((45+esc*6)*(0.7+0.6*share)*(bossEspecial?bossEspecial.recompensaMult:1));
           x.j.oro+=oro; x.j.portales++; if(bossEspecial)x.j[bossEspecial.nombre.toLowerCase()]=(x.j[bossEspecial.nombre.toLowerCase()]||0)+1; x.j.victorias++; x.j.maestria=(x.j.maestria||0)+25;
           let extra=''; if(bossEspecial&&Math.random()<0.5){x.j.pocionesGrandes=(x.j.pocionesGrandes||0)+1;extra+=' · ⚗️ Poción Grande';} if(bossEspecial||Math.random()<0.4){const mat=materialDePiso(x.j.piso);x.j.materiales[mat.id]=(x.j.materiales[mat.id]||0)+1;extra+=' · '+mat.icono+' '+mat.nombre;}
           if(bossEspecial&&bossEspecial.dropItem&&Math.random()*100<bossEspecial.dropChance){const drop=itemPorId(bossEspecial.dropItem); if(x.j.inventario.includes(drop.id)){x.j.oro+=3000;extra+='\n🎄⛓️ **¡DROP MÍTICO!** '+drop.icono+' **'+drop.nombre+'** (2%) — ya la tenías, se convirtió en 🪙 +3000 Oro';}else{x.j.inventario.push(drop.id);extra+='\n🎄⛓️ **¡DROP MÍTICO!** '+drop.icono+' **'+drop.nombre+'** (2%) — equipala con `m!inventario`';}}
           const subio=ganarExp(x.j,exp);
           log+='\n• **'+x.j.nombre+'**: 🪙 +'+oro+' · 🧪 +'+exp+' EXP'+extra+subio;
         }
       } else log+='\n\n💀 **El grupo cayó.** Vuelven con 50% de vida.';
       for(const x of party) await save(x.u.id);
       return inter.update(armar(true));
     };
     collector.on('collect',async inter=>{
       const yo=party[idx];
       if(inter.user.id!==yo.u.id) return inter.reply({content:'No es tu turno, le toca a '+yo.j.nombre+'.',ephemeral:true});
       if(inter.customId==='raid_sombra_volver'){ menuSombra=false; log='↩️ **'+yo.j.nombre+'** bajó la mano. Elegí otra acción.'; return reenviar(inter); }
       if(inter.customId==='raid_skill0'&&yo.j.claseId==='monarca'){ menuSombra=true; log='👑 **'+yo.j.nombre+'**: *«Levantate.»*\n'+SOMBRAS.map(sh=>'• '+sh.emoji+' **'+sh.nombre+'**'+(yo.j.nivel<sh.nivel?' 🔒 Nv.'+sh.nivel:'')+' — '+sh.desc).join('\n'); return reenviar(inter); }
       log='';
       const golpe=(mult,critExtra)=>{
         let d=(yo.s.danoMin+Math.random()*(yo.s.danoMax-yo.s.danoMin))*mult;
         if(yo.j.claseId==='berserker'&&yo.hp<=yo.s.vidaMax*0.35)d*=1.3;
         if(vulnerable){d*=1.3;vulnerable=false;log+=' 🎯 ¡Golpe vulnerable!';}
         const crit=Math.random()*100<yo.s.critico+(critExtra||0); if(crit)d*=1.5;
         d=Math.max(1,Math.floor(d)); hpE-=d; yo.danoTotal+=d;
         if(crit&&sangrado===0&&hpE>0){sangrado=2;log+='\n🩸 **Sangrado interno**: pierde 3% de su vida por ronda.';}
         return '-'+d+' HP'+(crit?' **¡CRÍTICO!**':'');
       };
       if(inter.customId==='raid_huir'){ yo.hp=0; log='🏃 **'+yo.j.nombre+'** huyó de la raid.'; }
       else if(inter.customId==='raid_pocion'){ if(yo.j.pociones>0){yo.j.pociones--;const cura=Math.floor(yo.s.vidaMax*0.4*(yo.j.claseId==='curandero'?1.5:1));yo.hp=Math.min(yo.s.vidaMax,yo.hp+cura);log='🧪 **'+yo.j.nombre+'** usó poción: **+'+cura+' HP**';} }
       else if(inter.customId==='raid_atk'){ log='⚔️ **'+yo.j.nombre+'** atacó: '+golpe(1,0); if(hpE>0&&Math.random()*100<yo.s.doble)log+='\n⚡ **Doble golpe**: '+golpe(1,0); if(hpE>0&&yo.j.claseId==='invocador'&&Math.random()<0.2)log+='\n👁️ Su **sombra** pegó también: '+golpe(0.5,0); }
       else if(inter.customId.startsWith('raid_sombra_')){
         const sh=SOMBRAS.find(x=>x.id===inter.customId.slice(12)); menuSombra=false; yo.sombra=crearSombra(sh,yo.s.vidaMax); yo.sombraCds[sh.id]=sh.cd; yo.cds[0]=2;
         log='👑 **'+yo.j.nombre+'** levantó a '+sh.emoji+' **'+sh.nombre+'**: '+golpe(sh.mult,sh.critExtra||0);
         if(sh.id==='tank'){log+='\n🐻 Tank se planta adelante: **70%** de recibir los golpes por vos.';}
         if(sh.id==='beru'){veneno=Math.max(veneno,3);const c=Math.floor(yo.s.vidaMax*0.08);yo.hp=Math.min(yo.s.vidaMax,yo.hp+c);log+='\n🐜 Beru envenena al Guardián y te cura **+'+c+' HP**.';}
       }
       else if(inter.customId.startsWith('raid_skill')){
         const n=parseInt(inter.customId.slice(10)),sk=(SKILLS[yo.j.claseId]||[])[n]; yo.cds[n]=sk.cd;
         log='✨ **'+yo.j.nombre+'** usó **'+sk.nombre+'**';
         if(sk.cura){const c=Math.floor(yo.s.vidaMax*sk.cura);yo.hp=Math.min(yo.s.vidaMax,yo.hp+c);log+=': +'+c+' HP';}
         if(sk.mult>0)log+=': '+golpe(sk.mult,sk.critExtra);
         if(sk.veneno){veneno=sk.veneno;log+='\n☠️ Guardián envenenado.';}
         if(sk.aturde){bossAturdido=1;vulnerable=true;log+='\n💫 **¡Guardián aturdido!** Pierde su turno y el próximo golpe hace +30%.';}
         if(sk.escudo)yo.escudo=sk.escudo;
         if(sk.esquivaNext)yo.esquivaNext=true;
       }
       for(let n=0;n<yo.cds.length;n++) if(yo.cds[n]>0)yo.cds[n]--;
       if(yo.j.claseId==='curandero'&&yo.hp>0&&yo.hp<yo.s.vidaMax){const rg=Math.max(1,Math.floor(yo.s.vidaMax*0.03));yo.hp=Math.min(yo.s.vidaMax,yo.hp+rg);log+='\n✨ Regeneración: +'+rg+' HP';}
       if(yo.sombra&&hpE>0&&yo.hp>0){
         if(yo.sombra.recien) yo.sombra.recien=false;
         else{ log+='\n'+yo.sombra.emoji+' **'+yo.sombra.nombre+'** ataca: '+golpe(yo.sombra.mult,yo.sombra.critExtra||0);
           if(yo.sombra.id==='tank')yo.escudo=0.5;
           if(yo.sombra.id==='beru'){veneno=Math.max(veneno,3);const c=Math.floor(yo.s.vidaMax*0.08);yo.hp=Math.min(yo.s.vidaMax,yo.hp+c);log+=' · te cura +'+c+' HP';}
           yo.sombra.turnos--; if(yo.sombra.turnos<=0){log+='\n🌑 **'+yo.sombra.nombre+'** volvió a tu sombra.';yo.sombra=null;} }
       }
       for(const k in yo.sombraCds) if(yo.sombraCds[k]>0)yo.sombraCds[k]--;
       if(hpE<=0) return terminar(inter,true);
       // avanzar turno / ronda
       let siguiente=idx+1;
       while(siguiente<party.length&&(party[siguiente].hp<=0||party[siguiente].aturdido>0)){
         if(party[siguiente].hp>0&&party[siguiente].aturdido>0){party[siguiente].aturdido--;log+='\n💫 **'+party[siguiente].j.nombre+'** está aturdido y pierde su turno.';}
         siguiente++;
       }
       if(siguiente>=party.length){
         // fin de ronda: DoT + turno del jefe
         if(veneno>0){const d=Math.max(2,Math.floor(esc*1.5));hpE-=d;veneno--;log+='\n☠️ Veneno: -'+d+' HP al Guardián.';}
         if(sangrado>0&&hpE>0){const d=Math.floor(jefe.vidaMax*0.03);hpE-=d;sangrado--;log+='\n🩸 Sangrado interno: -'+d+' HP al Guardián.';}
         if(hpE<=0) return terminar(inter,true);
         if(bossAturdido>0){bossAturdido--;log+='\n💫 El Guardián está aturdido y pierde su turno.';}
         else if(vivos().length){
           if(bossEspecial&&turno%6===0){
             log+='\n🌨️ **¡VENTISCA DE KRAMPUS!** Golpea a todo el grupo:';
             for(const victima of vivos()){
               const d=Math.max(1,Math.floor((jefe.dano*0.6*(0.8+Math.random()*0.4)-victima.s.defensa*0.5)*victima.escudo)); victima.escudo=1;
               if(victima.j.claseId==='ilimitado'&&Math.random()<0.25) log+='\n• ♾️ **'+victima.j.nombre+'**: Infinito frenó la ventisca. **0 daño**';
               else { const iS=interceptaSombra(victima,d); if(iS)log+='\n• '+iS; else {victima.hp-=d; log+='\n• **'+victima.j.nombre+'**: **-'+d+' HP**'+(victima.hp<=0?' 💀 Cayó':'');} }
             }
           } else if(turno%3===0){
             const victima=vivos()[Math.floor(Math.random()*vivos().length)];
             victima.aturdido=1;
             log+=bossEspecial?'\n⛓️❄️ **¡CADENA HELADA!** <@'+victima.u.id+'> quedó congelado y pierde su turno.':'\n⚡ **¡PRESENCIA APLASTANTE!** <@'+victima.u.id+'> quedó aturdido por 1 turno.';
           } else {
             const victima=vivos()[Math.floor(Math.random()*vivos().length)];
             if(victima.j.claseId==='ilimitado'&&Math.random()<0.25){log+='\n♾️ **Infinito**: el golpe de '+jefe.nombre+' se frenó antes de tocar a **'+victima.j.nombre+'**. **0 daño**.';}
              else if(victima.esquivaNext){victima.esquivaNext=false;log+='\n💨 **'+victima.j.nombre+'** esquivó el golpe de '+jefe.nombre+'.';}
             else if(Math.random()*100<victima.s.esquiva) log+='\n💨 **'+victima.j.nombre+'** esquivó por velocidad.';
             else{let mult=hpE<=jefe.vidaMax*0.3?1.5:1;const d=Math.max(1,Math.floor((jefe.dano*mult*(0.8+Math.random()*0.4)-victima.s.defensa)*victima.escudo));const iS=interceptaSombra(victima,d);if(iS)log+='\n👹 '+jefe.nombre+' golpeó'+(mult>1?' 🔥 ¡En furia!':'')+'\n'+iS;else{victima.hp-=d;log+='\n👹 '+jefe.nombre+' golpeó a **'+victima.j.nombre+'**: **-'+d+' HP**'+(mult>1?' 🔥 ¡En furia!':'')+(victima.hp<=0?'\n💀 **'+victima.j.nombre+' cayó.**':'');}}
             victima.escudo=1;
           }
         }
         turno++; idx=0;
         while(idx<party.length&&(party[idx].hp<=0||party[idx].aturdido>0)){
           if(party[idx].hp>0&&party[idx].aturdido>0){party[idx].aturdido--;log+='\n💫 **'+party[idx].j.nombre+'** está aturdido y pierde su turno.';}
           idx++;
         }
         if(idx>=party.length){ // todos aturdidos o caidos: nueva ronda sin acciones
           if(!vivos().length) return terminar(inter,false);
           turno++; idx=party.findIndex(x=>x.hp>0);
         }
       } else idx=siguiente;
       if(!vivos().length) return terminar(inter,false);
       for(const x of party){x.j.hp=Math.max(0,Math.ceil(x.hp));await save(x.u.id);}
       return reenviar(inter);
     });
     collector.on('end',async (c,reason)=>{ if(reason==='time'){party.forEach(x=>enCombate.delete(x.u.id));try{await panelMsg.edit({components:[]});}catch(e){}} });
   }
 }
 if(cmd==='m!mision'){
  const r=pisoPedido(args,j); if(r.error) return msg.reply({embeds:[embed('📜 MISIÓN',SEP+'\n'+r.error)]});
  const p=r.p, d=dropsPiso(p.numero);
  const espera=10*60*1000-(Date.now()-j.ultimaMision);
  if(espera>0) return msg.reply({embeds:[embed('📜 MISIÓN',SEP+'\n⏳ Todavía no hay encargos nuevos. Volvé en **'+Math.floor(espera/60000)+'m '+Math.ceil(espera%60000/1000)+'s**.\n↳ Mientras tanto: `m!cazar '+p.numero+'` o `m!portal`')]});
  j.ultimaMision=Date.now();
  const expGan=d.misExp[0]+Math.floor(Math.random()*(d.misExp[1]-d.misExp[0]+1)), oroGan=d.misOro[0]+Math.floor(Math.random()*(d.misOro[1]-d.misOro[0]+1));
  j.oro+=oroGan; const subio=ganarExp(j,expGan); await save(id);
  const e=embed('📜 ENCARGO COMPLETADO — Piso '+p.numero,SEP+'\n'+['Escoltaste una carreta hasta la salida del Piso '+p.numero+'.','Limpiaron un nido de monstruos cerca del campamento del Piso '+p.numero+'.','Repartiste suministros entre los cazadores del Piso '+p.numero+'.','Marcaste una ruta segura cruzando el Piso '+p.numero+'.'][Math.floor(Math.random()*4)]+'\n\n• 🧪 **+'+expGan+' EXP**\n• 🪙 **+'+oroGan+' Oro**'+subio,0x2ECC71);
  e.setImage(p.img);
  return msg.reply({embeds:[e]});
 }
 if(cmd==='m!craftear'||cmd==='m!crafteo'){
  const n=parseInt(args[1]);
  if(!args[1]||isNaN(n)){
   const lista=RECETAS.map((r,i)=>{const it=itemPorId(r.item),m=MATERIALES.find(x=>x.id===r.mat),tengo=j.materiales[r.mat]||0;return '**'+(i+1)+'.** '+textoItem(it)+'\n↳ Costo: '+m.icono+' '+r.cantidad+'x '+m.nombre+' (tenés **'+tengo+'**, jefes pisos '+m.pisos+') · 🪙 '+r.oro+' Oro';}).join('\n\n');
   const mats=MATERIALES.map(m=>m.icono+' '+m.nombre+': **'+(j.materiales[m.id]||0)+'**').join(' · ');
   return msg.reply({embeds:[embed('🔨 CRAFTEO',SEP+'\nEstos items **no se venden en la tienda**: salen de materiales que dropean los jefes.\n\n'+lista+'\n\n🎒 Tus materiales: '+mats+'\n🪙 Tu Oro: **'+j.oro+'**\n↳ Para craftear: `m!craftear 1`')]});
  }
  const r=RECETAS[n-1]; if(!r) return msg.reply({embeds:[embed('🔨 CRAFTEO',SEP+'\nElegí una receta del **1 al 5**. Miralas con `m!craftear`')]});
  const it=itemPorId(r.item), m=MATERIALES.find(x=>x.id===r.mat), tengo=j.materiales[r.mat]||0;
  if(it.req&&j.piso<it.req) return msg.reply({embeds:[embed('🔨 CRAFTEO',SEP+'\n🔒 **'+it.nombre+'** se desbloquea en el **Piso '+it.req+'**. Estás en el '+j.piso+'.')]});
  if(tengo<r.cantidad) return msg.reply({embeds:[embed('🔨 CRAFTEO',SEP+'\nTe faltan materiales: necesitás '+m.icono+' **'+r.cantidad+'x '+m.nombre+'** y tenés **'+tengo+'**.\n↳ Dropean los jefes de los pisos '+m.pisos+': `m!jefe '+Math.min(j.piso,parseInt(m.pisos))+'`')]});
  if(j.oro<r.oro) return msg.reply({embeds:[embed('🔨 CRAFTEO',SEP+'\nTe falta oro: cuesta 🪙 **'+r.oro+'** y tenés **'+j.oro+'**.')]});
  j.materiales[r.mat]-=r.cantidad; j.oro-=r.oro; j.inventario.push(it.id); await save(id);
  return msg.reply({embeds:[embed('🔨 ¡CRAFTEADO!',SEP+'\n'+textoItem(it)+'\n\nGastaste '+m.icono+' '+r.cantidad+'x '+m.nombre+' y 🪙 '+r.oro+' Oro.\n↳ Equipalo con `m!inventario`',0x2ECC71)]});
 }
 if(cmd==='m!inventario'||cmd==='m!inv'){
  let seleccionado=j.inventario.length?j.inventario[0]:null;
  let aviso='';
  const armar=()=>{
    const s=stats(j), hp=hpActual(j);
    const eqA=itemPorId(j.equipado.A), eqB=itemPorId(j.equipado.B);
    const lista=j.inventario.length?j.inventario.map(x=>{const it=itemPorId(x);const marca=(j.equipado.A===x||j.equipado.B===x)?' ⭐':'';return '• '+textoItem(it)+marca;}).join('\n'):'Sin items todavía. Comprá con `m!tienda`.';
    const sel=seleccionado?itemPorId(seleccionado):null;
    const e=embed('🎒 INVENTARIO',SEP+'\n❤️ **Vida:** `'+barra(hp,s.vidaMax)+'`\n🧪 **Pociones:** '+j.pociones+' (curan 40%)\n\n'+lista+'\n\n🛡️ **Equipamiento Activo**\n• Ranura A: '+(eqA?'**'+eqA.nombre+'**':'Vacía')+'\n• Ranura B: '+(eqB?'**'+eqB.nombre+'**':'Vacía')+'\n\n📌 Seleccionado: '+(sel?'**'+sel.nombre+'**':'Ninguno')+(aviso?'\n\n'+aviso:'')+'\nPanel • Expira en 60s');
    const filas=[];
    if(j.inventario.length){
      const menu=new StringSelectMenuBuilder().setCustomId('inv_select').setPlaceholder('Elegí un item')
        .addOptions(j.inventario.slice(0,25).map((x,i)=>{const it=itemPorId(x);return {label:it.nombre.slice(0,100),emoji:emojiMenu(it),description:it.tipo+' · +'+it.poder+' Poder · +'+it.vida+' Vida',value:String(i)};}));
      filas.push(new ActionRowBuilder().addComponents(menu));
    }
    filas.push(new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('tomar_pocion').setLabel('Tomar Poción ('+j.pociones+')').setEmoji('🧪').setStyle(ButtonStyle.Success).setDisabled(j.pociones<=0||hp>=s.vidaMax),
      new ButtonBuilder().setCustomId('eqA').setLabel('Equipar Ranura A').setStyle(ButtonStyle.Primary).setDisabled(!sel),
      new ButtonBuilder().setCustomId('eqB').setLabel('Equipar Ranura B').setStyle(ButtonStyle.Primary).setDisabled(!sel),
      new ButtonBuilder().setCustomId('deseq').setLabel('Desequipar').setStyle(ButtonStyle.Danger).setDisabled(!sel)
    ));
    return {embeds:[e],components:filas};
  };
  const mensaje=await msg.reply(armar());
  const collector=mensaje.createMessageComponentCollector({time:60000});
  collector.on('collect',async inter=>{
    if(inter.user.id!==id) return inter.reply({content:'Este inventario no es tuyo.',ephemeral:true});
    aviso='';
    if(inter.isStringSelectMenu()) seleccionado=j.inventario[parseInt(inter.values[0])];
    if(inter.isButton()){
      if(inter.customId==='tomar_pocion'){
        const r=usarPocion(j,(args[1]||'normal').toLowerCase());
        aviso=r.ok?'🧪 Te curaste **+'+r.cura+' HP**. Pociones restantes: **'+j.pociones+'**':'⚠️ '+r.msg;
        await save(id);
      }
      if(inter.customId==='eqA'&&seleccionado){ if(j.equipado.B===seleccionado)j.equipado.B=null; j.equipado.A=seleccionado; j.hp=null; await save(id); }
      if(inter.customId==='eqB'&&seleccionado){ if(j.equipado.A===seleccionado)j.equipado.A=null; j.equipado.B=seleccionado; j.hp=null; await save(id); }
      if(inter.customId==='deseq'&&seleccionado){ if(j.equipado.A===seleccionado)j.equipado.A=null; if(j.equipado.B===seleccionado)j.equipado.B=null; j.hp=null; await save(id); }
    }
    await inter.update(armar());
  });
  collector.on('end',async ()=>{ try{await mensaje.edit({components:[]});}catch(e){} });
  return;
 }
 if(cmd==='m!ranking'){
   const top=Object.values(db).sort((a,b)=>((b.pvpG||0)-(a.pvpG||0))||(b.nivel-a.nivel)).slice(0,10);
   const lista=top.map((x,i)=>'**'+(i+1)+'.** '+x.nombre+' — '+x.clase+' Nv.'+x.nivel+' · Piso '+x.piso+' · ⚔️ '+(x.pvpG||0)+'G/'+(x.pvpP||0)+'P').join('\n')||'Sin cazadores todavía.';
   return msg.reply({embeds:[embed('🏆 RANKING DE CAZADORES',SEP+'\n'+lista)]});
 }
 if(cmd==='m!pelear'||cmd==='m!pvp'){
   const rival=msg.mentions.users.first();
   if(!rival||rival.id===id) return msg.reply({embeds:[embed('⚔️ PvP',SEP+'\nUsá `m!pvp @usuario` contra otro cazador.')]});
   if(!db[rival.id]) return msg.reply({embeds:[embed('⚠️ SIN CAZADOR',SEP+'\nQue use `m!start`')]});
   if(enCombate.has(id)||enCombate.has(rival.id)) return msg.reply({embeds:[embed('⚠️ EN COMBATE',SEP+'\nAlguno de los dos ya está peleando.')]});
   const el=db[rival.id]; asegurar(el);
   enCombate.add(id); enCombate.add(rival.id);
   const inv=await msg.reply({content:'<@'+rival.id+'>',embeds:[embed('⚔️ DESAFÍO PvP',SEP+'\n**'+j.nombre+'** ('+j.clase+' Nv.'+j.nivel+' · Piso '+j.piso+') desafía a **'+el.nombre+'** ('+el.clase+' Nv.'+el.nivel+' · Piso '+el.piso+')\n\n🏆 El ganador se lleva **150 Oro y 40 EXP**\n⏳ <@'+rival.id+'>, tenés **60 segundos** para responder.')],components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('pvp_aceptar').setLabel('✅ Aceptar duelo').setStyle(ButtonStyle.Success),new ButtonBuilder().setCustomId('pvp_rechazar').setLabel('❌ Rechazar').setStyle(ButtonStyle.Danger))]});
   let respuesta=null;
   try{ respuesta=await inv.awaitMessageComponent({filter:x=>x.user.id===rival.id,time:60000}); }catch(e){}
   if(!respuesta||respuesta.customId==='pvp_rechazar'){
     enCombate.delete(id); enCombate.delete(rival.id);
     const txt=!respuesta?'⏳ **'+el.nombre+'** no respondió. Desafío cancelado.':'❌ **'+el.nombre+'** rechazó el duelo.';
     if(respuesta) await respuesta.update({content:'',embeds:[embed('⚔️ PvP',SEP+'\n'+txt)],components:[]});
     else { try{ await inv.edit({content:'',embeds:[embed('⚔️ PvP',SEP+'\n'+txt)],components:[]}); }catch(e){} }
     return;
   }
   await respuesta.update({content:'',embeds:[embed('⚔️ PvP',SEP+'\n✅ **'+el.nombre+'** aceptó. ¡Que empiece el duelo!')],components:[]});
   const A={u:msg.author,j:j,s:stats(j),hp:stats(j).vidaMax,cds:(SKILLS[j.claseId]||[]).map(()=>0),sombra:null,sombraCds:{},escudo:1};
   const B={u:rival,j:el,s:stats(el),hp:stats(el).vidaMax,cds:(SKILLS[el.claseId]||[]).map(()=>0),sombra:null,sombraCds:{},escudo:1}; let menuSombra=false,panelMsg=null;
   let turnoDe=A.s.velocidad>=B.s.velocidad?A:B, log='⚡ Empieza **'+turnoDe.j.nombre+'** por velocidad.';
   const armar=(final)=>{
     const e=embed('⚔️ PvP — '+A.j.nombre+' vs '+B.j.nombre,SEP+'\n👤 **'+A.j.nombre+'** ('+A.j.clase+' Nv.'+A.j.nivel+')' +textoSombra(A.sombra)+'\n`'+barra(A.hp,A.s.vidaMax)+'`\n\n👤 **'+B.j.nombre+'** ('+B.j.clase+' Nv.'+B.j.nivel+')' +textoSombra(B.sombra)+'\n`'+barra(B.hp,B.s.vidaMax)+'`\n\n'+log+(final?'':'\n\n🎯 Turno de <@'+turnoDe.u.id+'>'));
     if(final) return {embeds:[e],components:[]};
     const sk=SKILLS[turnoDe.j.claseId]||[];
     if(menuSombra){
       const fS=new ActionRowBuilder().addComponents(SOMBRAS.map(sh=>new ButtonBuilder().setCustomId('pvp_sombra_'+sh.id).setLabel(turnoDe.j.nivel<sh.nivel?sh.emoji+' '+sh.nombre+' Nv.'+sh.nivel:((turnoDe.sombraCds[sh.id]||0)>0?sh.emoji+' '+sh.nombre+' ('+turnoDe.sombraCds[sh.id]+')':sh.emoji+' '+sh.nombre)).setStyle(ButtonStyle.Danger).setDisabled(turnoDe.j.nivel<sh.nivel||(turnoDe.sombraCds[sh.id]||0)>0)));
       const fV=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('pvp_sombra_volver').setLabel('↩️ Volver').setStyle(ButtonStyle.Secondary));
       return {embeds:[e],components:[fS,fV]};
     }
     const f1=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('pvp_atk').setLabel('Atacar').setStyle(ButtonStyle.Primary),new ButtonBuilder().setCustomId('pvp_huir').setLabel('Rendirse').setStyle(ButtonStyle.Secondary));
     const f2=new ActionRowBuilder().addComponents(sk.map((x,i)=>new ButtonBuilder().setCustomId('pvp_skill'+i).setLabel(turnoDe.j.nivel<x.nivel?x.nombre+' Nv.'+x.nivel:(turnoDe.cds[i]>0?x.nombre+' ('+turnoDe.cds[i]+')':x.nombre)).setStyle(ButtonStyle.Danger).setDisabled(turnoDe.j.nivel<x.nivel||turnoDe.cds[i]>0)));
     return {embeds:[e],components:[f1,f2]};
   };
   panelMsg=await msg.reply(armar(false));
   const collector=msg.channel.createMessageComponentCollector({filter:i=>i.message.id===panelMsg.id,time:300000});
   const reenviar=async inter=>{ await inter.deferUpdate(); try{await panelMsg.edit({components:[]});}catch(e){} panelMsg=await msg.channel.send(armar(false)); };
   collector.on('collect',async inter=>{
     if(inter.user.id!==turnoDe.u.id) return inter.reply({content:'No es tu turno.',ephemeral:true});
     const yo=turnoDe, otro=yo===A?B:A;
     if(inter.customId==='pvp_sombra_volver'){ menuSombra=false; log='↩️ **'+yo.j.nombre+'** bajó la mano. Elegí otra acción.'; return reenviar(inter); }
     if(inter.customId==='pvp_skill0'&&yo.j.claseId==='monarca'){ menuSombra=true; log='👑 **'+yo.j.nombre+'**: *«Levantate.»*\n'+SOMBRAS.map(sh=>'• '+sh.emoji+' **'+sh.nombre+'**'+(yo.j.nivel<sh.nivel?' 🔒 Nv.'+sh.nivel:'')+' — '+sh.desc).join('\n'); return reenviar(inter); }
     log='';
     const golpe=(mult,critExtra)=>{ if(otro.j.claseId==='ilimitado'&&Math.random()<0.25) return 'frenado por el **Infinito** ♾️ **0 daño**'; if(otro.esquivaNext){otro.esquivaNext=false;return 'esquivado 💨';} if(Math.random()*100<otro.s.esquiva) return 'esquivado 💨'; let d=(yo.s.danoMin+Math.random()*(yo.s.danoMax-yo.s.danoMin))*mult; const crit=Math.random()*100<yo.s.critico+(critExtra||0); if(crit)d*=1.5; d=Math.max(1,Math.floor((Math.floor(d)-otro.s.defensa)*otro.escudo)); otro.escudo=1; const iS=interceptaSombra(otro,d); if(iS)return '\n'+iS; otro.hp-=d; return '-'+d+' HP'+(crit?' **¡CRÍTICO!**':''); };
     if(inter.customId==='pvp_huir'){ otro.hp=otro.hp; yo.hp=0; log='🏳️ **'+yo.j.nombre+'** se rindió.'; }
     else if(inter.customId==='pvp_atk') log='⚔️ **'+yo.j.nombre+'** atacó: '+golpe(1,0);
     else if(inter.customId.startsWith('pvp_sombra_')){
       const sh=SOMBRAS.find(x=>x.id===inter.customId.slice(11)); menuSombra=false; yo.sombra=crearSombra(sh,yo.s.vidaMax); yo.sombraCds[sh.id]=sh.cd; yo.cds[0]=2;
       log='👑 **'+yo.j.nombre+'** levantó a '+sh.emoji+' **'+sh.nombre+'**: '+golpe(sh.mult,sh.critExtra||0);
       if(sh.id==='tank'){log+='\n🐻 Tank te cubre: **70%** de recibir los golpes por vos.';}
       if(sh.id==='beru'){const c=Math.floor(yo.s.vidaMax*0.08);yo.hp=Math.min(yo.s.vidaMax,yo.hp+c);log+='\n🐜 Beru te cura **+'+c+' HP**.';}
     }
     else { const i=parseInt(inter.customId.slice(9)),sk=(SKILLS[yo.j.claseId]||[])[i]; yo.cds[i]=sk.cd; log='✨ **'+yo.j.nombre+'** usó **'+sk.nombre+'**'; if(sk.cura){const c=Math.floor(yo.s.vidaMax*sk.cura);yo.hp=Math.min(yo.s.vidaMax,yo.hp+c);log+=': +'+c+' HP';} if(sk.mult>0)log+=': '+golpe(sk.mult,sk.critExtra); if(sk.escudo)yo.escudo=sk.escudo; if(sk.esquivaNext)yo.esquivaNext=true; if(sk.aturde)log+='\n💫 **'+otro.j.nombre+'** quedó aturdido.'; }
     for(let i=0;i<yo.cds.length;i++) if(yo.cds[i]>0)yo.cds[i]--;
     if(yo.sombra&&otro.hp>0&&yo.hp>0){
       if(yo.sombra.recien) yo.sombra.recien=false;
       else{ log+='\n'+yo.sombra.emoji+' **'+yo.sombra.nombre+'** ataca: '+golpe(yo.sombra.mult,yo.sombra.critExtra||0);
         if(yo.sombra.id==='tank')yo.escudo=0.5;
         if(yo.sombra.id==='beru'){const c=Math.floor(yo.s.vidaMax*0.08);yo.hp=Math.min(yo.s.vidaMax,yo.hp+c);log+=' · te cura +'+c+' HP';}
         yo.sombra.turnos--; if(yo.sombra.turnos<=0){log+='\n🌑 **'+yo.sombra.nombre+'** volvió a tu sombra.';yo.sombra=null;} }
     }
     for(const k in yo.sombraCds) if(yo.sombraCds[k]>0)yo.sombraCds[k]--;
     if(otro.hp<=0||yo.hp<=0){
       const g=otro.hp<=0?yo:otro, p=g===yo?otro:yo;
       g.j.pvpG=(g.j.pvpG||0)+1; p.j.pvpP=(p.j.pvpP||0)+1; g.j.victorias++; p.j.derrotas++; g.j.oro+=150; const subio=ganarExp(g.j,40);
       log+='\n\n🏆 **¡'+g.j.nombre+' GANÓ EL PvP!**\n• 🪙 +150 Oro · 🧪 +40 EXP'+subio+'\n↳ Récord: '+g.j.pvpG+'G/'+g.j.pvpP+'P · Mirá `m!ranking`';
       await save(A.u.id); await save(B.u.id); enCombate.delete(id); enCombate.delete(rival.id); collector.stop();
       return inter.update(armar(true));
     }
     turnoDe=otro; return reenviar(inter);
   });
   collector.on('end',async (c,reason)=>{ enCombate.delete(id); enCombate.delete(rival.id); if(reason==='time'){try{await mensaje.edit({components:[]});}catch(e){}} });
   return;
 }
 if(cmd==='m!item'){
  const item=buscarItem(args.slice(1).join(' '));
  if(!item) return msg.reply({embeds:[embed('⚠️ ITEM NO EXISTE',SEP+'\nUsá `m!tienda`')]});
  const e=embed(item.icono+' '+item.nombre,SEP+'\n'+textoItem(item)+'\n↳ Tipo: '+item.tipo+(item.dropExclusivo?'\n↳ 🎄 Drop exclusivo de **'+item.dropExclusivo+'** · 2% · `m!portal krampus`':'\n↳ Precio: **'+item.precio+' Oro**'));
  return msg.reply({embeds:[e]});
 }
 if(cmd==='m!tienda'){
  const catalogo=[...ITEMS.filter(i=>!i.crafteo&&!i.dropExclusivo),POCIONES.chica,POCIONES.normal,POCIONES.grande,POCIONES.elixir];
  let sel=catalogo[0]; let aviso='';
  const armar=()=>{
    const detalle=sel.campo?sel.icono+' **'+sel.nombre+'** | '+sel.rareza+'\n↳ Cura **'+Math.round(sel.cura*100)+'% de tu vida**. Con `m!pocion'+(sel.id==='pocion'?'':' '+sel.id.replace('pocion-',''))+'` o botón en combate.':textoItem(sel);
    const lista=catalogo.map(it=>(it.id===sel.id?'▶ ':'')+it.icono+' **'+it.nombre+'** · '+it.rareza+' — '+it.precio+' Oro').join('\n');
    const e=embed('🏮 TIENDA',SEP+'\n'+lista+'\n\n'+SEP+'\n'+detalle+'\n↳ Precio: **'+sel.precio+' Oro**\n\n🪙 Tu Oro: **'+j.oro+'** · 🧪 Pociones: **'+j.pociones+'**\n↳ Elegí en el menú y tocá **Comprar**. O directo: `m!comprar colmillo`'+(aviso?'\n\n'+aviso:''));
    const menus=[]; for(let k=0;k<catalogo.length;k+=25){ menus.push(new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('tienda_select'+k).setPlaceholder(catalogo.slice(k,k+25).some(it=>it.id===sel.id)?'✅ Elegido: '+sel.nombre:(k?'Elegí un producto (más)':'Elegí un producto')).addOptions(catalogo.slice(k,k+25).map(it=>({label:it.nombre,emoji:emojiMenu(it),description:it.precio+' Oro · '+it.rareza.replace(/^\S+\s/,''),value:it.id,default:it.id===sel.id}))))); }
    const botones=new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('comprar_sel').setLabel(sel.req&&j.piso<sel.req?'🔒 Piso '+sel.req+'+':'Comprar por '+sel.precio+' Oro').setEmoji('🛒').setStyle(ButtonStyle.Success).setDisabled(j.oro<sel.precio||(sel.req&&j.piso<sel.req)));
    return {embeds:[e],components:[...menus,botones]};
  };
  const mensaje=await msg.reply(armar());
  const collector=mensaje.createMessageComponentCollector({time:90000});
  collector.on('collect',async inter=>{
    if(inter.user.id!==id) return inter.reply({content:'Esta tienda no es tuya, usá m!tienda.',ephemeral:true});
    aviso='';
    if(inter.isStringSelectMenu()) sel=catalogo.find(x=>x.id===inter.values[0])||catalogo[0];
    if(inter.isButton()&&inter.customId==='comprar_sel'){
      if(sel.req&&j.piso<sel.req) aviso='🔒 Necesitás llegar al **Piso '+sel.req+'** para comprar esto. Estás en el '+j.piso+'.';
        else if(j.oro<sel.precio) aviso='⚠️ Oro insuficiente.';
      else{
        j.oro-=sel.precio;
        if(sel.campo){ j[sel.campo]++; aviso='🛒 Compraste **'+sel.nombre+'**. Ahora tenés **'+j[sel.campo]+'**.'; }
        else{ j.inventario.push(sel.id); aviso='🛒 Compraste **'+sel.nombre+'**. Equipalo con `m!inventario`.'; }
        await save(id);
      }
    }
    await inter.update(armar());
  });
  collector.on('end',async ()=>{ try{await mensaje.edit({components:[]});}catch(e){} });
  return;
 }
 if(cmd==='m!comprar'){
  const buscado=(args[1]||'').toLowerCase();
  const poc=Object.values(POCIONES).find(p=>p.id===buscado||buscado===p.id.replace('pocion-',''));
  if(poc){
    if(j.oro<poc.precio) return msg.reply({embeds:[embed('⚠️ ORO INSUFICIENTE',SEP+'\n'+poc.nombre+' cuesta **'+poc.precio+'** y tenés **'+j.oro+'**.')]});
    j.oro-=poc.precio; j[poc.campo]++; await save(id);
    return msg.reply({embeds:[embed('🛒 COMPRA REALIZADA',SEP+'\n'+poc.icono+' **'+poc.nombre+'** (cura '+Math.round(poc.cura*100)+'%)\n↳ Tenés: **'+j[poc.campo]+'** · Oro restante: **'+j.oro+'**',0x2ECC71)]});
  }
  const item=buscarItem(args.slice(1).join(' '));
  if(!item) return msg.reply({embeds:[embed('⚠️ ITEM NO EXISTE',SEP+'\nProbá con el nombre o el código, ej: `m!comprar colmillo` o `m!comprar arma-01`.')]}) ;
  if(item.dropExclusivo) return msg.reply({embeds:[embed('🎄 DROP EXCLUSIVO',SEP+'\n**'+item.nombre+'** no se compra. Solo lo larga **'+item.dropExclusivo+'** con 2% en `m!portal krampus`.')]});
   if(item.crafteo) return msg.reply({embeds:[embed('🔨 ITEM DE CRAFTEO',SEP+'\n**'+item.nombre+'** no se compra, se craftea con `m!craftear`.')]});
  if(item.req&&j.piso<item.req) return msg.reply({embeds:[embed('🔒 BLOQUEADO',SEP+'\nNecesitás llegar al **Piso '+item.req+'**. Estás en el '+j.piso+'.')]});
   if(j.oro<item.precio) return msg.reply({embeds:[embed('⚠️ ORO INSUFICIENTE',SEP+'\nNecesitás **'+item.precio+'** y tenés **'+j.oro+'**.')]});
  j.oro-=item.precio; j.inventario.push(item.id); await save(id);
  return msg.reply({embeds:[embed('🛒 COMPRA REALIZADA',SEP+'\n'+textoItem(item)+'\n↳ Oro restante: **'+j.oro+'**',0x2ECC71)]});
 }
});
conectarMongo().then(()=>client.login(process.env.TOKEN)).catch(e=>{console.error('Error Mongo:',e.message);client.login(process.env.TOKEN);});
