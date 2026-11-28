// ===== CONFIGURAZIONE: modifica qui nomi, prezzi e carte =====
// Gli importi sono in lepton (1 lepton = 1 euro del Monopoly originale).
// Monete: Quadrante 5, Asse 10, Denaro 20, Dramma 50, Tetradramma 100, Talento 500
const P=(n,g,p,r,h)=>({n,k:'prop',g,p,r,h});
const S=(n)=>({n,k:'station',p:200});
const U=(n)=>({n,k:'util',p:150});
const T=(n,amt)=>({n,k:'tax',amt});
const go=(t,to,bonus)=>({t,a:'go',to,bonus});
const get=(t,n)=>({t,a:'get',n}), pay=(t,n)=>({t,a:'pay',n});
const jail=t=>({t,a:'jail'}), free=t=>({t,a:'free'});
const DEN=20, DRA=50, TET=100, TAL=500, ASSE=10;

module.exports={
 startMoney:1500, salary:200, jailFine:50,
 colors:{brown:'#8b5a2b',lb:'#7ec8e3',viola:'#9b59b6',orange:'#f39c12',red:'#e74c3c',yellow:'#f1c40f',green:'#27ae60',blue:'#2c3e9e'},
 board:[
  {n:'Eden (Via!)',k:'go'},
  P('La via diritta','brown',60,[2,10,30,90,160,250],50),
  {n:'Probabilità',k:'chest'},
  P('La strada stretta','brown',60,[4,20,60,180,320,450],50),
  T('Tributo a Cesare',200),
  S('Gerusalemme'),
  P('Mar Mediterraneo','lb',100,[6,30,90,270,400,550],50),
  {n:'Imprevisti',k:'chance'},
  P('Mar di Galilea','lb',100,[6,30,90,270,400,550],50),
  P('Mar Rosso','lb',120,[8,40,100,300,450,600],50),
  {n:'Prigione',k:'jail'},
  P('Fiume Nilo','viola',140,[10,50,150,450,625,750],100),
  U('Pozzo di Giacobbe'),
  P('Fiume Eufrate','viola',140,[10,50,150,450,625,750],100),
  P('Fiume Giordano','viola',160,[12,60,180,500,700,900],100),
  S('Betlemme'),
  P('Ebron','orange',180,[14,70,200,550,750,950],100),
  {n:'Probabilità',k:'chest'},
  P('Sichem','orange',180,[14,70,200,550,750,950],100),
  P('Cades','orange',200,[16,80,220,600,800,1000],100),
  {n:'Il sabato',k:'park'},
  P('Monte Ararat','red',220,[18,90,250,700,875,1050],150),
  {n:'Imprevisti',k:'chance'},
  P('Monte Sinai','red',220,[18,90,250,700,875,1050],150),
  P('Monte Carmelo','red',240,[20,100,300,750,925,1100],150),
  S('Nazareth'),
  P('Betania','yellow',260,[22,110,330,800,975,1150],150),
  P('Monte degli Ulivi','yellow',260,[22,110,330,800,975,1150],150),
  U('Granaio di Giuseppe'),
  P('Golgota','yellow',280,[24,120,360,850,1025,1200],150),
  {n:'Vai in prigione',k:'gojail'},
  P('Samaria','green',300,[26,130,390,900,1100,1275],200),
  P('Galilea','green',300,[26,130,390,900,1100,1275],200),
  {n:'Probabilità',k:'chest'},
  P('Giudea','green',320,[28,150,450,1000,1200,1400],200),
  S('Gerico'),
  {n:'Imprevisti',k:'chance'},
  P('Tempio di Salomone','blue',350,[35,175,500,1100,1300,1500],200),
  T('Tassa del tempio',100),
  P('Tabernacolo','blue',400,[50,200,600,1400,1700,2000],200)
 ],
 cards:{
  chance:[ // Imprevisti. "bonus" = quanto si ritira se si passa dall'Eden
   go("Andate fino all'Eden",0),
   go("Andate fino al monte Ararat: se passate dal 'Via!' ritirate 1 Talento.",21,TAL),
   go("Andate fino a fiume Nilo: se passate in 'Eden!' ritirate 1 Talento.",11,TAL),
   go("Andate a Betlemme: se passate in 'Eden!' ritirate 1 Talento.",15,TAL),
   go("Andate fino al Tabernacolo.",39),
   {t:"Geova dice che il tuo esercito è troppo numeroso per affrontare i Madianiti. Manda indietro i soldati timorosi: arretra di 3 caselle.",a:'back',n:3},
   jail("Andate in prigione direttamente e senza passare in Eden."),
   free("Uscite gratis di prigione, se ci siete: potete conservare questo cartoncino sino al momento di servirvene (lasciate dentro Paolo) oppure venderlo."),
   {t:"Hai costruito sulla sabbia e la tempesta ha danneggiato i tuoi edifici! Paga 1 Denaro per ogni casa e 1 Tetradramma per ogni albergo per metterli in sicurezza sulla roccia.",a:'repair',h:DEN,H:TET},
   pay("Neemia chiede delle contribuzioni per la ricostruzione delle mura, pagate 1 Tetradramma.",TET),
   get("Hai pescato un pesce con una moneta d'argento in bocca, proprio come Pietro a Cafarnao! Riscuoti 1 Tetradramma.",TET),
   get("Hai investito bene i talenti che il padrone ti ha affidato e ora danno il loro frutto! Riscuoti 1 Talento.",TAL),
   get("Zaccheo vi paga gli interessi del vostro raccolto venduto: ritirate 1 Tetradramma.",TET),
   get("Gesù ha provveduto il vino e non dovete portarlo, ritirate 1 Tetradramma.",TET),
   pay("L'apostolo Paolo sta raccogliendo aiuti per i fratelli di Gerusalemme: 'Geova ama chi dona con gioia!' Versa 1 Dramma nella cassa.",DRA),
   pay("È arrivato il momento della Pasqua, versa 1 Dramma per il viaggio verso Gerusalemme.",DRA)
  ],
  chest:[ // Probabilità
   go("Andate fino all'Eden!",0),
   go("Ritornate alla strada diritta.",1),
   jail("Andate in prigione direttamente e senza passare in 'Eden!'."),
   free("Uscite gratis di prigione, se ci siete: potete conservare questo cartoncino sino al momento di servirvene (tranquilli, Giuseppe esce tra un po') oppure venderlo."),
   get("Giuda ha fatto il furbo e ruba 2 Tetradrammi dalla tua cassa. Riscuotili!!",2*TET),
   get("Lodi Geova perché sei fatto in maniera meravigliosa (Salmo 139:14): riscuoti 1 Denaro per la tua bellezza.",DEN),
   get("Hai lasciato tutto per seguire Gesù: ricevi il centuplo già in questo tempo, riscuoti 2 Tetradrammi.",2*TET),
   get("Hai scambiato un piatto di lenticchie per i diritti di primogenitura di tuo fratello Esaù: incassa subito l'intera eredità di famiglia! Riscuoti 1 Dramma e 1 Tetradramma.",DRA+TET),
   get("Il seme che hai gettato è caduto sul terreno buono e ha dato frutto al trenta, al sessanta e al cento per uno: ritira i proventi del raccolto! Riscuoti 1 Dramma.",DRA),
   get("Come un mercante in cerca di perle preziose, vendi tutto il tuo stock di merci per concludere l'affare della vita: incassa subito il ricavato! Riscuoti 1 Tetradramma.",TET),
   pay("È stato indetto un censimento in tutta la terra: paga il tributo all'Impero, versa 2 Tetradrammi.",2*TET),
   pay("Il medico Luca vi dice: «Non sono quelli che stanno bene ad avere bisogno del medico, ma i malati» (Luca 5:31). Pagate 1 Dramma e 1 Denaro per la visita.",DRA+DEN),
   pay("(Luca 12:58) Quando vai da un funzionario insieme al tuo avversario in giudizio, datti da fare per risolvere la questione mentre sei in cammino. Paga 1 Tetradramma e 1 Dramma per non finire in tribunale.",TET+DRA),
   {t:"C'è più felicità nel dare che nel ricevere (Atti 20:35): pagate ogni giocatore 1 Asse.",a:'each',n:ASSE},
   get("Gesù ha diviso i pani e i pesci, oggi mangi gratis e risparmi 1 Denaro, riscuotilo!",DEN),
   get("Sul Golgota hai ricevuto la speranza terrena da Gesù, intanto puoi riscuotere 2 Denari, non fanno mai male.",2*DEN)
  ]
 }
};

