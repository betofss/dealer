> Documento histórico da Beta 2; para esta edição consulte o novo README.md.
> Documento histórico da versão 2.x; não seguir suas instruções de armazenamento na Beta 3.0. Use README.md e CONFIGURAR-FIREBASE.md.
# Atualização Black Edition 2.0

Leia **BLACK-EDITION.md** (mudanças e arquitetura) e **PUBLICAR-NO-GITHUB.md** (publicação sem terminal). As informações abaixo descrevem a base v1 e a configuração Firebase ainda compatível.

# Garagem 44K

Simulador de concessionária automotiva independente para estudo. Interface original em português, desenvolvida em HTML, CSS e JavaScript (ES modules). Não utiliza arquivos do jogo referenciado nem processa dinheiro real.

## 1. Execute em dois minutos

Requisitos: navegador atualizado e Python 3 **ou** qualquer servidor HTTP estático. Node.js 20+ é necessário apenas para os testes.

1. Extraia esta pasta.
2. Abra um terminal dentro dela.
3. Execute `python -m http.server 8080` (Windows: `py -m http.server 8080`).
4. Acesse **http://localhost:8080**.
5. Clique em **Começar minha garagem**. O tutorial não exige conta. O progresso de visitante é salvo no navegador.

Não abra o `index.html` modular diretamente via `file://`, pois navegadores restringem módulos ES nessa origem. O HTML autônomo distribuído separadamente permite experimentar sem servidor, dependendo das políticas de armazenamento do navegador.

Para executar testes automatizados, dentro da pasta:
```sh
npm test
```
Não é necessário instalar bibliotecas para jogar no modo local.

## 2. Organização para estudo

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | Estrutura inicial e carregamento dos módulos. |
| `styles.css` | Design system, layout responsivo, estados visuais. |
| `src/app.js` | Controlador, navegação, tutorial, eventos de UI e salvamento. |
| `src/views.js` | Renderização de cada página. Não deve alterar o estado diretamente. |
| `src/ui.js` | Componentes reutilizáveis, formatação monetária e escape de HTML. |
| `src/engine.js` | Estado, validações, estoque, negociação, economia, leilões, NPCs e evolução. |
| `src/catalog.js` | 46 modelos de automóvel, seis itens colecionáveis, faixas, pacotes e equipes. |
| `src/media.js` | URLs externas, caminhos locais, autores e licenças das fotografias de referência. |
| `src/storage.js` | Adaptadores de persistência local e Firebase. |
| `src/firebase-config.js` | Configuração pública do Firebase Web; desativada por padrão. |
| `firestore.rules` | Regras de isolamento por UID e validação básica do ranking. |
| `tests/engine.test.js` | Testes unitários de regras e transações. |
| `.github/workflows/test.yml` | CI no GitHub: executa testes a cada push e pull request. |
| `assets/` | Pranchas WebP do showroom, fotos de referência, logotipo original e capa. |
| `CREDITOS-IMAGENS.md` | Fontes e licenças dos materiais. |

**Fluxo:** `index → app → views/ui` e `app → engine → storage`. As funções do motor recebem um estado, validam e aplicam alterações; a interface chama essas funções e salva o resultado. Use os testes como exemplos executáveis.

## 3. O que está disponível

- Introdução de três telas, tutorial de 14 etapas (gesto real por mouse/touch, também botões/setas), visitante e cadastro posterior.
- R$ 125 mil iniciais, dois carros, 8 vagas; compra, reparo, negociação, troca com entrada, extrato, caixa, patrimônio, expansão e equipe.
- Clientes com perfis, preços de reserva, chance de fechamento, contrapropostas e resposta contextual baseada em regras; não é uma integração com IA generativa.
- Mercado paginado (12 por página), categorias, busca, detalhe, CarPass, fragmentos e próximos modelos. O preço é parâmetro de simulação; a ilustração 3D é conceitual e pode representar outra versão do modelo.
- Leilões de NPCs e do jogador, inclusive edições fictícias de pista/preparação, com 80–1500% do preço-base, limite de lance, reserva de saldo, devolução ao ser superado, reserva de vaga e liquidação única. A relação lucro sobre custo é diferente da relação lance/preço-base. Resultado depende da disputa; não há garantia de lucro.
- 20 concessionárias NPC com estoque próprio, caixa, compras, vendas, expansão, pontuação, lances e feed de atividade. Ranking em 6 divisões, e contas locais distintas podem disputar pontos.
- Contas diárias, funcionários, eventos/recompensas e exposições, 77 páginas de progressão (5 marcos por página, 385 marcos), trilha free e premium.
- Clube com pacotes que concedem pistões, fragmentos, CarPass, Gold (+10% XP), e cosméticos equipáveis no cartão do perfil. Coleção separada: clássicos, iates, aeronaves, imóveis, relógios e outros itens; aquisição e revenda.
- Todos os preços em reais **são fictícios no jogo**. Uma compra de benefício registra “SIMULADO” e concede o pacote imediatamente. Não há campos de pagamento, API de pagamento, gateway ou cartão.

