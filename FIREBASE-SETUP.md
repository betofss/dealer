# Configuração Firebase do Dealer

## Esta etapa habilita
- Login administrativo por Firebase Authentication (e-mail/senha).
- Catálogo, tendências de mercado e limite diário globais em public/game.
- Painel em /admin.html.
- Progresso individual continua no localStorage nesta etapa. Saldo, compras, vendas e garagem ainda NÃO são economia online autoritativa.

## Configuração obrigatória
1. Authentication > Sign-in method: habilite E-mail/senha.
2. Authentication > Users: crie o usuário administrador.
3. Copie o UID e substitua COLOQUE_AQUI_O_UID_ADMIN em firestore.rules.
4. Publique as regras no Firestore > Rules ou use firebase deploy --only firestore:rules.
5. Confirme que o Firestore está criado no projeto dealer-game-dc61a.
6. Abra /admin.html, entre e clique em Importar catálogo atual para criar public/game.

## Segurança
A apiKey Web identifica o projeto e é pública. Nunca coloque service-account JSON, chave privada ou credenciais administrativas no frontend. Para produção, prefira custom claims atribuídas por Admin SDK em ambiente confiável e regras com request.auth.token.admin == true.

## Próxima etapa necessária para multiplayer real
Ações que alteram dinheiro, estoque individual, pistões, fragmentos, recompensas e vendas devem migrar para Cloud Functions com transações e validação no servidor. Não habilite escrita pública na coleção players nem no documento global. As regras atuais deixam cada usuário acessar apenas o próprio documento, mas isso não é suficiente para proteger uma economia competitiva.
