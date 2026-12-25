> Atualização Spark 3.2: a arquitetura de nuvem agora utiliza Auth/Firestore no cliente, sem servidor privilegiado. Ver README.md e CONFIGURAR-FIREBASE.md.
# Revisão das solicitações de 24/12/2026
| Solicitação | Componente / resultado |
|---|---|
| Fila com estoque disponível, alternativas ou compra | deal-ui, engine, negotiation; pedido permanece na fila |
| Ano, marca, categoria, potência, combustível, modelo | negotiation.js; bônus exato 4–15% |
| Perfil comprador, margem e calote parcial | engine.js; cálculo de caixa e prejuízo |
| Ranking coerente e corte diário | beta.js, storage.js; fórmula, 24h Brasília e ligas |
| Topo Dinheiro, Patrimônio, pistões, fragmentos, VIP, CarPass e Minha Loja | views.js, CSS |
| Autenticação e Firestore | storage, storage, rules; precisa de configuração |
| Variação a cada 10 minutos | season.js; não acumulativa |
| Temporada 2/2027/Divo | 16 modelos, atlas WebP; seleção não exaustiva |
| VIP/CarPass 31/12 23h59, abertura 01/01, 15 dias sem lotes NPC | season, engine, relógio Spark; presentes independentes |
| Admin/GM/mod por UID, ban, inventário, recursos, ficha | domain-commands, storage e beta-ui |
| Pacotes WhatsApp com entrega manual | beta-ui, views, app, pack protegido |
| Grupos de eventos e dez templates | beta.js; temporada, início, periódico, carreira em ciclos sem reaproveitar progresso, especial |
| Progressão bloqueia veículo caro | purchaseBlock, requiredLevel |
| Flip volta ao tocar fora dos controles; editar ficha | vehicle-cards, card-interactions, admin-catalog |
| Favoritos e procura real | favorites, miniaturas, perfis públicos e listings/offers |
| Responsividade | CSS e testes Chromium: 12 telas em 1440, 390, 360 px |
| 15 NPCs por divisão | 105 lojas virtuais, estilos, estoques, diálogo |
| Admin adiciona modelo futuro | addCar, removeCar |
| 50 padrão/100 VIP, expiração 30 dias | beta.js |
| Coleção 3D | 17 itens, atlas WebP |
| Sorteio 12h | src/lottery.js, relógio compartilhado no cliente |
| Rótulos imersivos | linguagem de concessionária, identificação de loja virtual |
| Letras maiores e luzes | styles.css |
| 9 compradores:1 vendedor; 3 trocas | engine, testado |
| IPVA +15 p.p. e Super Venda 2x | negotiation, deal-ui, packs |
| Fim de conversas/teto | negotiate, quatro contrapropostas |
| Megafones globais | broadcasts, exchange, worldClock e respostas contextuais identificadas |
| Filtros mercado e leilão, ano/preço | season, beta-ui, views |
| GitHub Pages | workflow e guia |
 
56/56 testes Node passaram. Consulte HOMOLOGACAO.md para resultados e limitações dos testes de integração e navegador. Não houve implantação nas contas do usuário.
