'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const d=require('../domain');
test('divisão ELO usa faixas estáveis',()=>{assert.equal(d.division(1199),'Bronze · Bairro');assert.equal(d.division(1200),'Prata · Cidade');assert.equal(d.division(2400),'Global · Mundo');});
test('lance mínimo aumenta pelo menos cinco por cento',()=>{assert.equal(d.nextBid(100000),105000);assert.equal(d.nextBid(1),2);});
test('empréstimo calcula principal, taxa e vencimento',()=>{const x=d.loanTerms(10000,900);assert.equal(x.principal,10000);assert.ok(x.repayment>10000);assert.equal(x.dueAtDays,30);});
test('temporada pontua vendas, lucro, eventos e negociações com NPCs',()=>{assert.equal(d.seasonPoints({sales:2,profit:10000,events:1,npc:1}),46);});
test('rotação oferece dez eventos distintos',()=>{const p=d.eventPool();assert.equal(p.length,10);assert.equal(new Set(p.map(x=>x.id)).size,10);});
