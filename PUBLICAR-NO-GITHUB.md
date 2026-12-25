# GitHub Pages — Garagem 44K Spark 3.3

1. Se a Spark 3.2 já está conectada, preserve o mesmo projeto, regras e usuários. Para começar do zero, configure Authentication e publique as regras Firestore conforme CONFIGURAR-FIREBASE.md. Não precisa Cloud Functions.
2. Extraia o ZIP. A raiz do repositório deve conter index.html, styles.css, src/, assets/, tests/, package.json, firebase.json, firestore.rules e .github/. Use o projeto novo Spark inteiro; não misture os arquivos antigos da Beta 3.0.
3. Primeiro execute o workflow Homologação manual (veja HOMOLOGACAO.md) em uma branch de teste. Após aprovação, faça commit/merge na branch main. Em Settings → Pages → Source selecione GitHub Actions. O workflow Publicar Garagem 44K já foi incluído: executa a homologação completa (motor, emuladores Auth/Firestore e Chromium) antes de publicar os arquivos estáticos. Se qualquer teste falhar, a publicação é interrompida. 
4. Pegue a URL exibida em Settings → Pages e autorize o domínio no Authentication.
5. Não envie contas de serviço, senhas ou .env. A configuração Web fornecida já está preenchida (não é credencial de admin).
6. Teste o tutorial, login, cadastro e admin em duas contas.

O GitHub Pages tem restrições para sites comerciais e transações confidenciais. Use-o para estudo compatível com os termos do serviço; para uso público monetizado, prefira hospedagem apropriada. O arquivo firebase.json inclui configuração opcional de hospedagem estática Firebase, mas não exige habilitá-la. Se compartilhar apenas o link a pessoas conhecidas, isso não constitui controle de acesso real.

## Hospedagem estática opcional Firebase (não é requisito)
O código pode ficar no GitHub mesmo se hospedar em outro serviço. Para Firebase Hosting: crie a pasta public, copie index.html, styles.css, src e assets para ela, e execute npx firebase-tools deploy --project garagem44k --only hosting. Hosting tem cotas próprias, não requer Functions. Use esta alternativa somente se desejar trocar o GitHub Pages como hospedagem.
