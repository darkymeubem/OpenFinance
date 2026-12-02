# Handoff: interface para o registro de gastos

## Objetivo

Criar neste repositório uma interface bonita que consulte os dados das minhas compras. A captura já existe e não deve ser quebrada.

## Estado atual

Uma automação do app Atalhos (iPhone 11) dispara quando o OUROCARD é aproximado e envia um POST em JSON a um App da Web do Google Apps Script. Os campos são token, valor, estabelecimento e cartao. O script valida o token, converte o valor, define a categoria por palavras no nome do estabelecimento e grava uma linha na planilha do Google Sheets.

A aba Compras tem as colunas Data, Mês (texto no formato yyyy-MM), Estabelecimento, Valor, Categoria e Cartão. A planilha é privada e usa fórmulas com ponto e vírgula.

Uma compra real foi registrada corretamente em 27/11/2026. As linhas 2 e 3 eram testes e devem ser apagadas caso ainda existam. No último teste do atalho com valores fixos, o envio funcionou pelos dados móveis, depois do erro "conexão de rede foi perdida". A causa do erro não foi confirmada.

Na aba Dashboard, o total e o resumo mensal funcionaram. Na última leitura pelo conector do Drive, a tabela por categoria (A3) mostrava só o cabeçalho, apesar de haver compras no mês. Isso ainda precisa ser conferido na planilha.

O código do Apps Script está no arquivo Codigo.gs, entregue com um token de exemplo. Ele hoje só tem doPost. Não existe endpoint de leitura.

## Segurança

O repositório não deve conter o token de gravação, a URL do App da Web, credenciais do Google nem dados reais de compras. Use variáveis de ambiente, um .env ignorado pelo Git e dados fictícios no desenvolvimento.

Segredo enviado ao navegador não é segredo. O token de gravação não pode ir para o front-end nem ser reaproveitado para leitura.

## Decidido

O Google Sheets continua como armazenamento, e o formato do POST enviado pelo iPhone deve continuar compatível.

## Perguntas abertas

Como a interface vai ler a planilha? As opções a comparar são um backend que usa a API do Google Sheets com conta de serviço de acesso somente leitura, um doGet no Apps Script chamado apenas pelo servidor, ou uma interface servida pelo próprio Apps Script com acesso restrito à minha conta. A última pode exigir uma implantação separada, porque a de gravação aceita acesso de qualquer pessoa.

A interface será só local ou publicada? Se publicada, precisa de autenticação que permita apenas o meu acesso, inclusive nas rotas de dados.

Qual stack usar? Depende do que já existe no repositório.

Quais telas entram na primeira versão? Ponto de partida sugerido: total do mês, gastos por categoria, evolução mensal e lista de compras com filtro por mês, funcionando bem no celular.

## Decidido contra

Gerar o atalho por descrição em linguagem natural ficou de fora, porque o iPhone 11 não é compatível com o recurso. A escolha manual de categoria a cada compra foi apresentada como opção e não foi adotada.
