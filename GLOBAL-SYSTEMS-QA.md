# STRADALE — QA completo do modo solo com NPCs

A STRADALE permanece **single-player**. Os sistemas chamados de globais são apresentados como simulações persistentes do mundo do jogo: alianças/facções, leilões, contratos e rivais são controlados por NPCs. Cada jogador tem suas próprias facções, concessionárias NPC, mercado e leilões em documentos separados. Nenhuma operação econômica depende do estado de outra conta. Nenhuma funcionalidade exige outros jogadores, contas secundárias ou usuários conectados.

## Os dez sistemas

1. **Alianças NPC:** facções com aprovação automática de NPC, membros, tesouraria, pesquisas financiadas e missões com requisitos e recompensas.
2. **Leilões NPC:** lotes de veículos, lances do jogador contra lances automáticos de NPC, reserva de dinheiro, devolução da reserva quando superado e liquidação/transfência agendada.
3. **Contratos NPC:** propostas de compra e venda com concessionárias NPC, decisão do NPC, confirmação/recusa pelo jogador, prazo, reserva e transferência transacional.
4. **Temporadas:** pontuação individual, classificação contra rivais NPC e premiação pessoal ao encerrar a temporada.
5. **Eventos:** pool de dez desafios, seleção administrativa de um a dez desafios e rotação a cada dez minutos, com progresso individual, pontuação e classificação contra rivais NPC.
6. **NPCs:** oito concessionárias com identidade, patrimônio, nível, ofertas e histórico de negociações.
7. **Banco:** empréstimos, juros, amortização, investimentos com três perfis de risco e liquidação agendada.
8. **Concessionária:** filiais, especializações, funcionários e marketing, com operação diária.
9. **Colecionáveis:** imóveis, iates, jatos e carros pessoais, com exibição na vitrine do perfil.
10. **Loja:** itens compráveis com dinheiro, pistões e fragmentos.

## QA automatizado de integração

O teste usa **uma única conta** e NPCs gerados pelo próprio jogo. Verifica:
- inicialização e leitura de facções NPC, entrada, tesouraria, pesquisa, missão, insígnia e token exclusivos;
- criação de leilões, lance, reserva, vitória com transferência e reembolso quando NPC supera o lance;
- contratos de compra/venda aceitos e recusados, incluindo transferência e devolução da reserva;
- ranking de temporada com rivais NPC, premiação de encerramento e início da próxima temporada;
- dez eventos e progresso/recompensa individual;
- compras e vendas com concessionárias NPC;
- empréstimo, amortização e os três perfis de investimento;
- as quatro melhorias da concessionária, os quatro tipos de colecionáveis, vitrine e todos os itens/moedas da loja.

Comandos locais:

```bash
cd functions
npm install
npm test
npm run lint
cd ..
npx firebase-tools@13 emulators:exec --project dealer-game-dc61a --only auth,firestore,functions "cd functions && npm run test:emulator"
```

## Limites que permanecem explícitos

- O QA do emulador cobre operações callable e transações, mas não substitui o teste visual e de navegação real no navegador.
- Os agendadores de produção (liquidação de leilões, expiração de contratos, rotação e ciclos bancários) precisam ser observados após publicação; emuladores não provam execução em produção.
- A classificação é uma simulação contra NPCs, não uma tabela de jogadores reais. Isso preserva a proposta single-player.
- O snapshot legado `players/{uid}` ainda pode ser escrito pelo cliente em fluxos antigos; as novas operações de economia usam transações server-side, mas não declaro todo o jogo anti-cheat.
- Nenhuma alteração desta PR faz deploy no Firebase de produção. A integração à `main` também fica separada do seu teste.
