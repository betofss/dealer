'use strict';
const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number(n)||0));
const money=(n)=>Math.round(Number(n)||0);
function division(elo){const n=Number(elo)||1000;return n>=2400?'Global · Mundo':n>=2100?'Diamante · Continente':n>=1800?'Platina · País':n>=1500?'Ouro · Estado':n>=1200?'Prata · Cidade':'Bronze · Bairro';}
function nextBid(current,minIncrement=0.05){return Math.ceil(Math.max(0,Number(current)||0)*(1+minIncrement));}
function loanTerms(principal,creditScore=600){const p=money(principal);if(p<=0)throw new Error('Valor do empréstimo inválido.');const score=clamp(creditScore,300,900);const rate=clamp(0.24-(score-300)*0.00025,0.09,0.24);return {principal:p,rate,repayment:Math.ceil(p*(1+rate)),dueAtDays:30};}
function seasonPoints(stats={}){return money(stats.sales)*10+Math.floor(money(stats.profit)/1000)+money(stats.events)+money(stats.npc)*15;}
function eventPool(){return [
{id:'sales-rush',title:'Corrida de vendas',description:'Conclua vendas durante a janela do evento.',kind:'sales',goal:5,points:100},
{id:'profit-hunt',title:'Caça ao lucro',description:'Acumule lucro em negociações.',kind:'profit',goal:100000,points:120},
{id:'popular-cars',title:'Ícones populares',description:'Venda veículos populares.',kind:'popular',goal:3,points:90},
{id:'luxury-deals',title:'Negócios de luxo',description:'Venda veículos de luxo.',kind:'luxury',goal:2,points:140},
{id:'npc-trader',title:'Mercado aquecido',description:'Compre ou venda veículos com concessionárias NPC.',kind:'npc',goal:2,points:120},
{id:'bank-saver',title:'Reserva financeira',description:'Use os serviços do banco.',kind:'bank',goal:1,points:80},
{id:'showroom',title:'Vitrine de prestígio',description:'Adquira um colecionável.',kind:'collectible',goal:1,points:100},
{id:'branch-growth',title:'Expansão comercial',description:'Melhore sua concessionária.',kind:'upgrade',goal:1,points:100},
{id:'repair-shop',title:'Oficina em dia',description:'Faça reparos nos seus veículos.',kind:'repair',goal:2,points:90},
{id:'npc-rival',title:'Rivalidade de garagem',description:'Negocie com diferentes concessionárias NPC.',kind:'npcRival',goal:3,points:130}
];}

module.exports={clamp,money,division,nextBid,loanTerms,seasonPoints,eventPool};
