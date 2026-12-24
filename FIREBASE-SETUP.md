# Configuração Firebase da STRADALE

## Recursos habilitados
- Login administrativo por Firebase Authentication (e-mail/senha).
- Catálogo, tendências, categorias, vitrine, eventos e coleções globais em `public/game`.
- Progresso individual de cada jogador em `players/{uid}`.
- Central ADM/GM em `/admin.html`, com ferramentas para adicionar dinheiro, pistões, fragmentos, peças VIP e veículos.

## Configuração e publicação
1. Em Firebase Authentication > Sign-in method, habilite E-mail/senha.
2. Em Authentication > Users, crie/identifique a conta administrativa.
3. O UID autorizado no painel e nas regras é `x30qwCumZybB9E2C2T2MocohrOA2`. Se trocar a conta administradora, atualize o UID em `admin.js` e `firestore.rules`.
4. Publique as regras atualizadas em Firestore > Rules ou execute `firebase deploy --only firestore:rules` no projeto correto.
5. Confirme que o Firestore está ativo no projeto `dealer-game-dc61a`.
6. Faça login em `/admin.html`. A aba **Jogadores / GM** carrega sua própria conta automaticamente; também é possível informar o UID de outro jogador.
7. Na aba **Veículos**, use **Importar catálogo atual** para publicar o catálogo inicial em `public/game`.

## Permissões
- O administrador autorizado pode ler e atualizar documentos de todos os jogadores para operações GM.
- Cada jogador continua podendo ler e salvar apenas o próprio documento.
- O documento global `public/game` só pode ser alterado pela conta administrativa.
- Não coloque service-account JSON, chaves privadas ou credenciais administrativas no frontend.

## Observação importante sobre economia
O painel GM grava diretamente o documento de progresso do jogador no Firestore. As alterações aparecem no próximo carregamento/sincronização da conta. Para uma economia competitiva em produção, o próximo reforço de segurança é migrar concessões e vendas para Cloud Functions com validação no servidor e trilha de auditoria.
