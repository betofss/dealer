// Preços são valores de jogo, não cotação FIPE. Potências são aproximadas.
// tag: pop = popular | pass = exige CarPass | frag = comprado com fragmentos
const car = (id, brand, model, year, cv, body, price, file, tag = '') =>
  ({ id, brand, model, year, cv, body, price, file, tag });

const CARS = window.CARS = [
  car('golf','Volkswagen','Golf 1.4',2003,75,'Hatch',30000,'2003_Volkswagen_Golf_Match_-_1390cc_1.4_(75PS)_Petrol_-_Reflex_Silver_-_02-2025,_Front.jpg','pop'),
  car('uno','Fiat','Uno 1.4 Attractive',2011,88,'Hatch',32000,'2011_Fiat_Uno_1.4_Attractive.jpg','pop'),
  car('fusca','Volkswagen','Fusca',1966,46,'Sedã',35000,'VW_Käfer_Baujahr_1966.jpg','pop'), // Ícone global de vendas: VW Beetle/Fusca
  car('palio','Fiat','Palio 1.4 Attractive',2014,88,'Hatch',38000,'Fiat_Palio_1.4_Attractive_2014_(12280182114).jpg','pop'),
  car('c30','Volvo','C30 1.6',2010,100,'Hatch',45000,'Volvo_C30_1.6_front_20100918.jpg'),
  car('118i','BMW','118i',2008,136,'Hatch',50000,'BMW_E87_front_20080417.jpg'),
  car('mini','Mini','Cooper S Supercharged',2005,170,'Hatch',52000,'Mini Cooper S front.jpg'),
  car('b180','Mercedes-Benz','B180',2010,116,'Minivan',53000,'Mercedes B 180 NGT BlueEFFICIENCY (T245) Facelift front 20100605.jpg'),
  car('gol','Volkswagen','Gol 1.0',2022,84,'Hatch',55000,'Volkswagen_Gol_Highline_2023_(53708009248)_(cropped).jpg','pop'),
  car('320i','BMW','320i',2008,156,'Sedã',58000,'2005-2008_BMW_320i_(E90)_sedan_(2011-07-17)_01.jpg'),
  car('civic','Honda','Civic 1.8',2013,140,'Sedã',64000,'2013_Honda_Civic_(FB2_MY13)_VTi-L_sedan_(2018-10-01)_01.jpg'),
  car('v40','Volvo','V40 T4',2013,180,'Hatch',78000,'2nd generation Volvo V40 T4 front.jpg'),
  car('corolla','Toyota','Corolla 1.8',2016,144,'Sedã',82000,'2016_Toyota_Corolla_(ZRE172R)_Ascent_sedan_(2017-01-15)_01.jpg'),
  car('onix','Chevrolet','Onix RS Turbo',2022,116,'Hatch',85000,'2022_Chevrolet_Onix_RS_1.0_Turbo.jpg'),
  car('cla','Mercedes-Benz','CLA 200',2015,156,'Sedã',108000,'Mercedes-Benz CLA-Klasse Coupé (C117) CLA 200 (2015) (53327037365).jpg'),
  car('hrv','Honda','HR-V e:HEV',2023,131,'SUV',145000,'2023_Honda_HR-V_Advance_i-MMD_CVT_1.5.jpg'),
  car('a3','Audi','A3 Sedan',2021,150,'Sedã',175000,'Audi_A3_8Y_Sedan_IMG_5936.jpg'),
  car('x3','BMW','X3 20 xDrive',2025,208,'SUV',420000,'BMW_G45_20_IMG_3794.jpg'),
  car('gclass','Mercedes-Benz','G 350 BlueTEC',2013,211,'SUV',480000,'Mercedes-Benz_W463_G_350_BlueTEC_01_(cropped).jpg'),
  car('a6','Audi','A6 V6 TFSI',2025,367,'Sedã',520000,'Audi_A6_C9_IAA_2025_DSC_1920.jpg'),
  car('cayenne','Porsche','Cayenne',2024,353,'SUV',760000,'Porsche_Cayenne_(III,_Facelift)_–_f_01012025.jpg'),
  car('918','Porsche','918 Spyder',2015,887,'Conversível',12000000,'2015_Porsche_918_Spyder_Platinum_Silver_Metallic_SCD_24.jpg','pass'),
  car('p1','McLaren','P1',2014,916,'Cupê',14000000,'McLaren_P1.jpg','pass'),
  car('enzo','Ferrari','Enzo',2003,660,'Cupê',22000000,'Orange_Enzo_Ferrari_(7191948164).jpg','pass'),
  car('laferrari','Ferrari','LaFerrari',2014,963,'Cupê',28000000,'LaFerrari_in_Beverly_Hills_(14563979888).jpg','pass'),
  car('sp3','Ferrari','Daytona SP3',2022,840,'Conversível',20000000,'Ferrari_Daytona_SP3_front_side_at_CF_2022.jpg','frag'),
  car('mistral','Bugatti','W16 Mistral',2024,1600,'Conversível',35000000,'Bugatti_Mistral_2.jpg','frag')
];

