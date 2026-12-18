(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = Frete.esc, rs = Frete.rs, app = $("#app");
  var S = { tab: "hoje", fid: null, cid: null, form: null, ym: Frete.hoje().slice(0, 7), toastT: null };

  function k(v) { return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function toast(m) { var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(S.toastT); S.toastT = setTimeout(function () { t.hidden = true; }, 3500); }
  function marca(tab) { $$("#abas button").forEach(function (b) { if (b.dataset.tab === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); }
  function ir(tab) { S.tab = tab; S.fid = S.cid = S.form = null; marca(tab); pinta(); window.scrollTo(0, 0); }
  function topo() { window.scrollTo(0, 0); }
  function pinta() {
    $("#negocio").textContent = Frete.D().cfg.nome || "";
    if (S.form) return telaForm(S.form.id);
    if (S.fid) return telaFrete(Frete.fre(S.fid));
    if (S.cid) return telaCliente(Frete.cli(S.cid));
    ({ hoje: telaHoje, acerto: telaAcerto, mes: telaMes, ajustes: telaAjustes })[S.tab]();
  }
  function tagSt(f) {
    if (f.st === "feito") return f.pago ? '<span class="tag ok">Pago</span>' : '<span class="tag amb">A receber</span>';
    if (f.st === "cancelado") return '<span class="tag">Cancelado</span>';
    if (f.data < Frete.hoje()) return '<span class="tag red">Marcar</span>';
    return "";
  }
  function linhaFre(f, quando) {
    var bt = f.st === "agendado" && f.data <= Frete.hoje() ? '<button type="button" class="mini" data-feito="' + f.id + '" aria-label="Marcar frete de ' + esc(Frete.nomeCli(f)) + ' como entregue">Entregue</button>' : "";
    return '<div class="row"><button type="button" class="item" data-fre="' + f.id + '"><span class="tx"><b>' + esc(Frete.nomeCli(f)) + '</b><small>' + (f.orig ? esc(f.orig) + " → " : "→ ") + esc(f.dest) + '</small><small>' + (quando ? Frete.dataCurta(f.data) + " · " : "") + '<b style="display:inline">' + rs(f.valor) + '</b></small></span>' + (bt ? "" : tagSt(f)) + '</button>' + bt + '</div>';
  }

  /* ---------- Hoje ---------- */
  function telaHoje() {
    var h = Frete.deHoje(), pe = Frete.pendentes(), pr = Frete.proximos(6), m = Frete.mes(Frete.hoje().slice(0, 7)), feitos = h.filter(function (f) { return f.st === "feito"; }).length, vazio = !Frete.D().fretes.length;
    app.innerHTML = '<section class="cards"><div class="num"><b>' + feitos + "/" + h.length + '</b><span>fretes de hoje</span></div><div class="num ' + (Frete.totalReceber() ? "bad" : "") + '"><b>' + k(Frete.totalReceber()) + '</b><span>a receber</span></div><div class="num ok"><b>' + k(m.lucro) + '</b><span>lucro do mês</span></div></section>' +
      '<div class="topo2"><h1>Fretes</h1><button type="button" class="btn primary" data-novofre>Novo frete</button></div>' +
      (pe.length ? '<h2 class="sec bad">Para marcar</h2>' + pe.map(function (f) { return linhaFre(f, true); }).join("") : "") +
      (h.length ? '<h2 class="sec">Hoje</h2>' + h.map(function (f) { return linhaFre(f); }).join("") : (vazio ? "" : '<h2 class="sec">Hoje</h2><div class="vazio"><p>Nenhum frete hoje.</p></div>')) +
      (pr.length ? '<h2 class="sec">Próximos</h2>' + pr.map(function (f) { return linhaFre(f, true); }).join("") : "") +
      (vazio ? '<div class="vazio"><b>Comece lançando um frete</b><p>Anote o cliente, o destino e o valor, ou veja o app com exemplos.</p><div class="bt" style="justify-content:center"><button type="button" class="btn primary" data-novofre>Novo frete</button><button type="button" class="btn" data-demo>Ver com exemplos</button></div></div>' : "");
  }

  /* ---------- Frete ---------- */
  function telaFrete(f) {
    if (!f) { S.fid = null; return pinta(); }
    var c = Frete.cli(f.cli), av = f.st === "agendado" ? Frete.linkAviso(f) : "", ac = "";
    if (f.st === "agendado") ac = '<button type="button" class="btn primary" data-st="feito">Frete entregue</button>' + (av ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(av) + '">Avisar o cliente no WhatsApp</a>' : "");
    else if (f.st === "feito") ac = '<button type="button" class="btn ' + (f.pago ? "" : "primary") + '" data-pago="' + (f.pago ? 0 : 1) + '">' + (f.pago ? "Pago (desfazer)" : "Marcar como pago") + '</button><button type="button" class="btn leve" data-st="agendado">Voltar para agendado</button>';
    else ac = '<button type="button" class="btn" data-st="agendado">Voltar para agendado</button>';
    app.innerHTML = '<div class="bar"><button type="button" class="btn" data-voltar>← Voltar</button></div>' +
      '<section class="bloco cab"><div class="topo2"><h1>' + esc(c ? c.nome : "Cliente") + '</h1>' + tagSt(f) + '</div><p class="rota">' + (f.orig ? esc(f.orig) + " → " : "→ ") + '<b>' + esc(f.dest) + '</b></p><p>' + Frete.dataCurta(f.data) + ' (' + Frete.dataBr(f.data) + ')</p><p class="sal">' + rs(f.valor) + '</p>' + (f.km ? '<p>' + f.km + ' km · ' + rs(f.valor / f.km) + ' por km</p>' : '') + (f.obs ? '<p>' + esc(f.obs) + '</p>' : '') + '<button type="button" class="btn leve" style="margin-top:10px" data-edfre>Editar frete</button></section>' +
      '<div class="acoes">' + ac + '</div>' +
      '<div class="acoes" style="margin-top:12px">' + (f.st !== "cancelado" ? '<button type="button" class="btn perigo" data-st="cancelado">Cancelar frete</button>' : '') + '<button type="button" class="btn leve perigo" data-delfre>Excluir registro</button></div>';
  }

  /* ---------- Formulário de frete ---------- */
  function telaForm(id) {
    var f = id ? Frete.fre(id) : { orig: "", dest: "", data: Frete.hoje(), valor: "", km: "", obs: "" }, c = id ? Frete.cli(f.cli) : { nome: "", tel: "" };
    app.innerHTML = '<form id="fFre" novalidate autocomplete="off"><div class="bar"><button type="button" class="btn" data-cancel>← Cancelar</button></div><section class="bloco"><h2>' + (id ? "Editar frete" : "Novo frete") + '</h2>' +
      (id ? '<p><b>' + esc(c.nome) + '</b></p>' : '<label>Cliente<input id="f-c" maxlength="60" list="lc" value=""><datalist id="lc">' + Frete.D().clientes.map(function (x) { return '<option value="' + esc(x.nome) + '"></option>'; }).join("") + '</datalist></label><label>WhatsApp do cliente<input id="f-t" inputmode="tel" placeholder="(12) 99999-9999"></label>') +
      '<div class="dupla"><label>Saída<input id="f-o" maxlength="80" value="' + esc(f.orig) + '" placeholder="Ex.: Centro"></label><label>Destino<input id="f-d" maxlength="80" value="' + esc(f.dest) + '" placeholder="Ex.: Vila Rica"></label></div>' +
      '<div class="dupla"><label>Valor (R$)<input id="f-v" inputmode="decimal" value="' + (f.valor ? String(f.valor).replace(".", ",") : "") + '"></label><label>Distância (km)<input id="f-k" inputmode="decimal" value="' + (f.km ? String(f.km).replace(".", ",") : "") + '" placeholder="opcional"></label></div>' +
      '<label>Data<input id="f-dt" type="date" value="' + f.data + '"></label><label>Observações<textarea id="f-ob" rows="2" maxlength="300" placeholder="Ex.: sofá de 3 lugares">' + esc(f.obs) + '</textarea></label><p class="erro" id="erro" role="alert"></p><button class="btn primary block" type="submit">Salvar frete</button></section></form>';
  }

  /* ---------- Acerto ---------- */
  function telaAcerto() {
    var l = Frete.acerto();
    app.innerHTML = '<section class="cards"><div class="num bad"><b>' + k(Frete.totalReceber()) + '</b><span>a receber (' + l.length + ' clientes)</span></div></section><h1 style="margin-bottom:10px">Acerto com clientes</h1>' +
      (l.length ? l.map(function (x) { return '<button type="button" class="item" data-cli="' + x.c.id + '"><span class="tx"><b>' + esc(x.c.nome) + '</b><small>' + x.n + (x.n === 1 ? " frete" : " fretes") + ' em aberto · desde ' + Frete.dataCurta(x.antigo) + '</small></span><b>' + k(x.v) + '</b></button>'; }).join("") : '<div class="vazio"><p>Ninguém está devendo. Todos os fretes entregues foram pagos.</p></div>');
  }
  function telaCliente(c) {
    if (!c) { S.cid = null; return pinta(); }
    var l = Frete.receber(c.id), kc = Frete.linkCobranca(c);
    app.innerHTML = '<div class="bar"><button type="button" class="btn" data-voltar>← Acerto</button></div><section class="bloco cab"><h1>' + esc(c.nome) + '</h1>' + (c.tel ? '<p>' + esc(Frete.maskFone(c.tel)) + '</p>' : '') + '<p class="sal">' + (l.length ? "Deve " + rs(Frete.deve(c.id)) : "Nada em aberto") + '</p></section>' +
      '<div class="acoes">' + (kc ? '<a class="btn primary" target="_blank" rel="noopener" href="' + esc(kc) + '">Cobrar no WhatsApp</a>' : (l.length ? '<form id="fTel" class="bloco" autocomplete="off"><label>WhatsApp do cliente<input id="t-t" inputmode="tel" placeholder="(12) 99999-9999"></label><button class="btn block" type="submit">Salvar número</button></form>' : '')) + (l.length ? '<button type="button" class="btn" data-quitar>Marcar tudo como pago</button>' : '') + '</div>' +
      '<section class="bloco"><h2>Fretes em aberto</h2>' + (l.length ? l.map(function (f) { return '<div class="row"><button type="button" class="item" data-fre="' + f.id + '"><span class="tx"><b>' + esc(f.dest) + '</b><small>' + Frete.dataCurta(f.data) + '</small></span><b>' + rs(f.valor) + '</b></button></div>'; }).join("") : '<p class="dica">Nenhum frete em aberto.</p>') + '</section>';
  }

  /* ---------- Mês ---------- */
  function telaMes() {
    var m = Frete.mes(S.ym), g = Frete.gastosMes(S.ym), h = Frete.hoje();
    app.innerHTML = '<div class="mesnav"><button type="button" class="btn" data-mes="-1" aria-label="Mês anterior">‹</button><b>' + Frete.mesNome(S.ym) + '</b><button type="button" class="btn" data-mes="1" aria-label="Próximo mês">›</button></div>' +
      '<section class="cards"><div class="num"><b>' + k(m.fat) + '</b><span>faturado (' + m.n + ')</span></div><div class="num bad"><b>' + k(m.gas) + '</b><span>gastos</span></div><div class="num ok"><b>' + k(m.lucro) + '</b><span>lucro</span></div></section>' +
      '<section class="bloco"><div class="linha"><span>Recebido</span><b>' + rs(m.rec) + '</b></div><div class="linha"><span>Ainda a receber (do mês)</span><b>' + rs(m.fat - m.rec) + '</b></div>' + (m.km ? '<div class="linha"><span>Rodados</span><b>' + m.km + ' km</b></div><div class="linha"><span>Faturado por km</span><b>' + rs(m.porKm) + '</b></div>' : '') + '</section>' +
      '<section class="bloco"><h2>Lançar gasto</h2><form id="fGas" autocomplete="off"><div class="dupla"><label>Tipo<select id="g-t">' + Frete.TIPOS.map(function (t) { return '<option>' + t + '</option>'; }).join("") + '</select></label><label>Valor (R$)<input id="g-v" inputmode="decimal"></label></div><div class="dupla"><label>Data<input id="g-d" type="date" value="' + h + '"></label><label>Descrição<input id="g-o" maxlength="60" placeholder="opcional"></label></div><p class="erro" id="erro" role="alert"></p><button class="btn block" type="submit">Lançar gasto</button></form></section>' +
      '<section class="bloco"><h2>Gastos do mês</h2>' + (g.length ? '<ul class="its">' + g.map(function (x) { return '<li><span><b>' + esc(x.tipo) + '</b><small>' + Frete.dataBr(x.data) + (x.desc ? " · " + esc(x.desc) : "") + '</small></span><b>' + rs(x.valor) + '</b><button type="button" class="x" data-delgas="' + x.id + '" aria-label="Excluir gasto">×</button></li>'; }).join("") + '</ul>' : '<p class="dica">Nenhum gasto neste mês.</p>') + '</section>';
  }

  function telaAjustes() {
    var c = Frete.D().cfg;
    app.innerHTML = '<section class="bloco"><h2>Seus dados</h2><form id="fCfg" autocomplete="off"><label>Seu nome ou da empresa (assina as mensagens)<input id="c-n" value="' + esc(c.nome) + '" placeholder="Ex.: Zé Fretes"></label><label>WhatsApp<input id="c-t" inputmode="tel" value="' + esc(Frete.maskFone(c.tel)) + '" placeholder="(12) 99999-9999"></label><button class="btn primary block" type="submit">Salvar</button></form></section>' +
      '<section class="bloco"><h2>Dados</h2><div class="grupo"><button type="button" class="btn" data-demo>Carregar exemplos</button><button type="button" class="btn" data-exp>Baixar cópia</button><label class="btn" tabindex="0">Restaurar cópia<input type="file" id="imp" accept="application/json" hidden></label></div><p class="dica">Os dados ficam só neste aparelho. Baixe uma cópia de vez em quando. O app registra o que você lança: ele não emite nota fiscal nem CT-e, não calcula rota e não confirma Pix. O lucro é o faturado menos os gastos lançados.</p></section>';
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, a"); if (!b || b.disabled) return; var d = b.dataset;
    if (d.tab) return ir(d.tab);
    if (d.mes) { S.ym = Frete.addMes(S.ym, parseInt(d.mes, 10)); return pinta(); }
    if (d.novofre !== undefined) { S.form = {}; S.fid = S.cid = null; pinta(); return topo(); }
    if (d.edfre !== undefined) { S.form = { id: S.fid }; pinta(); return topo(); }
    if (d.cancel !== undefined) { S.form = null; return pinta(); }
    if (d.voltar !== undefined) { S.fid = null; if (S.tab !== "acerto") S.cid = null; return pinta(); }
    if (d.fre) { S.fid = d.fre; pinta(); return topo(); }
    if (d.cli) { S.cid = d.cli; pinta(); return topo(); }
    if (d.feito) { Frete.freSt(d.feito, "feito"); pinta(); return toast("Frete marcado como entregue."); }
    if (d.st) { if (d.st === "cancelado" && !confirm("Cancelar este frete?")) return; Frete.freSt(S.fid, d.st); pinta(); return toast(d.st === "feito" ? "Frete marcado como entregue." : d.st === "cancelado" ? "Frete cancelado." : "Frete voltou para agendado."); }
    if (d.pago !== undefined) { Frete.frePago(S.fid, d.pago === "1"); pinta(); return toast(d.pago === "1" ? "Pagamento registrado." : "Pagamento desfeito."); }
    if (d.quitar !== undefined) { Frete.quitar(S.cid); pinta(); return toast("Tudo marcado como pago."); }
    if (d.delgas) { if (confirm("Excluir este gasto?")) { Frete.gasDel(d.delgas); pinta(); toast("Gasto excluído."); } return; }
    if (d.delfre !== undefined) { if (confirm("Excluir o registro deste frete? Não dá para desfazer.")) { Frete.freDel(S.fid); S.fid = null; pinta(); toast("Frete excluído."); } return; }
    if (d.demo !== undefined) { Frete.demo(); toast("Exemplos carregados."); S.tab = "hoje"; marca("hoje"); S.fid = S.cid = S.form = null; return pinta(); }
    if (d.exp !== undefined) { var x = document.createElement("a"); x.href = URL.createObjectURL(new Blob([Frete.exportar()], { type: "application/json" })); x.download = "frete-facil-copia.json"; document.body.appendChild(x); x.click(); setTimeout(function () { URL.revokeObjectURL(x.href); x.remove(); }, 500); }
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault(); var id = e.target.id, er = $("#erro");
    if (id === "fFre") {
      var fid = S.form.id, dd = { cliente: $("#f-c") ? $("#f-c").value : "", tel: $("#f-t") ? $("#f-t").value : "", orig: $("#f-o").value, dest: $("#f-d").value, valor: $("#f-v").value, km: $("#f-k").value, data: $("#f-dt").value, obs: $("#f-ob").value };
      var r = fid ? Frete.freUpd(fid, dd) : Frete.freAdd(dd); if (r.erro) { er.textContent = r.erro; return; }
      S.form = null; if (fid) S.fid = fid; else { S.tab = "hoje"; marca("hoje"); } pinta(); toast("Frete salvo.");
    }
    else if (id === "fGas") { var g = Frete.gasAdd({ tipo: $("#g-t").value, valor: $("#g-v").value, data: $("#g-d").value, desc: $("#g-o").value }); if (g.erro) { er.textContent = g.erro; return; } S.ym = $("#g-d").value.slice(0, 7); pinta(); toast("Gasto lançado."); }
    else if (id === "fTel") { var t = Frete.dig($("#t-t").value); if (t.length < 10) return toast("Digite o número com DDD."); Frete.cliUpd(S.cid, { tel: t }); pinta(); toast("Número salvo."); }
    else if (id === "fCfg") { var c = Frete.D().cfg; c.nome = $("#c-n").value.trim(); c.tel = Frete.dig($("#c-t").value); Frete.salvar(); pinta(); toast("Salvo."); }
  });
  document.addEventListener("input", function (e) { var t = e.target; if (t.id === "f-t" || t.id === "c-t" || t.id === "t-t") t.value = Frete.maskFone(t.value); });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "imp" && t.files[0]) { var r = new FileReader(); r.onload = function () { try { Frete.importar(r.result); toast("Cópia restaurada."); pinta(); } catch (err) { toast("Arquivo inválido."); } }; r.readAsText(t.files[0]); }
  });
  ir("hoje");
})();
