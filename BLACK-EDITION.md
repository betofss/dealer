> Arquivo histórico do design anterior. Para configuração da Beta 3, consulte README.md.
# Garagem 44K — Black Edition 2.2 — Cards 3D
Projeto didático independente, mantendo os IDs da versão inicial e o motor original em módulos.
## Cartões 2.2
- Mercado, estoque, CarPass, VIP, fragmentos, lançamentos e leilão usam cartões interativos de duas faces. Clique, toque ou teclado gira a ficha; X retorna à frente. Ficha completa expande e tem rolagem própria.
- Favoritos por modelo são gravados opcionalmente no save existente (favoriteCars), com filtro no mercado e leilão. Saves antigos funcionam sem migração destrutiva.
- A opção de compra, resgate, benefício ou lance utiliza os mesmos fluxos existentes. Atualizações automáticas preservam a face aberta. Arte WebP reutilizada, sem dependências novas.
- A ficha detalhada utiliza os dados já catalogados; campos sem informação ficam explicitamente não catalogados. O Panamera v29 contém dados complementares da referência fornecida.
- src/vehicle-cards.js: componentes, dados técnicos complementares e favoritos; src/card-interactions.js: rotação, foco, expansão e atualizações de lotes.
## Showroom 2.1
- Todos os 142 veículos agora têm ilustrações realistas de showroom, incluindo os 46 modelos originais.
- As pranchas de imagens são WebP locais, compartilhadas pelos cartões e usadas sem serviços externos. O motor, os IDs dos carros, os preços, o progresso e a persistência não foram alterados.
- Fotos dos colecionáveis não automotivos e referências originais permanecem documentadas nos créditos.
## Expansão
- Catálogo: 142 veículos, modelos atuais 2020–2026, clássicos de destaque, 36 CarPass, 13 por fragmentos (dez customizações), seis VIP e três supercolecionáveis.
- CarPass: concede um exemplar por ID, inclusive futuros lançamentos em novas versões do catálogo; salva passGrants para impedir duplicidade após venda. Amplia as vagas para acomodar os presentes. Não concede dinheiro diretamente.
- VIP Platinum: compra direta restrita, com lotes no leilão acessíveis a não VIP.
- Supercoleção: um leilão rotativo por modelo (250 GTO, F1, Type 57 SC Atlantic); depois de arrematado, só pode sair do estoque por negociação no Connect. Bloqueia anúncio em leilão pelo jogador e venda automática do funcionário.
- Connect: conversas, classificados do estoque dos rivais, perfis e campanhas pagas em dinheiro virtual. As compras de anúncios NPC atualizam seu estoque; todos os perfis, publicidade e interações são fictícios.
- Loja simulada: novos pacotes de 1, 10 e 100 milhões de pistões; 20, 100 e 500 fragmentos; conversão flexível para caixa; passe, Gold e VIP independentes.
- Mantém NPCs, propostas, reparo, contratos, contas, ranking, eventos e trilha de 77 páginas.
## Organização
`src/expansion.js`: catálogo expandido, fichas e valores de balanceamento.
`src/render-atlas.js`: mapeia ilustrações de showroom (grade exata em CSS).
`src/engine.js`: regras, validações, migração e simulação; sem DOM.
`src/views.js`: HTML das telas e navegação.
`src/ui.js`: componentes de apresentação.
`src/app.js`: controlador, autenticação opcional e persistência.
`src/storage.js`: adaptadores LocalStorage e Firebase.
`styles.css`: sistema visual premium responsivo.
`tests/engine.test.js`: testes de regras e regressão (`npm test`).
## Acrescentar lançamentos do CarPass
Adicione uma linha no final de expansion.js com a categoria CarPass. Não reordene linhas antigas: IDs são derivados da posição e preservam os saves existentes. Após publicar os novos arquivos, o motor concederá o modelo aos assinantes na próxima abertura sem duplicar presentes antigos. A entrega de modelos futuros depende de atualização do catálogo, não de um calendário automático remoto.
## Limites intencionais
O jogo local não é um multiplayer autoritativo; NPCs usam regras e simulação probabilística, sem IA generativa. As contas locais vivem no navegador, e o mundo avança quando aberto após o tutorial. Fichas, anos-modelo, valores e preparações são ilustrativos para o jogo, não cotações oficiais. As fotos originais têm créditos em CREDITOS-IMAGENS.md; os novos renders 3D são ilustrações conceituais geradas, não fotografias oficiais ou malhas 3D navegáveis. Nenhuma compra ou campanha tem efeito fora da simulação.

## 2.3 — Central de vendas e negociação
- Cartão de pedido com arraste, botões equivalentes e atalhos de teclado. Critérios de ano, marca/modelo/categoria e faixa de valor; quantidade do estoque compatível.
- Mesa de negociação compartilhada entre Vendas e Connect: seleção de unidade, valor editável, slider, atalhos de preço, margem e chance calculados em tempo real.
- `src/negotiation.js`: regras puras de compatibilidade, cotações e probabilidades. Cliente flexível começa em 90%; +16% em contraproposta reduz para 52%. Outros perfis têm parâmetros independentes, o sinal inverte nas compras, e tentativas recusadas reduzem a chance. Probabilidade limitada a 1–99%. Aceitar o valor efetivamente oferecido pelo NPC é confirmação garantida.
- Bônus IPVA simulado: +15 pontos percentuais, custa 250 pistões por contraproposta de venda válida. Não é pagamento real nem tributo real. O tutorial permanece determinístico.
- `src/deal-ui.js`: apresentação da central e mesa; `src/app.js`: eventos, sincronização dos controles e modais. `tests/negotiation.test.js` valida economia e sorteio.
- Layout responsivo: navegação em gaveta, modais empilhados, cards fluidos, controles touch e rolagem de listas/tabelas. Mantém arquivos de imagens e IDs de catálogo.