// ===== ILLUSTRAZIONI E FOTO DELLE CASELLE =====
// Ogni casella ha un'icona (emoji). Per usare una FOTO al suo posto, aggiungila qui sotto in IMG:
// - metti i file in una cartella "img" del repository e scrivi 'img/sinai.jpg'
// - oppure incolla un link diretto a un'immagine (https://...)
const E={'Eden (Via!)':'🌳','La via diritta':'🛤️','La strada stretta':'🚪','Tributo a Cesare':'🪙','Gerusalemme':'🏛️','Mar Mediterraneo':'🌊','Mar di Galilea':'🐟','Mar Rosso':'🌅','Prigione':'⛓️','Fiume Nilo':'🐊','Pozzo di Giacobbe':'🪣','Fiume Eufrate':'🏞️','Fiume Giordano':'🕊️','Betlemme':'⭐','Ebron':'🏺','Sichem':'🌾','Cades':'🏜️','Il sabato':'🕊️','Monte Ararat':'🚢','Monte Sinai':'📜','Monte Carmelo':'🔥','Nazareth':'🔨','Betania':'🏡','Monte degli Ulivi':'🫒','Granaio di Giuseppe':'🌽','Golgota':'✝️','Vai in prigione':'👮','Samaria':'🧺','Galilea':'⛵','Giudea':'🐑','Gerico':'🎺','Tempio di Salomone':'👑','Tassa del tempio':'💰','Tabernacolo':'⛺'};
const IMG={
 // 'Monte Sinai':'img/sinai.jpg',
 // 'Mar Rosso':'https://esempio.com/marrosso.jpg',
};
module.exports.board.forEach(s=>{s.e=E[s.n]||s.e;if(IMG[s.n])s.img=IMG[s.n]});
