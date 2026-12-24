# STRADALE — QA de jogo solo com NPCs

Esta PR foi reorganizada para uma experiência single-player. O jogador controla uma única concessionária e interage com rivais, compradores, vendedores e instituições controlados pelo próprio jogo. Não há dependência de outras contas, jogadores conectados, alianças multiplayer, leilões entre usuários ou contratos entre usuários.

## Sistemas cobertos

- **Concessionárias NPC:** oito garagens com identidade, patrimônio e histórico de negociações; ofertas de veículos e compra do estoque do jogador.
- **Eventos:** dez desafios focados em vendas, lucro, veículos populares/luxuosos, NPCs, banco, coleção, expansão e oficina. A rotação de eventos é agendada no backend.
- **Temporadas pessoais:** pontuação e recompensas calculadas pelo progresso individual; rivais apresentados são NPCs, não jogadores reais.
- **Banco:** empréstimos, amortização e investimentos com três perfis de risco.
- **Concessionária:** filiais, especializações, funcionários e marketing.
- **Colecionáveis:** imóveis, iates, jatos e carros pessoais com vitrine no perfil.
- **Loja:** itens comprados com dinheiro, pistões ou fragmentos.

## Testar localmente sem publicar nada

```bash
cd functions
npm install
npm test
npm run lint
cd ..
npx firebase-tools@13 emulators:exec --project dealer-game-dc61a --only auth,firestore,functions "cd functions && npm run test:emulator"
```

O teste de integração usa **uma única conta de jogador** e NPCs criados pelo próprio teste. Não precisa de contas secundárias, outras pessoas jogando, deploy no Firebase real ou plano pago para executar a suíte local.

## Limites conhecidos

- O QA de integração usa Firebase Emulators; ainda é necessário validar visualmente a interface no navegador.
- Os gatilhos programados (rotação automática de mercado/eventos, vencimentos e fechamento de temporada) são carregados pelo emulador, mas seu disparo em tempo real deve ser conferido em ambiente de hospedagem.
- O snapshot legado do jogo ainda contém estado escrito pelo cliente. As novas operações econômicas cobertas por callable functions são transacionais, mas isso não transforma todo o loop antigo em anti-cheat.
- A PR não foi implantada no projeto Firebase de produção e não altera a `main` até ser integrada.
