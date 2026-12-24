# Configuração Firebase da STRADALE

## Recursos utilizados
- Firebase Authentication com provedor **E-mail/senha** para todas as contas de jogadores.
- Perfil público em `playerProfiles/{uid}` (nome de jogador, nome da concessionária e identidade visual).
- Progresso privado e isolado em `players/{uid}`.
- Classificação pública em `leaderboard/{uid}`.
- Conteúdo global em `public/game`.
- Central administrativa em `/admin.html`.

## Preparar o projeto Firebase
1. No projeto `dealer-game-dc61a`, abra **Authentication → Sign-in method** e habilite **E-mail/senha**.
2. Em **Authentication → Settings → Authorized domains**, confirme que `betofss.github.io` está autorizado. O jogo é publicado em `https://betofss.github.io/dealer/`.
3. Confirme que o Firestore está ativo no mesmo projeto.
4. Publique as regras do arquivo `firestore.rules` em **Firestore Database → Rules** ou execute `firebase deploy --only firestore:rules` após selecionar o projeto correto.
5. Em **Authentication → Users**, mantenha a conta administrativa já cadastrada. O UID administrativo usado pelo painel é `x30qwCumZybB9E2C2T2MocohrOA2`; se trocar a conta, atualize o UID em `admin.js` e `firestore.rules`.

## Fluxo de entrada dos jogadores
- A aplicação começa na apresentação e no formulário de cadastro/login; a interface do jogo permanece oculta até o Firebase confirmar a sessão e o Firestore carregar ou criar o progresso.
- Cadastro e login utilizam Firebase Authentication. Senhas nunca são gravadas no Firestore.
- No primeiro cadastro, é criado `playerProfiles/{uid}` e um documento `players/{uid}` com estado inicial. A criação do perfil é idempotente; o carregamento do ranking é auxiliar e não deve impedir a entrada no jogo.
- O progresso existente é carregado exclusivamente pelo UID autenticado. Uma conta nova não importa o estado local de outro jogador.
- O Firebase Auth usa persistência `NONE`: cada abertura da página começa desconectada e exige novo login.
- O progresso, veículos, recursos, inventário, estado da concessionária e compras virtuais são persistidos no Firestore por UID. Não há cópia local do progresso; o `localStorage` é usado apenas para lembrar se a apresentação inicial já foi concluída.
- Compras virtuais da loja e colecionáveis geram registros em `purchaseLedger/{uid}/entries`, legíveis apenas pelo próprio jogador e gravados pelas Cloud Functions.
- Para redefinição de senha, o jogador pode usar o fluxo de recuperação do Firebase quando essa opção for adicionada à interface.

## Regras de acesso
- Cada jogador pode ler e atualizar apenas `players/{seuUid}`.
- Cada jogador pode criar/atualizar apenas `playerProfiles/{seuUid}`.
- O ranking é legível publicamente; cada jogador só escreve o próprio documento.
- O catálogo global só pode ser alterado pela conta administrativa.
- O painel GM requer autenticação e validação do UID administrativo.
- Nunca coloque service-account JSON, chaves privadas ou credenciais administrativas no frontend.

## Publicação e validação
1. Faça merge da PR de autenticação após revisar o diff e aguardar a CI.
2. Publique as regras do Firestore se o projeto de produção ainda não estiver com a versão do repositório.
3. Confirme que `betofss.github.io` está nos domínios autorizados do Firebase Authentication.
4. Teste cadastro, logout, login, atualização de página e login da mesma conta em outro navegador.
5. Confirme no Firestore que cada UID tem documentos independentes em `players` e `playerProfiles`.

## Observação sobre segurança da economia
O bloqueio de entrada e o isolamento dos documentos por UID não tornam automaticamente toda a economia anti-cheat. O cliente legado ainda executa parte das operações do jogo; concessões e transações competitivas devem continuar migrando para Cloud Functions com validação no servidor e trilha de auditoria.