// Recompensas de eventos: dez Ferrari de coleção, exclusivos de leilão.
CARS.push(
  car('ferrari-enzo-fxx','Ferrari','Enzo FXX',2005,800,'Cupê',68000000,'Ferrari_Enzo_FXX.jpg','auction'),
  car('ferrari-599xx','Ferrari','599XX',2010,730,'Cupê',38000000,'Ferrari_599XX.jpg','auction'),
  car('ferrari-fxxk','Ferrari','FXX-K',2015,1050,'Cupê',90000000,'Ferrari_FXX-K.jpg','auction'),
  car('ferrari-monza-sp2','Ferrari','Monza SP2',2019,810,'Barchetta',55000000,'Ferrari_Monza_SP2.jpg','auction'),
  car('ferrari-sf90xx','Ferrari','SF90 XX Stradale',2023,1030,'Cupê',62000000,'Ferrari_SF90_XX_Stradale.jpg','auction'),
  car('ferrari-daytona-sp3-competizione','Ferrari','Daytona SP3 Competizione',2024,840,'Barchetta',78000000,'Ferrari_Daytona_SP3.jpg','auction')

);

// Expansão progressiva do catálogo: marcas e modelos de alto luxo.
const prestigeCars=[
  car('chiron','Bugatti','Chiron',2022,1500,'Cupê',180000000,'Bugatti_Chiron_at_IAA_2017.jpg'),
  car('divo','Bugatti','Divo',2020,1500,'Cupê',260000000,'Bugatti_Divo_GIMS_2019.jpg'),
  car('jesko','Koenigsegg','Jesko Absolut',2024,1600,'Cupê',310000000,'Koenigsegg_Jesko.jpg'),
  car('agera-rs','Koenigsegg','Agera RS',2018,1160,'Cupê',210000000,'Koenigsegg_Agera_RS_Geneva_2018.jpg'),
  car('huayra-roadster','Pagani','Huayra Roadster',2018,764,'Conversível',190000000,'Pagani_Huayra_Roadster.jpg'),
  car('zonda-f','Pagani','Zonda F',2006,602,'Cupê',175000000,'Pagani_Zonda_F.jpg'),
  car('svj','Lamborghini','Aventador SVJ',2020,770,'Cupê',95000000,'Lamborghini_Aventador_SVJ.jpg'),
  car('sian','Lamborghini','Sián FKP 37',2021,819,'Cupê',145000000,'Lamborghini_Sian_FKP_37.jpg'),
  car('sf90','Ferrari','SF90 Stradale',2022,1000,'Cupê',125000000,'Ferrari_SF90_Stradale.jpg'),
  car('812comp','Ferrari','812 Competizione',2022,830,'Cupê',115000000,'Ferrari_812_Competizione.jpg'),
  car('senna','McLaren','Senna',2019,800,'Cupê',105000000,'McLaren_Senna.jpg'),
  car('speedtail','McLaren','Speedtail',2021,1070,'Cupê',165000000,'McLaren_Speedtail.jpg'),
  car('phantom','Rolls-Royce','Phantom VIII',2023,571,'Sedã',85000000,'Rolls-Royce_Phantom_VIII.jpg'),
  car('bacalar','Bentley','Bacalar',2021,659,'Conversível',98000000,'Bentley_Bacalar.jpg'),
  car('valkyrie','Aston Martin','Valkyrie',2023,1160,'Cupê',220000000,'Aston_Martin_Valkyrie.jpg'),
  car('amg-one','Mercedes-AMG','One',2023,1063,'Cupê',190000000,'Mercedes-AMG_One.jpg'),
  car('gt2rs','Porsche','911 GT2 RS',2018,700,'Cupê',48000000,'Porsche_911_GT2_RS.jpg'),
  car('nevera','Rimac','Nevera',2024,1914,'Cupê',230000000,'Rimac_Nevera.jpg'),
  car('evija','Lotus','Evija',2024,2011,'Cupê',205000000,'Lotus_Evija.jpg'),
  car('t50','Gordon Murray','T.50',2023,663,'Cupê',155000000,'Gordon_Murray_T.50.jpg')
];
prestigeCars.forEach(c=>{c.category='Superesportivos';c.unlockAt=c.price>=200000000?100000000:c.price>=100000000?20000000:c.price>=50000000?8000000:2000000;});
CARS.push(...prestigeCars);
const hyperCars=[
  car('la-voiture-noire','Bugatti','La Voiture Noire',2019,1500,'Cupê',520000000,'Bugatti_La_Voiture_Noire.jpg'),
  car('zonda-hp-barchetta','Pagani','Zonda HP Barchetta',2018,800,'Barchetta',430000000,'Pagani_Zonda_HP_Barchetta.jpg'),
  car('sweptail','Rolls-Royce','Sweptail',2017,460,'Cupê',390000000,'Rolls-Royce_Sweptail.jpg'),
  car('cc850','Koenigsegg','CC850',2024,1385,'Cupê',365000000,'Koenigsegg_CC850.jpg')
];
hyperCars.forEach(c=>{c.category='Superesportivos';c.unlockAt=200000000;});
CARS.push(...hyperCars);

