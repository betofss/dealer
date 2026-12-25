# Garagem 44K — Spark 3.3 · edição de homologação

Edição de estudo para um grupo pequeno de amigos. Usa exclusivamente **Firebase Authentication e Cloud Firestore**. O aplicativo Web já está configurado para o projeto público Web garagem44k fornecido pelo proprietário. Não utiliza Cloud Functions, Cloud Scheduler, Admin SDK, Storage ou dependências npm de backend. Os módulos Firebase Web 12.6.0 são distribuídos localmente, com licença e cabeçalhos originais, para não depender de uma CDN externa durante o login.

**Se já utiliza a Spark 3.2**, não é necessário mudar as regras nem recriar o banco. Em uma instalação nova, publique as regras do Firestore incluídas neste arquivo e habilite Authentication por e-mail/senha. Veja CONFIGURAR-FIREBASE.md. As regras da Beta 3.0 bloqueavam toda escrita do cliente e são incompatíveis com esta edição.

## Como testar
- Extraia a pasta e sirva pelo navegador: python -m http.server 8080; abra http://localhost:8080.
- Não abra o index.html diretamente pelo explorador de arquivos.
- Teste com duas contas de amigos, não com senhas pessoais reutilizadas.
- Execute npm test com Node.js 22 se quiser estudar/testar o código. Os testes não precisam instalar dependências.

## Organização
| Arquivo | Função |
|---|---|
| src/firebase-config.js | Configuração Web pública já preenchida |
| src/storage.js | Login, transações, sincronização, papéis, relógio compartilhado |
| src/domain-commands.js | Operações de domínio invocadas pelo controlador |
| src/shared-trade.js | Reserva de carro/dinheiro, aceite, reembolso e entrega |
| src/lottery.js | Sorteio de créditos virtuais |
| src/engine.js | Motor de compra, venda, leilões, funcionários, coleção, progresso |
| src/season.js / src/beta.js | Calendário, cotação, VIP, limites, ligas e eventos |
| src/catalog.js | 158 veículos e 17 colecionáveis, 105 concorrentes virtuais |
| src/views.js / src/beta-ui.js | Interface de jogador e administração |
| src/app.js | Navegação, toque, swipe, modais, comandos |
| src/negotiation.js / src/deal-ui.js | Perfis, teto, probabilidades, estoque |
| src/vehicle-cards.js / src/card-interactions.js | Cards giratórios e favoritos |
| firestore.rules | Isolamento de contas, regras de papéis e anúncios |
| assets/ | Imagens 3D ilustrativas WebP compartilhadas |
| tests/spark.test.js | Fluxo da edição Spark com transações em memória |

## Regras e limitações
- Contas comuns podem ler e gravar somente o próprio estado econômico; admin/GM têm permissões administrativas. Moderadores podem suspender/reativar contas conforme o papel.
- Uma conta manipulando o código no navegador pode alterar seu próprio estado, benefícios, estatísticas e os campos compartilhados do relógio. É uma decisão explícita desta edição para um grupo de confiança, não um motor antifraude. As regras não permitem que o usuário comum se atribua papel administrativo nem grave diretamente no patrimônio de outro usuário.
- Mercado, leilão e procura real: dinheiro/veículo reservado antes de publicar; aceites e lances persistidos por transação. A entrega/reembolso é aplicada na próxima sincronização da conta interessada. Limite de 20 reservas compartilhadas por jogador. Anúncios e ofertas não são respondidos por NPCs.
- VIP: 30 dias; cotas 50/50 ou 100/100. Entrega manual por admin/GM; botão WhatsApp não recebe pagamento nem entrega automaticamente.
- O relógio funciona com clientes ativos (pulso econômico a cada 60 segundos em aba visível e também quando há operações). Sem clientes conectados não há processamento em segundo plano. Na próxima conexão são recuperados eventos relevantes: validade, cotas, entregas elegíveis, leilões expirados, sorteio e corte do período atual. Não há garantia de executar todas as rodadas históricas perdidas enquanto ninguém está online.
- 31/12/2026 23h59 BRT: presentes VIP/CarPass, uma unidade independente por benefício; abertura geral 01/01/2027. A entrega materializa ao conectar; membro VIP que estava elegível no lançamento e voltou após expirar recebe conforme histórico. Não há entrega com o navegador de todos fechado.
- Divo Edição 2027 é um conceito fictício do jogo, preço-base R$ 125 milhões. A temporada tem 16 modelos/edições selecionados, não todos os lançamentos mundiais. As imagens são ilustrações, não fotos oficiais.
- Loteria a cada período de 12 horas, premiando com créditos virtuais 5–25% do fundo, sem compra necessária, sem dinheiro real, sorteio de confiança (não criptográfico).
- O projeto não implementa acesso por convite: qualquer pessoa que conheça a URL e consiga se autenticar pode criar conta se Authentication permitir. Compartilhe de forma privada; se precisar de restrição real, use lista de UIDs/convites em regras e console, a ser adaptada separadamente.

## Novidades da Spark 3.3
- Preferência opcional por modelo específico, imagem do mesmo showroom e bônus de 4% a 15% aplicado ao valor negociado somente quando a unidade escolhida corresponde ao favorito.
- A venda exige uma unidade compatível do estoque, disponível e não reservada. Sem ela, a proposta fica na fila e o jogador pode consultar o mercado ou leilão.
- Mesa de negociação atualizada: seleção de exemplar, custo, bônus, chance, valor bruto, lucro e recebimento em dinheiro. Mantém IPVA, Super Venda, troca, contraproposta e conversa.
- Entrega de teste do Clube visível e executável pelo fluxo normal somente por administrador. GM mantém a entrega manual no painel; demais jogadores solicitam pelo WhatsApp.
- Nenhuma coleção, imagem nova, migração destrutiva ou serviço Firebase adicional. Consulte ATUALIZACAO-3.3.md.

## Testes
64 testes Node aprovados (56 anteriores + 8 sobre as melhorias). Foram executados também tests/browser-smoke.py (12 telas e o modal de negociação em 1440, 390 e 360 px, tutorial e flip), tests/firestore-emulator.mjs (SDK 12.6.0 e regras no emulador) e tests/browser-firebase.py (cadastro, compra, negociação com bônus, login móvel e reload pela interface). O projeto demo isolado foi usado nos testes de nuvem; nenhum dado de produção foi alterado. Consulte HOMOLOGACAO.md.

Confira a documentação e o roteiro de testes antes de divulgar.