## 4. Configurar Firebase Authentication e Firestore (opcional)

O código contém o adaptador Firebase Web real, mas o projeto não inclui credenciais, conta conectada ou um banco ativo. Antes da configuração funciona integralmente em LocalStorage.

1. Em [Firebase Console](https://console.firebase.google.com/), crie um projeto de teste.
2. Adicione um aplicativo Web e copie o objeto de configuração (API key, authDomain, projectId, etc.). Edite `src/firebase-config.js` e coloque `enabled: true`.
3. Em Authentication → Sign-in method, habilite **Email/Password**.
4. Crie o Cloud Firestore em modo produção na localização desejada. Em Rules, publique o conteúdo de `firestore.rules` fornecido.
5. Em Authentication → Settings → Authorized domains, inclua o domínio do GitHub Pages, ou localhost para testes. Use HTTPS no site final.
6. Teste com dois e-mails de laboratório. A conta Firebase é separada da conta local.

**Estrutura de dados:**
- `players/{uid}`: documento privado, campo `state` com o estado do jogo.
- `leaderboard/{uid}`: resumo visível a usuários autenticados (nome de loja, pontos, vendas, patrimônio e timestamp); não contém e-mail nem senha.

O adaptador usa o SDK modular 12.6.0 via CDN e batch de escrita para fazer estado + ranking no mesmo commit. O código não contém Admin SDK nem Cloud Functions. As senhas reais ficam no Firebase Authentication. No modo local, são usados sal e PBKDF2 via Web Crypto para a demonstração, mas isso **não** torna LocalStorage um backend seguro; não reutilize senhas pessoais.

As regras verificam propriedade e formato básico, mas validações de economia no cliente são manipuláveis. Não use esta arquitetura para competição econômica real, transações financeiras, anti-cheat nem informações sensíveis. Em múltiplas abas/dispositivos do mesmo jogador, a última gravação pode sobrescrever o estado anterior. Para um multiplayer competitivo futuramente, seria necessário motor autoritativo no servidor e validação de transações, fora deste escopo.

NPCs rodam em pulsos de cerca de 12 segundos **durante a sessão de jogo**; cada jogador tem a própria simulação NPC. Não há servidor executando NPCs continuamente com o navegador fechado. Ao retornar, leilões vencidos e contas são reconciliados no próximo pulso. O ranking de jogadores registrados usa os resumos compartilhados no Firestore, não um mercado multiplayer compartilhado.

Documentação oficial:
- [Configuração Firebase Web](https://firebase.google.com/docs/web/setup)
- [SDK via CDN](https://firebase.google.com/docs/web/alt-setup)
- [Firestore e regras](https://firebase.google.com/docs/firestore/quickstart)

## 5. Publicar em GitHub Pages

**Atenção:** GitHub Pages normalmente publica o site na internet, mesmo quando o repositório é privado em planos capazes disso. Para estudo estritamente privado, use apenas localhost ou configuração de acesso Pages própria da organização. Não inclua credenciais privadas.

1. Entre no [GitHub](https://github.com/) e crie um repositório chamado `garagem-44k` (por exemplo, privado até decidir publicar).
2. Envie **o conteúdo desta pasta**, de modo que `index.html`, `styles.css` e `src/` fiquem na raiz do repositório.
3. Em Settings → Pages, selecione Deploy from a branch, branch `main`, pasta `/ (root)`; salve.
4. Quando disponível, abra a URL que GitHub Pages fornecerá, normalmente `https://SEU-USUARIO.github.io/garagem-44k/`.
5. Para Firebase, autorize o host `SEU-USUARIO.github.io` em Authorized domains.

Por terminal, após autenticar a CLI do GitHub e criar o repositório:
```sh
git init
git add .
git commit -m "Garagem 44K — projeto de estudo"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/garagem-44k.git
git push -u origin main
```

A conta GitHub e o repositório ainda não foram vinculados pelo agente. Nenhum código foi enviado a um serviço externo. Veja [documentação de publicação GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## 6. Parâmetros, imagens e referências

Todos os 142 veículos usam ilustrações conceituais 3D em pranchas WebP locais, com iluminação de showroom. Os cartões e fichas compartilham essas pranchas mapeadas em `src/render-atlas.js`, sem baixar imagens externas dos carros durante o jogo. As imagens de referência e suas licenças estão em `CREDITOS-IMAGENS.md`; os colecionáveis não automotivos continuam usando fotos. As ilustrações representam a família/modelo e podem não reproduzir precisamente a versão ou o ano indicado. Edições modificadas do leilão são construções fictícias de gameplay.

Preços foram escolhidos para equilibrar a economia do jogo, não consultados em tempo real por ano/versão. Exemplos de referências online para inicialização:
- BMW 320i 2014: [Webmotors, faixa de preços](https://www.webmotors.com.br/tabela-fipe/carros/bmw/320i)
- Rolex Submariner: [Rolex Brasil](https://www.rolex.com/pt-br/watches/submariner/all-models)
- Cessna 172: [Aviation Store 101](https://aviationstore101.com.br/modelo/172/)
- Iate Azimut 60: [AC Broker](https://acbroker.com.br/embarcacoes/azimut-60-hardtop-2013/)
- Residência de luxo: [Viva Real](https://www.vivareal.com.br/venda/rj/rio-de-janeiro/zona-oeste/itanhanga/rua-mario-porto/casa_residencial/)
- Caneta Montblanc: [Montblanc Brasil](https://www.montblanc.com.br/meisterstuck)
- Piano Steinway: [Ipanema Pianos](https://www.ipanemapianos.com/pianos/piano-de-cauda-steinway)

Valores e referências consultadas em 24/12/2026. São exemplos ilustrativos, não avaliações de bens concretos nem recomendações para compras reais. O projeto não contém ativos do jogo de referência, servidor original ou sua implementação proprietária.

## 7. Verificação e próximos estudos

Testes unitários: `npm test`. A interface foi submetida a teste automatizado de navegador, incluindo onboarding, arraste esquerda/direita, oferta, compra, cadastro local, reload, simulação CarPass e navegação entre todas as áreas. Firebase ainda necessita configuração de um projeto autorizado para testes reais. A UI é 2D, incluindo cosméticos aplicados ao perfil; não há garagem 3D. Negociações são IA procedural baseada em regras e perfis, não LLM.

Próximos exercícios: adicionar seeds reproduzíveis, uma coleção pública de perfis com consentimento, histórico de mercado, testes com Firebase Emulator Suite e transações autoritativas se a finalidade mudar para competição real.

### Reproduzir o teste de navegador (opcional)

Com o servidor local ativo, instale Playwright Python (`python -m pip install playwright`) e seu Chromium (`python -m playwright install chromium`), depois rode `python tests/browser-smoke.py`. É possível definir CHROMIUM_PATH para usar outro executável compatível e GAME_URL para outra URL. Screenshots são gravados em test-artifacts/ (ignorado pelo Git).

Para reconstruir a edição de arquivo único a partir dos módulos: `python scripts/build-offline.py` (requer Node/npm e esbuild, obtido automaticamente na primeira execução). Mantenha `enabled: false` no Firebase para essa edição.

### Atualização 2.3
A nova central de vendas e mesa de negociação têm regras documentadas em BLACK-EDITION.md e em src/negotiation.js. Para testar o jogo em celular, publique os arquivos na raiz do GitHub Pages ou acesse o endereço já hospedado. A versão mantém a chave de salvamento existente e a configuração Firebase anterior.