const executiveCars=[
  car('r8-v10','Audi','R8 V10 Performance',2021,620,'Cupê',2100000,'Audi_R8_V10_Performance.jpg'),
  car('911-turbo-s','Porsche','911 Turbo S',2023,650,'Cupê',2800000,'Porsche_911_Turbo_S.jpg'),
  car('gtr-nismo','Nissan','GT-R Nismo',2021,600,'Cupê',1750000,'Nissan_GT-R_Nismo.jpg'),
  car('amg-gt-black','Mercedes-AMG','GT Black Series',2021,730,'Cupê',3200000,'Mercedes-AMG_GT_Black_Series.jpg'),
  car('mclaren-720s','McLaren','720S',2022,720,'Cupê',4500000,'McLaren_720S.jpg'),
  car('huracan-sto','Lamborghini','Huracán STO',2022,640,'Cupê',6200000,'Lamborghini_Huracan_STO.jpg'),
  car('488-pista','Ferrari','488 Pista',2019,720,'Cupê',7800000,'Ferrari_488_Pista.jpg'),
  car('dbs-superleggera','Aston Martin','DBS Superleggera',2022,725,'Cupê',3900000,'Aston_Martin_DBS_Superleggera.jpg'),
  car('continental-speed','Bentley','Continental GT Speed',2023,659,'Cupê',3100000,'Bentley_Continental_GT_Speed.jpg'),
  car('bmw-m8-comp','BMW','M8 Competition',2023,625,'Cupê',1350000,'BMW_M8_Competition.jpg')
];
executiveCars.forEach(c=>{c.category='Luxo';c.unlockAt=c.price>=6000000?8000000:c.price>=3000000?2000000:500000;});
CARS.push(...executiveCars);

// Série CarPass: modelos separados do Mercado com preço especial de membro.
const carPassCars=[
  car('carpass-senna','McLaren','Senna GTR',2020,825,'Cupê',125000000,'McLaren_Senna_GTR.jpg','pass'),
  car('carpass-huayra','Pagani','Huayra BC',2017,789,'Cupê',145000000,'Pagani_Huayra_BC.jpg','pass'),
  car('carpass-jesko','Koenigsegg','Jesko Attack',2022,1600,'Cupê',280000000,'Koenigsegg_Jesko.jpg','pass'),
  car('carpass-divo','Bugatti','Divo',2020,1500,'Cupê',310000000,'Bugatti_Divo_GIMS_2019.jpg','pass'),
  car('carpass-svj','Lamborghini','Aventador SVJ 63',2020,770,'Cupê',115000000,'Lamborghini_Aventador_SVJ.jpg','pass'),
  car('carpass-phantom','Rolls-Royce','Phantom EWB',2024,571,'Sedã',105000000,'Rolls-Royce_Phantom_VIII.jpg','pass')
];
carPassCars.forEach(c=>{c.category='CarPass';c.carpassDiscount=.32;});
CARS.push(...carPassCars);

