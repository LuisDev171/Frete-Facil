/* Frete Fácil | dados e regras (salvos no navegador). */
var Frete = (function () {
  var K = "frete-facil-v1", D, DIA = 86400000;
  var TIPOS = ["Combustível", "Pedágio", "Manutenção", "Alimentação", "Outros"];
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function novo() { return { cfg: { nome: "", tel: "" }, clientes: [], fretes: [], gastos: [] }; }
  function carregar() { try { var x = JSON.parse(localStorage.getItem(K)); if (x && x.cfg && Array.isArray(x.clientes) && Array.isArray(x.fretes) && Array.isArray(x.gastos)) return x; } catch (e) {} return novo(); }
  function salvar() { try { localStorage.setItem(K, JSON.stringify(D)); return true; } catch (e) { return false; } }
  D = carregar();
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(ts) { var d = new Date(ts); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function hoje() { return iso(Date.now()); }
  function dt(s) { return new Date(s + "T12:00:00"); }
  function addDias(s, n) { return iso(dt(s).getTime() + n * DIA); }
  function difDias(a, b) { return Math.round((dt(b) - dt(a)) / DIA); }
  function valida(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || "") && iso(dt(s)) === s; }
  var SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataCurta(s) { if (!valida(s)) return ""; var d = difDias(hoje(), s); if (d === 0) return "hoje"; if (d === 1) return "amanhã"; if (d === -1) return "ontem"; return SEM[dt(s).getDay()] + " " + s.slice(8) + "/" + s.slice(5, 7); }
  function dataBr(s) { return valida(s) ? s.slice(8) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : ""; }
  function mesNome(ym) { return MES[parseInt(ym.slice(5), 10) - 1] + "/" + ym.slice(0, 4); }
  function addMes(ym, n) { var a = parseInt(ym.slice(0, 4), 10), m = parseInt(ym.slice(5), 10) - 1 + n; a += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return a + "-" + pad(m + 1); }
  function dig(t) { return String(t || "").replace(/\D/g, ""); }
  function maskFone(v) { var d = dig(v).slice(0, 11), o = ""; if (d.length > 0) o = "(" + d.slice(0, 2); if (d.length >= 3) o += ") " + d.slice(2, d.length > 10 ? 7 : 6); var c = d.length > 10 ? 7 : 6; if (d.length > c) o += "-" + d.slice(c); return o; }
  function num(v) { var t = String(v == null ? "" : v).trim(); if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", "."); var n = parseFloat(t); return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0; }
  function rs(v) { return "R$ " + (Math.round(v * 100) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function r2(v) { return Math.round(v * 100) / 100; }
  function cli(id) { return D.clientes.find(function (c) { return c.id === id; }); }
  function fre(id) { return D.fretes.find(function (f) { return f.id === id; }); }
  function nomeCli(f) { var c = cli(f.cli); return c ? c.nome : "Cliente"; }
  function cliPorNome(n) { var t = String(n || "").trim().toLowerCase(); return D.clientes.find(function (c) { return c.nome.toLowerCase() === t; }); }

  function freAdd(d) {
    var n = String(d.cliente || "").trim(), v = num(d.valor);
    if (n.length < 2) return { erro: "Digite o nome do cliente." }; if (!String(d.dest || "").trim()) return { erro: "Digite o destino." }; if (!(v > 0)) return { erro: "Digite o valor do frete." }; if (!valida(d.data)) return { erro: "Escolha a data." };
    var c = cliPorNome(n); if (!c) { c = { id: uid(), nome: n.slice(0, 60), tel: dig(d.tel) }; D.clientes.push(c); } else if (dig(d.tel)) c.tel = dig(d.tel);
    var f = { id: uid(), cli: c.id, orig: String(d.orig || "").trim().slice(0, 80), dest: String(d.dest).trim().slice(0, 80), data: d.data, valor: v, km: num(d.km), st: "agendado", pago: false, obs: String(d.obs || "").trim().slice(0, 300), ts: Date.now() };
    D.fretes.push(f); salvar(); return { frete: f };
  }
  function freUpd(id, d) {
    var f = fre(id), v = num(d.valor); if (!f) return { erro: "Frete não encontrado." };
    if (!String(d.dest || "").trim()) return { erro: "Digite o destino." }; if (!(v > 0)) return { erro: "Digite o valor do frete." }; if (!valida(d.data)) return { erro: "Escolha a data." };
    f.orig = String(d.orig || "").trim().slice(0, 80); f.dest = String(d.dest).trim().slice(0, 80); f.data = d.data; f.valor = v; f.km = num(d.km); f.obs = String(d.obs || "").trim().slice(0, 300); salvar(); return { ok: true };
  }
  function freSt(id, st) { var f = fre(id); if (!f || ["agendado", "feito", "cancelado"].indexOf(st) < 0) return false; f.st = st; if (st !== "feito") f.pago = false; salvar(); return true; }
  function frePago(id, v) { var f = fre(id); if (!f || f.st !== "feito") return false; f.pago = !!v; salvar(); return true; }
  function freDel(id) { D.fretes = D.fretes.filter(function (f) { return f.id !== id; }); salvar(); }
  function cliUpd(id, d) { var c = cli(id); if (!c) return false; c.tel = dig(d.tel); salvar(); return true; }
  function gasAdd(d) { var v = num(d.valor); if (!(v > 0)) return { erro: "Digite o valor do gasto." }; if (!valida(d.data)) return { erro: "Escolha a data." }; var g = { id: uid(), data: d.data, tipo: TIPOS.indexOf(d.tipo) >= 0 ? d.tipo : "Outros", valor: v, desc: String(d.desc || "").trim().slice(0, 60), ts: Date.now() }; D.gastos.push(g); salvar(); return { gasto: g }; }
  function gasDel(id) { D.gastos = D.gastos.filter(function (g) { return g.id !== id; }); salvar(); }
  function ord(l) { return l.sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : a.ts - b.ts; }); }
  function deHoje() { var h = hoje(); return ord(D.fretes.filter(function (f) { return f.data === h && f.st !== "cancelado"; })); }
  function proximos(n) { var h = hoje(); return ord(D.fretes.filter(function (f) { return f.data > h && f.st === "agendado"; })).slice(0, n || 6); }
  function pendentes() { var h = hoje(); return ord(D.fretes.filter(function (f) { return f.data < h && f.st === "agendado"; })); }
  function receber(cid) { return D.fretes.filter(function (f) { return f.cli === cid && f.st === "feito" && !f.pago; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; }); }
  function deve(cid) { var s = 0; receber(cid).forEach(function (f) { s += f.valor; }); return r2(s); }
  function acerto() { return D.clientes.map(function (c) { var l = receber(c.id); return { c: c, v: deve(c.id), n: l.length, antigo: l.length ? l[0].data : "" }; }).filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; }); }
  function totalReceber() { var s = 0; acerto().forEach(function (x) { s += x.v; }); return r2(s); }
  function quitar(cid) { receber(cid).forEach(function (f) { f.pago = true; }); salvar(); }
  function mes(ym) {
    var fat = 0, rec = 0, km = 0, n = 0, gas = 0;
    D.fretes.forEach(function (f) { if (f.st === "feito" && f.data.slice(0, 7) === ym) { fat += f.valor; km += f.km; n++; if (f.pago) rec += f.valor; } });
    D.gastos.forEach(function (g) { if (g.data.slice(0, 7) === ym) gas += g.valor; });
    return { fat: r2(fat), rec: r2(rec), gas: r2(gas), lucro: r2(fat - gas), n: n, km: r2(km), porKm: km > 0 ? r2(fat / km) : 0 };
  }
  function gastosMes(ym) { return D.gastos.filter(function (g) { return g.data.slice(0, 7) === ym; }).sort(function (a, b) { return a.data < b.data ? 1 : a.data > b.data ? -1 : b.ts - a.ts; }); }
  function wa(c, t) { var n = dig(c.tel); if (!n) return ""; if (n.length <= 11) n = "55" + n; return "https://wa.me/" + n + "?text=" + encodeURIComponent(t); }
  function assin() { return D.cfg.nome ? "\n" + D.cfg.nome : ""; }
  function pn(c) { return c.nome.split(" ")[0]; }
  function linkAviso(f) { var c = cli(f.cli); if (!c) return ""; return wa(c, "Olá, " + pn(c) + "! Seu frete está agendado para " + dataCurta(f.data) + " (" + dataBr(f.data) + ")" + (f.orig ? ", saindo de " + f.orig : "") + " com destino a " + f.dest + ". Valor combinado: " + rs(f.valor) + "." + assin()); }
  function linkCobranca(c) { var l = receber(c.id); if (!l.length) return ""; var t = l.map(function (f) { return dataBr(f.data).slice(0, 5) + " - " + f.dest + ": " + rs(f.valor); }); return wa(c, "Olá, " + pn(c) + "! Segue o acerto dos fretes em aberto:\n" + t.join("\n") + "\n\nTotal: " + rs(deve(c.id)) + "\nQualquer dúvida é só falar. Obrigado!" + assin()); }
  function demo() {
    D.cfg.nome = D.cfg.nome || "Zé Fretes"; D.cfg.tel = D.cfg.tel || "12992498702";
    var h = hoje(), ym = h.slice(0, 7);
    function C(n, t) { var c = { id: uid(), nome: n, tel: t }; D.clientes.push(c); return c; }
    var a = C("Loja Casa & Cia", "12991110071"), b = C("Mercado São Pedro", "12991110072"), c = C("Dona Helena", "12991110073"), d = C("Construtora Alfa", "12991110074"), e = C("Pizzaria Napoli", "12991110075");
    function F(cl, dias, orig, dest, v, km, st, pago, obs) { D.fretes.push({ id: uid(), cli: cl.id, orig: orig, dest: dest, data: addDias(h, dias), valor: v, km: km, st: st, pago: !!pago, obs: obs || "", ts: Date.now() + D.fretes.length }); }
    F(a, -9, "Centro", "Jardim das Flores", 120, 14, "feito", true); F(a, -3, "Centro", "Vila Rica", 95, 9, "feito", false); F(a, 0, "Centro", "Bairro Alto", 140, 18, "feito", false, "Sofá de 3 lugares");
    F(b, -6, "CEASA", "Mercado São Pedro", 260, 32, "feito", true); F(b, -1, "CEASA", "Mercado São Pedro", 260, 32, "feito", false); F(b, 0, "CEASA", "Mercado São Pedro", 260, 32, "agendado", false);
    F(c, -2, "Rua das Acácias", "Chácara Boa Vista", 180, 24, "feito", false, "Mudança pequena"); F(c, 1, "Chácara Boa Vista", "Rua das Acácias", 180, 24, "agendado", false);
    F(d, -12, "Depósito", "Obra Residencial Sul", 350, 40, "feito", true, "Areia e brita"); F(d, 0, "Depósito", "Obra Residencial Sul", 350, 40, "agendado", false); F(d, 3, "Depósito", "Obra Residencial Sul", 350, 40, "agendado", false);
    F(e, -4, "Fornecedor", "Pizzaria Napoli", 70, 8, "feito", true); F(e, -1, "Fornecedor", "Pizzaria Napoli", 70, 8, "agendado", false);
    function G(dias, tipo, v, desc) { D.gastos.push({ id: uid(), data: addDias(h, dias), tipo: tipo, valor: v, desc: desc, ts: Date.now() + D.gastos.length }); }
    G(-10, "Combustível", 210, "Diesel"); G(-5, "Combustível", 190, "Diesel"); G(-4, "Pedágio", 42, ""); G(-2, "Manutenção", 180, "Troca de óleo"); G(0, "Alimentação", 28, "Almoço");
    salvar();
  }
  return { D: function () { return D; }, TIPOS: TIPOS, salvar: salvar, esc: esc, hoje: hoje, addDias: addDias, addMes: addMes, dataCurta: dataCurta, dataBr: dataBr, mesNome: mesNome, valida: valida, dig: dig, maskFone: maskFone, num: num, rs: rs, cli: cli, fre: fre, nomeCli: nomeCli, freAdd: freAdd, freUpd: freUpd, freSt: freSt, frePago: frePago, freDel: freDel, cliUpd: cliUpd, gasAdd: gasAdd, gasDel: gasDel, deHoje: deHoje, proximos: proximos, pendentes: pendentes, receber: receber, deve: deve, acerto: acerto, totalReceber: totalReceber, quitar: quitar, mes: mes, gastosMes: gastosMes, linkAviso: linkAviso, linkCobranca: linkCobranca, demo: demo,
    exportar: function () { return JSON.stringify(D); },
    importar: function (t) { var x = JSON.parse(t); if (!x || !x.cfg || !Array.isArray(x.clientes) || !Array.isArray(x.fretes) || !Array.isArray(x.gastos)) throw new Error("arquivo inválido"); D = x; salvar(); } };
})();
