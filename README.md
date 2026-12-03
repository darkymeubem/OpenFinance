# OpenFinance

Interface local, pensada para o celular, que consulta os gastos registrados automaticamente na minha planilha do Google Sheets. A captura continua sendo feita por uma automação do app Atalhos do iPhone, que envia um POST para um App da Web do Google Apps Script. Este repositório não altera essa captura.

## Estado atual

A interface está pronta com dados fictícios, responsiva (celular com barra de navegação inferior; computador com menu lateral e grade de cards) e com tema claro e escuro. Há quatro telas:

- **Resumo**: total do mês, meta mensal, indicadores, evolução de 6 ou 12 meses, categorias (barras ou bolhas), ritmo acumulado do mês, comparação com o mês anterior, maiores estabelecimentos e últimas compras.
- **Histórico**: todas as transações, com busca por estabelecimento (sem acento e sem caixa), filtros de mês e categoria, ordenação e paginação.
- **Economia**: progresso da meta, projeção de fim de mês (só após 5 dias de dados), quanto sobra por dia e alternativas para economizar calculadas a partir dos gastos.

- **Planejar**: gastos futuros (aliança, date, jantar) com valor estimado, data e categoria. A tela soma o planejado ao gasto real do mês, compara com a meta e, se estourar, sugere qual item adiar. Cada item pode ser marcado como pago (sai da conta planejada, porque a compra real passa a vir da planilha), cancelado, reativado ou apagado. Os planos ficam em `data/planos.json`, ignorado pelo Git; `PLANS_FILE` troca o caminho.

As visualizações mudam por parâmetros na URL (`mes`, `meses`, `vista`, `categoria`, `q`, `ordem`, `pagina`), sem JavaScript no cliente. A meta mensal vem de `MONTHLY_BUDGET` (em reais, ex.: `900`) no `.env.local`; sem ela, a meta some e a tela Economia mostra uma dica. A leitura da planilha real ainda não foi implementada: com `DATA_SOURCE=fixtures`, que é o padrão, tudo vem de dados inventados, e a interface exibe o aviso "Dados fictícios".

## Como rodar

Requer Node 20 ou superior.

```bash
npm install
cp .env.example .env.local
npm run dev
```

O servidor sobe em `http://127.0.0.1:3000` e escuta apenas na máquina local. Os comandos de qualidade são `npm run check` (lint, tipos, testes unitários e build) e `npm run test:e2e` (testes ponta a ponta em viewport de iPhone 11). Em ambientes que já têm um Chromium instalado, defina `PW_CHROMIUM_PATH` com o caminho do executável.

## Arquitetura

A lógica de negócio fica em `src/domain` e é pura: tipos, agregações, manipulação de meses no fuso de São Paulo e gerador de dados fictícios determinístico. Valores são guardados em centavos inteiros para evitar erro de ponto flutuante. A interface depende apenas da interface `ExpenseRepository`, em `src/data/repository.ts`, e a variável `DATA_SOURCE` escolhe a implementação. As páginas são componentes de servidor do Next.js, e o navegador recebe HTML já renderizado, sem rotas de dados e sem segredos.

O código do Apps Script está versionado em `apps-script/Codigo.gs`, exatamente como foi entregue, com o token de exemplo. O token real nunca deve entrar no repositório. O contexto original da demanda está em `docs/HANDOFF.md`.

## Segurança

O repositório não deve conter o token de gravação, a URL do App da Web, credenciais do Google nem dados reais de compras. Segredos vão em `.env.local`, que o Git ignora, e o `.gitignore` também bloqueia chaves de conta de serviço, exports em CSV e XLSX e a pasta `data/`. O CI roda sem nenhum segredo e usa só dados fictícios. A interface é local, escuta em `127.0.0.1` e, por isso, não tem login. Se um dia for publicada, será preciso adicionar autenticação que cubra páginas e dados antes de qualquer deploy.

## Próximo passo: leitura da planilha

A decisão é ler a planilha pela API do Google Sheets, a partir do servidor, com uma conta de serviço de escopo somente leitura, com a planilha compartilhada com ela como Leitor. Assim a restrição de leitura é imposta pelo Google e o script de gravação não é tocado. O token de gravação não será reaproveitado para leitura. A leitura usará valores brutos das células, sem depender da formatação.

## Questões abertas

A tabela por categoria da aba Dashboard (célula A3) mostrava só o cabeçalho na última leitura, apesar de haver compras no mês. A hipótese, ainda não confirmada, é que linhas de teste tenham a coluna Mês convertida em data, o que faria o `QUERY` descartar as linhas de texto e explicaria por que o total (`SUMIF`) funciona. A interface calcula tudo a partir da aba Compras e não depende do Dashboard, mas a planilha precisa ser conferida. O mês é gravado no fuso de São Paulo, enquanto o Dashboard usa `TODAY()` no fuso da planilha, o que pode divergir na virada do mês. A causa do erro "conexão de rede foi perdida" no atalho do iPhone também segue sem confirmação.

## Decidido contra

Gerar o atalho por descrição em linguagem natural ficou de fora, porque o iPhone 11 não é compatível com o recurso. A escolha manual de categoria a cada compra foi apresentada e não foi adotada. Para a leitura da planilha, foram descartados um `doGet` no mesmo Apps Script, porque a leitura passaria a depender do script que grava e de uma implantação aberta, e uma interface servida pelo próprio Apps Script, pelas limitações no celular e pela implantação separada. Uma biblioteca de gráficos ficou de fora na primeira versão: as barras são HTML e CSS, acessíveis e sem peso extra no cliente.
