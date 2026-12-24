'use strict';
const assert=require('node:assert/strict');
const admin=require('firebase-admin');
const PROJECT='dealer-game-dc61a',REGION='southamerica-east1',ADMIN_UID='x30qwCumZybB9E2C2T2MocohrOA2';
admin.initializeApp({projectId:PROJECT});
const db=admin.firestore();
const fnBase='http://127.0.0.1:5001/'+PROJECT+'/'+REGION;
const authBase='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1';
async function authRequest(path,body){const r=await fetch(authBase+path+'?key=fake-api-key',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(JSON.stringify(d));return d;}
async function newUser(email){return authRequest('/accounts:signUp',{email,password:'TestPassword123!',returnSecureToken:true});}
async function adminToken(){await admin.auth().createUser({uid:ADMIN_UID,email:'stradale-admin@test.local'});const custom=await admin.auth().createCustomToken(ADMIN_UID);return (await authRequest('/accounts:signInWithCustomToken',{token:custom,returnSecureToken:true})).idToken;}
async function invoke(name,token,data={}){const r=await fetch(fnBase+'/'+name,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:JSON.stringify({data})});const d=await r.json();if(!r.ok||d.error)throw new Error(name+': '+(d.error?.message||JSON.stringify(d)));return d.result;}
async function seed(uid,cash,stock=[]){await db.collection('players').doc(uid).set({uid,revision:0,state:{cash,pist:200,frags:10,stock,nextId:stock.length+1,sold:10,soldValue:0,profit:0,best:0,creditScore:600}});await db.collection('playerProfiles').doc(uid).set({uid,playerName:uid,dealerName:'Dealer '+uid});}
(async()=>{
 const a=await newUser('a@stradale.test'),b=await newUser('b@stradale.test'),c=await newUser('c@stradale.test');
 await seed(a.localId,1500000,[{uid:1,id:'civic',cost:100000},{uid:2,id:'corolla',cost:150000}]);
 await seed(b.localId,500000,[]);await seed(c.localId,1000000,[]);
 await db.collection('public').doc('game').set({rotatingEvents:[{id:'sales-rush-qa',kind:'sales',goal:5,points:100,progressByUid:{},completedBy:[]}],vehicles:[]},{merge:true});
 // Browser-authenticated clients cannot write multiplayer collections directly.
 const directWrite=await fetch('http://127.0.0.1:8080/v1/projects/'+PROJECT+'/databases/(default)/documents/alliances?documentId=client-forbidden',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+b.idToken},body:JSON.stringify({fields:{name:{stringValue:'forged'}}})});
 assert.equal(directWrite.status,403);
 // Alliance creation, application, leader approval, treasury research and exclusive mission reward.
 const alliance=await invoke('createAlliance',a.idToken,{name:'QA Motors',description:'Teste integrado'});
 await invoke('applyAlliance',b.idToken,{allianceId:alliance.id});
 await invoke('decideAllianceApplication',a.idToken,{applicationId:alliance.id+'_'+b.localId,decision:'approve'});
 await invoke('contributeAlliance',b.idToken,{kind:'research',amount:25000});
 await invoke('contributeAllianceMission',b.idToken,{});
 let bs=(await db.collection('players').doc(b.localId).get()).data().state;
 assert.equal(bs.cash,475000);assert.equal(bs.allianceParts,2);
 // Auction escrow: initial bid, self-outbid, then refund when another bidder wins the bid.
 const auction=await invoke('createAuction',a.idToken,{vehicleUid:1,vehicleName:'Honda Civic'});
 await invoke('placeAuctionBid',b.idToken,{auctionId:auction.auctionId});
 await invoke('placeAuctionBid',b.idToken,{auctionId:auction.auctionId});
 bs=(await db.collection('players').doc(b.localId).get()).data().state;
 assert.equal(bs.cash,364750);
 await invoke('placeAuctionBid',c.idToken,{auctionId:auction.auctionId});
 bs=(await db.collection('players').doc(b.localId).get()).data().state;
 assert.equal(bs.cash,475000);
 // Contract acceptance transfers the vehicle and cash atomically.
 const contract=await invoke('createPlayerContract',a.idToken,{targetUid:b.localId,vehicleUid:2,price:200000});
 await invoke('respondPlayerContract',b.idToken,{contractId:contract.contractId,accept:true});
 bs=(await db.collection('players').doc(b.localId).get()).data().state;
 assert.equal(bs.cash,275000);assert.equal(bs.stock.length,1);assert.equal(bs.stock[0].id,'corolla');
 // Loan, repayment, investment, business expansion, collectible showcase and shop purchase.
 await invoke('requestBankLoan',a.idToken,{amount:50000});
 const loan=(await db.collection('bankLoans').doc(a.localId).get()).data();
 await invoke('repayBankLoan',a.idToken,{amount:loan.balance});
 await invoke('investBank',a.idToken,{amount:10000,risk:'aggressive'});const investment=(await db.collection('bankInvestments').where('uid','==',a.localId).get()).docs[0].data();assert.equal(investment.risk,'aggressive');
 await invoke('upgradeDealership',a.idToken,{kind:'branch',cost:1});
 await invoke('buyCollectible',a.idToken,{kind:'property',itemId:'apartment-01',price:1,currency:'cash'});
 await invoke('buyShopItem',a.idToken,{item:'boost',currency:'pist',price:20,quantity:1});
 const as=(await db.collection('players').doc(a.localId).get()).data().state;
 const profile=(await db.collection('playerProfiles').doc(a.localId).get()).data();
 assert.equal(as.business.branches.length,1);assert.equal(as.collectibles[0].id,'apartment-01');assert.equal(profile.showcase[0].id,'apartment-01');assert.equal(as.boost,1);
 // NPC purchase and sale update both the player wallet and NPC dealer wealth.
 await db.collection('npcDealers').doc('npc-0').set({id:'npc-0',name:'Nina Motors',netWorth:500000});
 await db.collection('npcListings').doc('current').set({offers:[{id:'qa-lot',vehicleId:'golf',vehicleName:'Volkswagen Golf',price:80000,dealerId:'npc-0',endsAt:Date.now()+60000}]});
 await invoke('buyNpcVehicle',b.idToken,{listingId:'qa-lot'});
 bs=(await db.collection('players').doc(b.localId).get()).data().state;
 await invoke('sellNpcVehicle',b.idToken,{vehicleUid:bs.stock[1].uid});
 bs=(await db.collection('players').doc(b.localId).get()).data().state;
 assert.equal(bs.cash,255000);
 // Global event progress and season score are server-side documents.
 await invoke('recordSeasonActivity',b.idToken,{kind:'sales',amount:5});
 const game=(await db.collection('public').doc('game').get()).data();
 assert.equal(game.rotatingEvents[0].progressByUid[b.localId],5);
 assert.ok(game.rotatingEvents[0].completedBy.includes(b.localId));
 // Admin-only event selection rejects normal players and accepts exactly ten from the admin account.
 await assert.rejects(()=>invoke('adminSelectEvents',a.idToken,{eventIds:['sales-rush']}),/permission-denied|administrador/i);
 const adminIdToken=await adminToken();
 const ids=['sales-rush','profit-hunt','popular-cars','luxury-deals','alliance-drive','auction-bidder','bank-saver','showroom','branch-growth','npc-trader'];
 await invoke('adminSelectEvents',adminIdToken,{eventIds:ids});
 const config=(await db.collection('serverConfig').doc('events').get()).data();
 assert.equal(config.selectedIds.length,10);
 console.log('STRADALE emulator QA: all multiplayer, economy, collectible, NPC and event assertions passed.');
 process.exit(0);
})().catch(error=>{console.error(error);process.exit(1);});
