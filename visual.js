(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  window.CarroVisual = {
    render: function (el, data) {
      if (!el) return;
      if (!data) {
        el.innerHTML = '<svg viewBox="0 0 420 124" role="img" aria-label="Resumo visual do custo do carro">' +
          '<rect x="16" y="16" width="388" height="92" rx="10" fill="#EFF6FF" stroke="#93C5FD" stroke-dasharray="5 4"/>' +
          '<text x="210" y="66" text-anchor="middle" font-size="13" fill="#1E40AF" font-family="Inter,sans-serif">Preencha os campos para ver a divisão mensal do custo do carro</text>' +
          '</svg>';
        return;
      }
      if (data.tipo === 'stack') {
        var segs = data.segs || [];
        var total = 0;
        for (var i = 0; i < segs.length; i++) total += Math.max(0, segs[i].v || 0);
        if (!(total > 0)) total = 1;
        var x0 = 20, y0 = 40, w = 380, h = 28, cx = x0, bars = '', leg = '', lx = 20;
        for (var j = 0; j < segs.length; j++) {
          var s = segs[j];
          var sw = (Math.max(0, s.v || 0) / total) * w;
          if (sw > 0.5) {
            bars += '<rect x="' + cx.toFixed(1) + '" y="' + y0 + '" width="' + sw.toFixed(1) + '" height="' + h + '" rx="4" fill="' + s.c + '"/>';
            cx += sw;
          }
          leg += '<rect x="' + lx + '" y="82" width="10" height="10" rx="2" fill="' + s.c + '"/>' +
            '<text x="' + (lx + 15) + '" y="91" font-size="11" fill="#334155" font-family="Inter,sans-serif">' + esc(s.l) + '</text>';
          lx += 128;
        }
        el.innerHTML = '<svg viewBox="0 0 420 122" role="img" aria-label="' + esc(data.titulo) + '">' +
          '<text x="20" y="24" font-size="12.5" font-weight="600" fill="#0F172A" font-family="Inter,sans-serif">' + esc(data.titulo) + '</text>' +
          '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="6" fill="#E2E8F0"/>' +
          bars + leg +
          '<text x="20" y="112" font-size="11" fill="#64748B" font-family="Inter,sans-serif">' + esc(data.rodape || '') + '</text>' +
          '</svg>';
      } else {
        var items = data.items || [];
        var maxV = 1;
        for (var k = 0; k < items.length; k++) if (items[k].v > maxV) maxV = items[k].v;
        var rows = '';
        for (var m = 0; m < items.length; m++) {
          var it = items[m];
          var y = 36 + m * 32;
          var bw = Math.max(8, (Math.max(0, it.v) / maxV) * 200);
          rows += '<text x="18" y="' + (y + 14) + '" font-size="11.5" font-weight="600" fill="#0F172A" font-family="Inter,sans-serif">' + esc(it.l) + '</text>' +
            '<rect x="114" y="' + y + '" width="200" height="20" rx="5" fill="#E2E8F0"/>' +
            '<rect x="114" y="' + y + '" width="' + bw.toFixed(1) + '" height="20" rx="5" fill="' + it.c + '"/>' +
            '<text x="322" y="' + (y + 14) + '" font-size="11.5" font-weight="700" fill="#0F172A" font-family="Space Grotesk,Inter,sans-serif">' + esc(it.txt) + '</text>';
        }
        el.innerHTML = '<svg viewBox="0 0 420 124" role="img" aria-label="' + esc(data.titulo) + '">' +
          '<text x="18" y="20" font-size="12.5" font-weight="600" fill="#0F172A" font-family="Inter,sans-serif">' + esc(data.titulo) + '</text>' +
          rows +
          '<text x="18" y="114" font-size="11" fill="#64748B" font-family="Inter,sans-serif">' + esc(data.rodape || '') + '</text>' +
          '</svg>';
      }
    }
  };
})();
