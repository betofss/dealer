# Configurar a Garagem 44K — Spark (SEM Blaze)

O aplicativo Web já foi vinculado ao projeto garagem44k em src/firebase-config.js. Você não precisa alterar os identificadores, criar Cloud Functions, ativar Scheduler, Storage ou cadastrar cartão. Use apenas Firebase Authentication e Firestore no plano Spark, respeitando as cotas gratuitas.

## 1. Authentication
1. Abra https://console.firebase.google.com/ e selecione garagem44k.
2. Authentication → Sign-in method → Email/password: habilite e salve.
3. Authentication → Settings → Authorized domains: acrescente o domínio de teste/página GitHub (por exemplo SEU-USUARIO.github.io). Para localhost, autorize apenas durante teste se precisar.

## 2. Firestore
1. Firestore Database → crie o banco padrão (default) em modo produção se ainda não existir; região São Paulo se disponível.
2. Abra Firestore Database → Rules (Regras). Faça uma cópia das regras existentes antes de substituir: elas podem atender outra versão ou aplicativo.
3. Abra o arquivo firestore.rules do ZIP num editor de texto. Copie TODO o conteúdo, cole na tela de regras, clique Publish/Publicar.
4. Não deixe regras de teste abertas nem use allow read, write: if true. O arquivo incluído controla contas, papéis, anúncios, ofertas e megafones.
5. Não crie tabelas manualmente. O jogo usa players, roles, leaderboard, world, listings, offers, broadcasts, lotteryDraws e audit. Elas aparecem conforme o uso.
6. Em Indexes, configure as exceções de campos descritas em firestore.indexes.json (state em players; catalog, events e leagueCuts em world). Elas reduzem os índices de documentos grandes. A consulta de prêmios usa duas condições de igualdade simples; caso o console solicite índice composto, crie em lotteryDraws: uid ASC e claimed ASC. Nenhuma política TTL é necessária.

Alternativa com terminal (opcional): npx firebase-tools login, depois npx firebase-tools deploy --project garagem44k --only firestore:rules,firestore:indexes. Esse comando só implanta regras/índices, não Functions; substitui regras e configuração de índices existentes, então prefira console se já existem índices de outras aplicações.

## 3. Teste local e cadastro
Na raiz onde está index.html, execute python -m http.server 8080. Abra http://localhost:8080, conclua/pule o tutorial e crie uma conta. Verifique Authentication → Users; Firestore → players/{UID} e leaderboard/{UID}. 
Se aparece usuário em Authentication mas não documento em players, confira se as regras Spark foram publicadas e o console do navegador. Os módulos oficiais da SDK estão incluídos em src/vendor/firebase, sem precisar acessar CDN externa. As regras da versão 3.0 proibiam gravações do cliente; precisam ser substituídas pela versão 3.2.

## 4. Primeiro administrador
1. Authentication → Users: copie o UID exato da conta que criou.
2. Firestore → Data: inicie coleção roles (se não existir), ID do documento igual ao UID.
3. Campo role, tipo string, valor admin. Campo banned, tipo boolean, valor false.
4. Salve. Saia/reentre no jogo ou aguarde sincronização do papel.
5. Menu Administração → Atualizar jogadores → escolha UID → Entregar pacote. Você pode entregar VIP, CarPass, fragmentos, pistões, IPVA, Super Venda e megafones.
6. Atribua GM ou moderador exclusivamente no painel autorizado. Não divulgue credenciais administrativas nem adicione o UID administrador ao código.
O botão de pacote comum encaminha ao WhatsApp com a mensagem solicitada; não concede item sem operação manual.

## 5. Testar duas contas
- Usuário A e B abrem jogo em navegadores distintos. Compre carro, confira sincronização em dispositivo da própria conta.
- Admin concede pacote a B; B recebe pelo listener.
- B publica procura, A faz oferta; B aceita; A recebe o crédito na próxima sincronização.
- A anuncia leilão, B lança, aguarde o encerramento. Uma segunda conta pode superar lance e o antigo líder recupera os créditos na próxima sincronização.
- Simule conta comum tentando fazer set em roles/{seuUid}; regras devem negar. Teste também tentativa de alterar players de outro UID. Não conceda permissão global de escrita.
- Verifique painel Usage do Firestore; as cotas diárias gratuitas são compartilhadas pelo projeto. Com clientes ativos, sincronização automática ocorre uma vez por minuto e a cada ação; aba oculta não recebe pulsos econômicos do controlador.
- Sem ninguém conectado, temporizadores não processam automaticamente. Vencimento, prêmios elegíveis e reservas são recuperados ao voltar. As regras não tornam o motor cliente inviolável. Esta edição é de confiança, não adequada para economia monetizada competitiva em público.

Configuração pública Web já incorporada; não confunda com credenciais Admin SDK. Nenhum acesso ao console do proprietário foi realizado durante a entrega.

Fontes oficiais: https://firebase.google.com/docs/firestore/quotas · https://firebase.google.com/docs/firestore/manage-data/transactions · https://firebase.google.com/docs/firestore/security/rules-conditions
