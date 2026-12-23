(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var elModo = $('modo');
  var pMensal = $('panel-mensal');
  var pApp = $('panel-app');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var fig = $('fig');
  var btnCopy = $('btn-copy');
  var lastCopy = '';

  function num(el) {
    if (!el) return NaN;
    var s = String(el.value || '').trim();
    if (!s) return NaN;
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }

  function moeda(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmt(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function tiles(arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  }

  function modoAtual() {
    return (elModo && elModo.value) === 'app' ? 'app' : 'mensal';
  }

  function syncModo() {
    var m = modoAtual();
    if (pMensal) pMensal.hidden = m !== 'mensal';
    if (pApp) pApp.hidden = m !== 'app';
    calc();
  }

  function clearResult(msg) {
    resMain.textContent = '—';
    resSub.textContent = msg;
    resGrid.innerHTML = '';
    lastCopy = '';
    window.CarroVisual.render(fig, null);
    if (window.Kit && Kit.show) Kit.show(null);
  }

  function calc() {
    if (modoAtual() === 'mensal') {
      var fipe = num($('c-fipe'));
      var km = num($('c-km'));
      var kml = num($('c-kml'));
      var preco = num($('c-preco'));
      var fixo = num($('c-fixo'));
      if (!(kml > 0)) kml = 11;
      if (!(preco > 0)) preco = 6.10;
      if (!isFinite(fixo) || fixo < 0) fixo = 0;

      if (!(fipe > 0) || !(km > 0)) {
        clearResult('Informe o valor do carro e quantos km você roda por mês para estimar o custo real.');
        return;
      }

      var litrosMes = km / kml;
      var combMes = litrosMes * preco;
      var deprMes = (fipe * 0.08) / 12; // 8% a.a. média de depreciação
      var totalMes = combMes + fixo + deprMes;
      var totalAno = totalMes * 12;
      var custoKm = totalMes / km;

      resMain.textContent = moeda(totalMes) + '/mês';
      resMain.setAttribute('data-peek-value', resMain.textContent);
      resSub.textContent = 'Custo real de ' + moeda(custoKm) + ' por km rodado · ' + moeda(totalAno) + '/ano';

      resGrid.innerHTML = tiles([
        ['Combustível (' + fmt(litrosMes, 0) + ' L/mês)', moeda(combMes)],
        ['Fixos (seguro/IPVA/manut.)', moeda(fixo)],
        ['Depreciação est. (8% a.a.)', moeda(deprMes)],
        ['Custo por km rodado', moeda(custoKm) + '/km']
      ]);

      lastCopy = 'Carro Claro — Carro de ' + moeda(fipe) + ' rodando ' + fmt(km, 0) + ' km/mês: custo total ' + moeda(totalMes) + '/mês (' + moeda(custoKm) + '/km; combustível ' + moeda(combMes) + ', fixos ' + moeda(fixo) + ', depreciação ' + moeda(deprMes) + ').';

      window.CarroVisual.render(fig, {
        tipo: 'stack',
        titulo: 'Composição do custo mensal (' + moeda(totalMes) + ')',
        segs: [
          { l: 'Combustível', v: combMes, c: '#1D4ED8' },
          { l: 'Fixos', v: fixo, c: '#0F766E' },
          { l: 'Depreciação', v: deprMes, c: '#F59E0B' }
        ],
        rodape: 'Depreciação média de 8% ao ano sobre a FIPE. Sem custo de financiamento.'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'mensal', totalMes: totalMes });
    } else {
      var custoCarro = num($('u-carro'));
      var corrSem = num($('u-corridas'));
      var ticket = num($('u-ticket'));
      var alug = num($('u-alug'));
      if (!isFinite(alug) || alug < 0) alug = 0;

      if (!(custoCarro > 0) || !(corrSem > 0) || !(ticket > 0)) {
        clearResult('Informe o custo mensal do carro, quantas corridas faz por semana e o valor médio.');
        return;
      }

      var corrMes = corrSem * 4.3333;
      var gastoApp = corrMes * ticket + alug;
      var diffMes = custoCarro - gastoApp;
      var diffAno = Math.abs(diffMes) * 12;
      var corrEmpate = Math.max(0, (custoCarro - alug) / ticket);

      var vencedor;
      if (Math.abs(diffMes) < 1) {
        vencedor = 'Empate técnico';
      } else if (diffMes > 0) {
        vencedor = 'App vence (+' + moeda(diffMes) + '/mês)';
      } else {
        vencedor = 'Carro vence (+' + moeda(-diffMes) + '/mês)';
      }

      resMain.textContent = vencedor;
      resMain.setAttribute('data-peek-value', vencedor);
      resSub.textContent = 'App: ' + moeda(gastoApp) + '/mês vs. Carro: ' + moeda(custoCarro) + '/mês · diferença de ' + moeda(diffAno) + '/ano';

      resGrid.innerHTML = tiles([
        ['Gasto mensal com App', moeda(gastoApp) + ' (~' + fmt(corrMes, 0) + ' corridas)'],
        ['Custo mensal do Carro', moeda(custoCarro)],
        ['Diferença em 12 meses', moeda(diffAno) + '/ano'],
        ['Ponto de empate (corridas)', fmt(corrEmpate, 0) + ' corridas/mês']
      ]);

      lastCopy = 'Carro Claro — Carro vs. App: ' + vencedor + ' (App ' + moeda(gastoApp) + '/mês vs. Carro ' + moeda(custoCarro) + '/mês; diferença ' + moeda(diffAno) + '/ano).';

      window.CarroVisual.render(fig, {
        tipo: 'bars',
        titulo: 'Comparativo mensal: Carro próprio vs. App',
        items: [
          { l: 'Carro próprio', v: custoCarro, c: '#1D4ED8', txt: moeda(custoCarro) },
          { l: 'App / Uber', v: gastoApp, c: '#0F766E', txt: moeda(gastoApp) }
        ],
        rodape: 'Considera média de 4,33 semanas por mês' + (alug > 0 ? ' + ' + moeda(alug) + ' de aluguel eventual.' : '.')
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'app', gastoApp: gastoApp, custoCarro: custoCarro });
    }
  }

  function exemplo() {
    if (modoAtual() === 'mensal') {
      $('c-fipe').value = '65.000';
      $('c-km').value = '1.000';
      $('c-kml').value = '11';
      $('c-preco').value = '6,10';
      $('c-fixo').value = '650';
    } else {
      $('u-carro').value = '1.638';
      $('u-corridas').value = '10';
      $('u-ticket').value = '28';
      $('u-alug').value = '0';
    }
    calc();
  }

  function limpar() {
    ['c-fipe', 'c-km', 'u-carro', 'u-corridas', 'u-ticket', 'u-alug'].forEach(function (id) {
      var el = $(id);
      if (el) el.value = '';
    });
    calc();
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      if (!lastCopy) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCopy).then(function () {
          if (window.Kit && Kit.toast) Kit.toast('Resumo copiado');
        });
      }
    });
  }

  if (elModo) {
    elModo.addEventListener('change', syncModo);
    elModo.addEventListener('ct-change', syncModo);
  }
  ['c-fipe', 'c-km', 'c-kml', 'c-preco', 'c-fixo', 'u-carro', 'u-corridas', 'u-ticket', 'u-alug'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
  });

  if ($('btn-ex')) $('btn-ex').addEventListener('click', exemplo);
  if ($('btn-limpar')) $('btn-limpar').addEventListener('click', limpar);

  if (location.hash === '#app' && elModo) elModo.value = 'app';
  syncModo();
})();
