'use strict';
const assert=require('node:assert/strict');
const admin=require('firebase-admin');
const D=require('../domain');
const PROJECT='dealer-game-dc61a',REGION='southamerica-east1';
admin.initializeApp({projectId:PROJECT});
const db=admin.firestore();
const fnBase='http://127.0.0.1:5001/'+PROJECT+'/'+REGION;
const authBase='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
async function authRequest(path,body){const r=await fetch(authBase+path+'?key=fake-api-key',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(JSON.stringify(d));return d;}
async function newUser(){return authRequest('/accounts:signUp',{email:'solo@stradale.test',password:'TestPassword123!',returnSecureToken:true});}
async function invoke(name,token,data={}){const r=await fetch(fnBase+'/'+name,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify({data})});const d=await r.json();if(!r.ok||d.error)throw new Error(name+': '+(d.error?.message||JSON.stringify(d)));return d.result;}
(async()=>{
 assert.equal(D.eventPool().length,10);
 assert.ok(D.eventPool().every(e=>!['alliance','auction'].includes(e.kind)));
 const player=await newUser(),uid=player.localId;
 await db.collection('players').doc(uid).set({uid,revision:0,state:{cash:4000000,pist:200,frags:10,stock:[{uid:1,id:'golf',cost:80000,condition:0}],nextId:2,sold:10,soldValue:0,profit:0,best:0,creditScore:600}});
 await db.collection('playerProfiles').doc(uid).set({uid,playerName:'Solo QA',dealerName:'Minha Garagem'});
 await db.collection('npcDealers').doc('npc-0').set({id:'npc-0',name:'Nina Motors',netWorth:500000,trades:0});
 await db.collection('npcListings').doc('current').set({offers:[{id:'qa-lot',vehicleId:'golf',vehicleName:'Volkswagen Golf',price:80000,dealerId:'npc-0',endsAt:Date.now()+60000}]});
 await db.collection('public').doc('game').set({rotatingEvents:[{id:'sales-rush-qa',kind:'sales',goal:5,points:100,progressByUid:{},completedBy:[]}],vehicles:[]},{merge:true});
 // Single-player bank, loan and investment.
 await invoke('requestBankLoan',player.idToken,{amount:50000});
 const loan=(await db.collection('bankLoans').doc(uid).get()).data();
 assert.ok(loan.balance>50000);
 await invoke('repayBankLoan',player.idToken,{amount:loan.balance});
 assert.equal((await db.collection('bankLoans').doc(uid).get()).data().status,'paid');
 await invoke('investBank',player.idToken,{amount:10000,risk:'aggressive'});
 const investment=(await db.collection('bankInvestments').where('uid','==',uid).get()).docs[0].data();
 assert.equal(investment.risk,'aggressive');
 // Dealership, collectibles, showcase and shop.
 await invoke('upgradeDealership',player.idToken,{kind:'branch'});
 await invoke('buyCollectible',player.idToken,{kind:'property',itemId:'apartment-01',currency:'cash'});
 await invoke('buyShopItem',player.idToken,{item:'boost',currency:'pist',price:20,quantity:1});
 let state=(await db.collection('players').doc(uid).get()).data().state;
 const profile=(await db.collection('playerProfiles').doc(uid).get()).data();
 assert.equal(state.business.branches.length,1);
 assert.equal(state.collectibles[0].id,'apartment-01');
 assert.equal(profile.showcase[0].id,'apartment-01');
 assert.equal(state.boost,1);
 // NPC purchase and sale: all counterparties are game-controlled dealerships.
 await invoke('buyNpcVehicle',player.idToken,{listingId:'qa-lot'});
 state=(await db.collection('players').doc(uid).get()).data().state;
 const purchased=state.stock.find(x=>x.npcPurchase);
 assert.ok(purchased);
 await invoke('sellNpcVehicle',player.idToken,{vehicleUid:purchased.uid});
 state=(await db.collection('players').doc(uid).get()).data().state;
 assert.equal(state.stock.length,1);
 assert.equal((await db.collection('npcDealers').doc('npc-0').get()).data().trades,2);
 // Personal event progress and personal season; no shared player leaderboard.
 await invoke('recordSeasonActivity',player.idToken,{kind:'sales',amount:5});
 const game=(await db.collection('public').doc('game').get()).data();
 assert.equal(game.rotatingEvents[0].progressByUid[uid],5);
 assert.ok(game.rotatingEvents[0].completedBy.includes(uid));
 const season=(await db.collection('seasons').doc(uid).get()).data();
 assert.equal(season.stats.sales,5);
 assert.equal(season.stats.events,100);
 assert.equal((await db.collection('seasons').doc('current').get()).exists,false);
 console.log('STRADALE solo QA: one player, NPC trades, personal season/events, bank, business, collectibles and shop passed.');
 process.exit(0);
})().catch(error=>{console.error(error);process.exit(1);});
