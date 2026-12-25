# Garagem 44K – Spark 3.3 | Registro de homologação

## Regressão da Spark 3.3 (24/12/2026)
- 64/64 testes Node: 56 anteriores + 8 novos sobre preferências, estoque, bônus, seleções, reservas, migração e entrega restrita.
- Chromium: tutorial, giro de ficha, 12 telas e modal de negociação com preferência em 1440, 390 e 360 px. Sem transbordamento horizontal detectado.
- SDK real em emuladores: venda com modelo favorito e bônus persistido em uma segunda sessão, além dos fluxos anteriores.
- Chromium + emuladores: login/cadastro, compra, modal com chance 90% → 52% no ajuste +16%, venda com bônus, login móvel e reload.
- Projeto real e repositório remoto não foram alterados.

## Registro histórico da Spark 3.2 (base anterior)

## Base e compatibilidade
Base comparada com o repositório público superdealeer/garagem44k, branch main,
commit efd9b43f7ed727914e19ba56621b2cce085d56ae (versão 2.3.0).
Evolução do código anterior; IDs dos 142 veículos e funções exportadas
originalmente conservados. Preserva os 158 veículos, 17 colecionáveis, 105
concorrentes, 77 páginas de progresso e arquitetura modular da 3.1.
As oito pranchas PNG redundantes da 2.3 foram substituídas pelas WebP
já utilizadas no jogo. As alterações de regras antigas (entregas manuais,
limites, datas de lançamento, eventos e VIP) são intencionais.

## Testes executados em 24/12/2026 (horário de Brasília)
- **56/56 testes Node** aprovados, incluindo negociação, limites, compra,
  cotação, novos ciclos de eventos, VIP, Super Venda com troca, megafone
  contextual, favoritos, migração, custódia, lances, reembolsos, sorteio e
  renderização das telas. O conjunto preserva testes antigos ajustados
  apenas às alterações solicitadas de regras de jogo, mais testes novos.
- **Chromium**: tutorial com arraste, conclusão, gate, reload, ficha de veículo
  com giro por toque e expansão/fechamento; 12 telas verificadas em 1440,
  390 e 360 px, sem transbordamento horizontal detectado.
- **Firebase Emulator Suite**: roda os SDKs reais de Auth/Firestore 12.6.0
  e valida as Security Rules do arquivo firestore.rules. Duas contas de
  teste e três sessões; cadastro/login, papéis administrativos, concessão
  manual de VIP/CarPass, tentativa proibida de atribuir a si próprio papel
  admin e acessar estado privado de outra conta, venda e aceite, sincronização,
  perfil público, suspensão e reativação. Resultado: aprovado.
- **Chromium + Firebase Emulator Suite**: cadastro pela interface após
  tutorial, compra no mercado, login na mesma conta em viewport móvel,
  leitura do progresso persistido e reload. Resultado: aprovado.
  Foram usados os módulos oficiais Firebase 12.6.0, servidos localmente em src/vendor/firebase, e configuração isolada interceptada para projeto demo.
- Não foram usadas credenciais administrativas, criadas contas ou feitas
  gravações no Firebase de produção. Nenhum commit ou deploy real foi feito.

## Reproduzir em seu computador
1. Na pasta do projeto, execute `npm test` (Node 22).
2. Para a homologação completa, instale Java 21 e Python 3.12. Execute:
   `npm install --no-save --no-package-lock firebase@12.6.0 @firebase/rules-unit-testing@5.0.0 firebase-tools@14.22.0`.
3. Execute `npm run test:firebase`. Os emuladores usam o projeto **demo-garagem44k**.
4. Instale o navegador de teste com `python -m pip install playwright` e
   `python -m playwright install chromium`.
5. Com servidor local em 8080, execute `python tests/browser-smoke.py`.
6. Para testar a interface com o Firebase emulado, execute
   `npx --no-install firebase emulators:exec --project demo-garagem44k --only auth,firestore "python tests/browser-firebase.py"`.
   O script intercepta a configuração Firebase para apontar exclusivamente ao
   projeto demo, recusa execução sem emuladores no loopback e usa servidor local.
   O SDK oficial 12.6.0 está incluído em src/vendor/firebase, evitando depender da disponibilidade de CDN no navegador.
7. GitHub Actions: workflow "Homologação completa (sem produção)" executa esses
   testes em pull requests e manualmente. "Publicar Garagem 44K" chama essa
   homologação antes da publicação estática em Pages; falha bloqueia deploy.

## Limites conhecidos — leia antes de divulgar
- O teste do seu projeto Firebase **real** e de sua URL do GitHub Pages ainda
  depende de habilitar Email/Password, regras/índices e domínio autorizado,
  como documentado em CONFIGURAR-FIREBASE.md. Faça o smoke em duas contas
  antes de compartilhar. Este ZIP não cria nem altera o projeto de produção.
- Spark sem servidor privilegiado: o motor roda no cliente e o proprietário
  de uma conta pode adulterar a sua própria economia/relógio compartilhado.
  Security Rules isolam UIDs e papéis; não provam a legitimidade de todo
  movimento econômico. Adequado para estudo em grupo de confiança, não para
  competição monetizada, antifraude forte ou pagamento real automatizado.
- Sem clientes online, não há processamento de background. Ao reconectar,
  a conta recupera validade, entregas elegíveis e períodos atuais. Não há
  garantia de execução de cada rodada histórica enquanto todos estavam offline.
- Temporada 2: 16 modelos/edições selecionados para 2027 (não é catálogo mundial
  exaustivo), incluindo Divo Edição 2027 fictício e ilustrações 3D conceituais.
  Os dois antigos modelos "Em breve" também têm data e categoria de lançamento.
- NPCs são simulações procedurais: concorrentes de ranking têm métricas comuns
  determinísticas, negociações e estoque virtual ocorrem na sessão de cada loja.
  Megafones geram resposta contextual quando reconhecem um modelo e encontram
  rival elegível; chat não é uma IA generativa e não imita contas humanas.
- Compras de benefícios seguem exclusivamente o WhatsApp e concessão manual
  por papéis autorizados, sem gateway, sem coleta de dados de pagamento.
- Responsividade validada em viewports de Chromium, não em todos os modelos
  físicos de telefone/navegadores. Nenhum software pode garantir ausência de bugs.