// Novos modelos de volume e segmentos contemporâneos.
const volumeCars=[
  car('prius','Toyota','Prius Hybrid',2021,121,'Hatch',145000,'Toyota_Prius_(XW50)_IMG_3451.jpg'),
  car('model3','Tesla','Model 3 Long Range',2023,498,'Sedã',260000,'Tesla_Model_3_(2023)_IMG_0982.jpg'),
  car('modely','Tesla','Model Y Long Range',2024,514,'SUV',310000,'Tesla_Model_Y_(2022)_IMG_0035.jpg'),
  car('tiguan','Volkswagen','Tiguan R-Line',2023,220,'SUV',245000,'Volkswagen_Tiguan_III_IMG_2024.jpg'),
  car('rav4','Toyota','RAV4 Hybrid',2023,222,'SUV',290000,'Toyota_RAV4_Hybrid_(XA50)_IMG_2022.jpg'),
  car('crv','Honda','CR-V Hybrid',2024,204,'SUV',320000,'Honda_CR-V_(sixth_generation)_IMG_2023.jpg'),
  car('mustang','Ford','Mustang GT',2022,450,'Cupê',520000,'Ford_Mustang_GT_(S550)_IMG_2022.jpg'),
  car('camaro','Chevrolet','Camaro SS',2022,461,'Cupê',480000,'Chevrolet_Camaro_SS_(sixth_generation)_IMG_2021.jpg'),
  car('m3','BMW','M3 Competition',2023,510,'Sedã',780000,'BMW_M3_Competition_G80_IMG_2023.jpg'),
  car('c63','Mercedes-AMG','C 63 S',2022,510,'Sedã',690000,'Mercedes-AMG_C_63_S_W205_IMG_2022.jpg'),
  car('taycan','Porsche','Taycan 4S',2023,571,'Sedã',850000,'Porsche_Taycan_4S_IMG_2023.jpg'),
  car('urus','Lamborghini','Urus S',2023,666,'SUV',3200000,'Lamborghini_Urus_S_IMG_2023.jpg')
];
volumeCars.forEach(c=>{c.category=c.price>=500000?'Luxo':'Populares';c.unlockAt=c.price>=2000000?2000000:c.price>=500000?500000:0;});
CARS.push(...volumeCars);
const GLOBAL_SALES_CLASSICS = new Set(['fusca']);
window.STRADALE_GLOBAL_SALES_CLASSICS = [...GLOBAL_SALES_CLASSICS];
CARS.splice(0,CARS.length,...CARS.filter(c=>Number(c.year)>=2000||GLOBAL_SALES_CLASSICS.has(c.id)));

