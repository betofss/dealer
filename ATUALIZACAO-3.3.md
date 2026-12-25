# Garagem 44K · Spark 3.3
Atualização incremental sobre Spark 3.2, sem substituição do motor e sem alterações ao catálogo ou às imagens.

## Instalar em um projeto existente
1. Faça um backup do diretório/branch anterior.
2. Extraia o ZIP e aplique todo o conteúdo na raiz do repositório.
3. Se o jogo atual utiliza Spark 3.2, mantenha o mesmo projeto Firebase, regras, Authentication, contas, papéis e dados. Não apague coleções.
4. Teste em branch separada com o workflow de homologação incluído; publique pelo procedimento normal do GitHub Pages.
5. Recarregue o navegador para carregar a atualização estática.

## Decisões de design e motor
- Cerca de metade dos compradores NPC receberá preferência por um modelo da intenção original. A faixa do bônus opcional é 4–15%. Requisitos obrigatórios são tratados separadamente.
- O bônus é uma porcentagem do valor negociado, antes da aplicação de Super Venda e de eventual perda por inadimplência. Só existe quando o exemplar que será vendido corresponde ao favorito. O valor aparece no modal em tempo real e na movimentação de venda.
- A seleção do exemplar usa identificador de unidade e modelo, critérios do pedido e disponibilidade. Compras e vendas continuam sendo operações transacionais no armazenamento existente. Ofertas sem estoque não podem abrir negociação de venda; uma negociação já aberta também é revalidada no instante da transação.
- Preferências de saves existentes que têm exactBonus usam a intenção original (request.modelId/quoteBasis.modelId) como referência. Não é necessário migrar manualmente.
- O botão de entrega de teste do Clube não aparece a jogador comum, moderador ou GM, e o comando correspondente também recusa esses papéis. Entrega manual por GM e administrador no painel continua funcionando.
- A arquitetura continua sendo cliente + Authentication/Firestore. A barreira do comando não transforma a economia em motor antifraude: usuários capazes de editar o próprio save via SDK ainda podem adulterá-lo. As regras de isolamento de contas são as mesmas da Spark 3.2.
- Visual inspirado nas referências: painel de preferência dourado, requerimentos separados, dados de pagamento e disponibilidade, estoque com miniaturas, mesa com chance, ganhos e controles responsivos. Mantém tema, renders 3D, telas, funcionalidades e rotas anteriores.

## Testes
Os 64 testes Node, smoke de 12 telas e modal em três larguras e os testes em emuladores Auth/Firestore passaram. Consulte HOMOLOGACAO.md. Não foram realizados testes no banco de produção ou publicação no GitHub remoto nesta atualização.
