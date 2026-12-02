const TOKEN = 'TROQUE_POR_UMA_SENHA_LONGA';

const CATEGORIAS = {
  'Alimentação': ['ifood', 'restaurante', 'lanche', 'burger', 'padaria', 'cafe'],
  'Mercado': ['mercado', 'atacad', 'carrefour', 'pao de acucar'],
  'Transporte': ['uber', '99', 'posto', 'combustivel'],
  'Saúde': ['farmacia', 'drogaria', 'drogasil']
};

// Rode uma vez pelo editor. Não apaga compras já registradas.
function setup() {
  const ss = SpreadsheetApp.getActive();
  const dados = ss.getSheetByName('Compras') || ss.insertSheet('Compras');
  if (dados.getLastRow() === 0) {
    dados.appendRow(['Data', 'Mês', 'Estabelecimento', 'Valor', 'Categoria', 'Cartão']);
    dados.setFrozenRows(1);
  }
  dados.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm');
  dados.getRange('B2:B').setNumberFormat('@');
  dados.getRange('D2:D').setNumberFormat('R$ #,##0.00');

  const dash = ss.getSheetByName('Dashboard') || ss.insertSheet('Dashboard');
  dash.clear();
  dash.getCharts().forEach(c => dash.removeChart(c));
  dash.getRange('A1').setValue('Total do mês');
  dash.getRange('B1')
    .setFormula('=SUMIF(Compras!B:B; TEXT(TODAY(); "yyyy-mm"); Compras!D:D)')
    .setNumberFormat('R$ #,##0.00');
  dash.getRange('A3').setFormula(
    '=QUERY(Compras!A:F; "select E, sum(D) where B = \'"&TEXT(TODAY();"yyyy-mm")&"\' group by E label E \'Categoria\', sum(D) \'Total\'"; 1)');
  dash.getRange('D3').setFormula(
    '=QUERY(Compras!A:F; "select B, sum(D) where B is not null group by B order by B label B \'Mês\', sum(D) \'Total\'"; 1)');

  const grafico = (tipo, faixa, titulo, linha) => dash.insertChart(
    dash.newChart().setChartType(tipo).addRange(dash.getRange(faixa))
      .setNumHeaders(1).setOption('title', titulo)
      .setPosition(linha, 7, 0, 0).build());
  grafico(Charts.ChartType.PIE, 'A3:B12', 'Mês atual por categoria', 1);
  grafico(Charts.ChartType.COLUMN, 'D3:E40', 'Gasto por mês', 20);
}

function parseValor(v) {
  const s = String(v).replace(/[^\d.,-]/g, '');
  const m = s.match(/[.,](\d{1,2})$/);
  const inteiro = (m ? s.slice(0, m.index) : s).replace(/[.,]/g, '');
  const n = Number(inteiro + (m ? '.' + m[1] : ''));
  return inteiro === '' || isNaN(n) ? null : n;
}

function categorizar(nome) {
  const n = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const achou = Object.keys(CATEGORIAS)
    .find(c => CATEGORIAS[c].some(p => n.includes(p)));
  return achou || 'Outros';
}

// Impede que um texto recebido vire fórmula na planilha.
const texto = v => String(v || '').replace(/^[=+\-@]/, "'$&");

const responder = msg => ContentService.createTextOutput(msg);

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.token !== TOKEN) return responder('token inválido');
  const valor = parseValor(body.valor);
  if (valor === null) return responder('valor inválido: ' + body.valor);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const agora = new Date();
    const loja = String(body.estabelecimento || 'Desconhecido');
    SpreadsheetApp.getActive().getSheetByName('Compras').appendRow([
      agora,
      Utilities.formatDate(agora, 'America/Sao_Paulo', 'yyyy-MM'),
      texto(loja), valor, categorizar(loja), texto(body.cartao)
    ]);
  } finally {
    lock.releaseLock();
  }
  return responder('ok: ' + valor);
}