// Expansão STRADALE: modelos contemporâneos e de grande presença comercial.
const expansionCars = [
  car('hilux-srv-2022','Toyota','Hilux SRV',2022,204,'Picape',285000,'Toyota_Hilux_2022.jpg'),
  car('hb20-platinum-2022','Hyundai','HB20 Platinum',2022,120,'Hatch',98000,'Hyundai_HB20_2022.jpg'),
  car('tracker-premier-2023','Chevrolet','Tracker Premier',2023,133,'SUV',155000,'Chevrolet_Tracker_2023.jpg'),
  car('compass-limited-2023','Jeep','Compass Limited',2023,185,'SUV',215000,'Jeep_Compass_2023.jpg'),
  car('corolla-cross-hybrid-2023','Toyota','Corolla Cross Hybrid',2023,122,'SUV',205000,'Toyota_Corolla_Cross_2023.jpg'),
  car('tcross-highline-2023','Volkswagen','T-Cross Highline',2023,150,'SUV',165000,'Volkswagen_T-Cross_2023.jpg'),
  car('strada-volcano-2023','Fiat','Strada Volcano',2023,130,'Picape',135000,'Fiat_Strada_2023.jpg'),
  car('ranger-limited-2023','Ford','Ranger Limited',2023,250,'Picape',315000,'Ford_Ranger_2023.jpg'),
  car('rs6-performance-2022','Audi','RS 6 Avant',2022,630,'Perua',1150000,'Audi_RS6_Avant_2022.jpg'),
  car('m5-competition-2022','BMW','M5 Competition',2022,625,'Sedã',980000,'BMW_M5_Competition_2022.jpg'),
  car('amg-gt-63-2022','Mercedes-AMG','GT 63 S',2022,639,'Cupê',1250000,'Mercedes-AMG_GT_63_S.jpg'),
  car('lexus-rx-500h-2023','Lexus','RX 500h',2023,371,'SUV',620000,'Lexus_RX_2023.jpg')
];
expansionCars.forEach(c => {
  c.category = c.price >= 500000 ? 'Luxo' : (c.body === 'Picape' ? 'Picapes' : 'Populares');
  c.unlockAt = c.price >= 1000000 ? 8000000 : c.price >= 500000 ? 2000000 : 0;
});
CARS.push(...expansionCars);

const NAMES = ['Lorena Rodrigues','Sophia Freitas','Rafael Nunes','Camila Prado','Diego Martins','Helena Costa',
  'Bruno Tavares','Marina Lopes','Caio Ribeiro','Patrícia Moura','André Farias','Bianca Teles','Otávio Reis','Juliana Melo'];

// likes = argumento que convence esse perfil no Chat
const PROFILES = [
  { name:'Racional', likes:'economia', hint:'Faço conta de tudo: consumo, seguro e manutenção.' },
  { name:'Apaixonado', likes:'emocao', hint:'Quero sorrir toda vez que girar a chave.' },
  { name:'Desconfiado', likes:'historico', hint:'Já me enganaram uma vez. Quero saber a procedência.' }
];
const ARGUMENTS = {
  economia:['💰 Falar de economia','Ele cabe no bolso: manutenção previsível e bom custo-benefício.'],
  emocao:['❤️ Vender a emoção','Dá uma volta nele. Esse carro tem personalidade de verdade.'],
  historico:['📋 Mostrar histórico','Tenho laudo cautelar, manual e revisões para você conferir.']
};

// Pista: [troféus, prêmio grátis, prêmio do Club]
const TRACK = [
  [3,{pist:30},{pist:120}], [8,{cash:15000},{ipva:5}], [15,{box:1},{frags:2}],
  [25,{box:1},{pist:280}], [32,{cash:45000},{car:'cla',pist:450}],
  [40,{pist:65},{pist:320}], [55,{box:1},{frags:4}], [75,{cash:120000},{car:'a3',pist:500}]
];

const RARITIES = [
  ['Comum',25000,60,'#a9b5b2'], ['Rara',100000,138,'#ff9a45'],
  ['Épica',220000,300,'#b46cff'], ['Lendária',500000,700,'#ffd84a']
];

const COMPS = {
  day:{ title:'Vendas do dia', text:'Quem vende mais até a meia-noite.', bots:[['NinaMotors',36],['TurboLéo',24],['Dudu V8',14]], prizes:[25000,15000,10000] },
  week:{ title:'Vendas da semana', text:'A disputa de segunda a domingo.', bots:[['Garagem Sul',150],['Rainha do Pátio',105],['Zeca Rodas',65]], prizes:[100000,60000,30000] },
  pop:{ title:'Vendas de populares', text:'Uno, Gol, Palio, Fusca e Golf.', bots:[['Rei do Uno',60],['Lia Garage',40],['Tio do Gol',22]], prizes:[40000,25000,15000] }
};

const THEMES = {
  estudio:['Estúdio','linear-gradient(#e6e8e7,#bfc5c3)',false],
  boxe:['Boxe de pista','linear-gradient(120deg,#2a0c0c,#8a1f1f 60%,#222)',false],
  neon:['Neon hexagonal','radial-gradient(circle at 50% 0,#7ff6ff,#17404d 35%,#07131a)',true],
  madeira:['Lounge de madeira','repeating-linear-gradient(90deg,#4b2c19 0 38px,#5d3822 38px 76px)',true]
};
