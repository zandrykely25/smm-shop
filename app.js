(function () {
  const API_URL = ["https:/", "smm-shop.juvinabdolin82.workers.dev"].join("/");

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const s1 = el("script");
  s1.src = "https://" + "cdn." + "tailwindcss" + ".com";
  document.head.appendChild(s1);

  const l1 = el("link");
  l1.rel = "stylesheet";
  l1.href = "https://" + "cdnjs." + "cloudflare" + ".com/ajax/libs/font-awesome/6.5.0/css/all.min.css";
  document.head.appendChild(l1);

  const st = el("style", "", "body{background:#0b0e14;color:#e2e8f0;font-family:system-ui,sans-serif;margin:0}.card{background:#131822;border:1px solid #1e2636}.inp{background:#0b0e14;border:1px solid #263044;color:#fff}.inp:focus{border-color:#10b981;outline:none}.btn-g{background:linear-gradient(135deg,#10b981,#059669)}");
  document.head.appendChild(st);

  let cfg = {}, services = [], curr = "AR", pay = "USDT_BEP20";
  document.body.className = "min-h-screen flex flex-col";

  const header = el("header", "bg-[#131822] border-b border-[#1e2636] sticky top-0 z-40");
  const hWrap = el("div", "max-w-6xl mx-auto px-4 h-16 flex items-center justify-between");
  const hLeft = el("div", "flex items-center gap-3");
  const menuBtn = el("button", "md:hidden text-gray-300 text-xl p-2");
  menuBtn.appendChild(el("i", "fas fa-bars"));
  const logoWrap = el("div", "flex items-center gap-2");
  const logoIcon = el("div", "w-9 h-9 rounded-lg btn-g flex items-center justify-center font-bold text-white");
  logoIcon.appendChild(el("i", "fas fa-bolt"));
  const siteTitle = el("span", "font-extrabold text-lg text-white", "PRM MADAGASCAR");
  logoWrap.append(logoIcon, siteTitle);
  hLeft.append(menuBtn, logoWrap);

  const currBtn = el("button", "bg-[#10b981]/15 border border-[#10b981]/40 text-[#10b981] px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-2");
  currBtn.appendChild(el("i", "fas fa-coins"));
  const currLbl = el("span", "", "Devise : Ar");
  currBtn.appendChild(currLbl);
  hWrap.append(hLeft, currBtn);
  header.appendChild(hWrap);
  document.body.appendChild(header);

  const container = el("div", "max-w-6xl mx-auto w-full flex-1 flex flex-col md:flex-row gap-6 p-4");
  const sidebar = el("aside", "hidden md:block w-full md:w-64 shrink-0");
  const navCard = el("div", "card rounded-2xl p-3 space-y-1 sticky top-20");

  const tabs = [
    { id: "order", icon: "fas fa-cart-plus", label: "Nouvelle commande" },
    { id: "track", icon: "fas fa-search-location", label: "Suivi commande" },
    { id: "services", icon: "fas fa-list-ul", label: "Liste des services" },
    { id: "terms", icon: "fas fa-shield-alt", label: "Conditions & Aide" }
  ];
  const navBtns = {};
  tabs.forEach((t, i) => {
    const b = el("button", i === 0 ? "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium bg-[#10b981]/15 text-[#10b981]" : "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium text-gray-300 hover:bg-white/5");
    b.append(el("i", t.icon + " w-5"), document.createTextNode(" " + t.label));
    b.onclick = () => showTab(t.id);
    navBtns[t.id] = b;
    navCard.appendChild(b);
  });
  sidebar.appendChild(navCard);

  const main = el("main", "flex-1 space-y-6");
  const secOrder = el("section", "space-y-5");
  const stats = el("div", "grid grid-cols-2 sm:grid-cols-3 gap-3");
  const rateBadge = el("div", "font-bold text-sm", "1 USDT = 4 900 Ar");

  function makeStat(icon, color, title, valEl) {
    const c = el("div", "card rounded-xl p-4 flex items-center gap-3");
    const ic = el("div", "w-10 h-10 rounded-lg bg-" + color + "-500/15 text-" + color + "-400 flex items-center justify-center");
    ic.appendChild(el("i", icon));
    const tx = el("div");
    tx.append(el("div", "text-xs text-gray-400", title), valEl);
    c.append(ic, tx);
    return c;
  }
  stats.append(
    makeStat("fas fa-rocket", "emerald", "Livraison", el("div", "font-bold text-sm", "Ultra Rapide")),
    makeStat("fas fa-exchange-alt", "blue", "Taux du jour", rateBadge),
    makeStat("fas fa-lock", "amber", "Paiement", el("div", "font-bold text-sm", "Crypto & M-Money"))
  );

  const formCard = el("div", "card rounded-2xl p-5 sm:p-6 space-y-4");
  const fTitle = el("h1", "text-xl font-bold text-white");
  fTitle.append(el("i", "fas fa-shopping-bag text-[#10b981] mr-2"), document.createTextNode("Passer une commande"));
  const loader = el("div", "text-center py-8 text-gray-400");
  loader.append(el("i", "fas fa-spinner fa-spin text-2xl text-[#10b981] mb-2"), el("p", "", "Chargement des services..."));

  const form = el("form", "hidden space-y-4");
  const catSel = el("select", "inp w-full rounded-xl p-3 text-sm");
  const srvSel = el("select", "inp w-full rounded-xl p-3 text-sm");
  const srvInfo = el("div", "mt-2 p-3 rounded-xl bg-[#0b0e14] border border-[#1e2636] text-xs text-gray-300 flex flex-wrap gap-3");
  const linkInp = el("input", "inp w-full rounded-xl p-3 text-sm");
  linkInp.type = "url"; linkInp.required = true; linkInp.placeholder = "https://...";
  const qtyInp = el("input", "inp w-full rounded-xl p-3 text-sm");
  qtyInp.type = "number"; qtyInp.required = true;
  const qtyLim = el("p", "text-xs text-gray-500 mt-1");
  const totMain = el("span", "text-lg font-extrabold text-[#10b981]", "0 Ar");
  const totAlt = el("span", "text-xs text-gray-400", "0.00 USDT");

  function field(lbl, child, extra) {
    const d = el("div");
    d.append(el("label", "block text-sm text-gray-400 mb-1", lbl), child);
    if (extra) d.appendChild(extra);
    return d;
  }

  const rowQty = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-4");
  const totBox = el("div", "inp w-full rounded-xl p-3 flex items-center justify-between");
  totBox.append(totMain, totAlt);
  rowQty.append(field("4. Quantité", qtyInp, qtyLim), field("Total à payer", totBox));
    const paySec = el("div", "pt-2 border-t border-[#1e2636]");
  paySec.appendChild(el("label", "block text-sm font-semibold text-white mb-2", "5. Mode de paiement"));
  const payGrid = el("div", "grid grid-cols-2 sm:grid-cols-5 gap-2");

  const methods = [
    { id: "USDT_BEP20", icon: "fas fa-coins text-amber-400", name: "USDT BEP20", sub: "Auto" },
    { id: "USDT_TRC20", icon: "fas fa-bolt text-red-400", name: "USDT TRC20", sub: "Auto" },
    { id: "YAS", icon: "fas fa-mobile-alt text-yellow-400", name: "Yas / MVola", sub: "Manuel" },
    { id: "ORANGE", icon: "fas fa-mobile-alt text-orange-400", name: "Orange Money", sub: "Manuel" },
    { id: "AIRTEL", icon: "fas fa-mobile-alt text-red-500", name: "Airtel Money", sub: "Manuel" }
  ];
  const payBtns = {};
  methods.forEach((m, i) => {
    const b = el("button", i === 0 ? "border border-[#10b981] bg-[#10b981]/15 rounded-xl p-2.5 text-center text-xs font-bold" : "border border-[#263044] rounded-xl p-2.5 text-center text-xs font-bold");
    b.type = "button";
    b.append(el("i", m.icon + " block text-base mb-1"), document.createTextNode(m.name), el("div", "text-[10px] text-emerald-400", m.sub));
    b.onclick = () => {
      pay = m.id;
      Object.keys(payBtns).forEach(k => payBtns[k].className = k === pay ? "border border-[#10b981] bg-[#10b981]/15 rounded-xl p-2.5 text-center text-xs font-bold" : "border border-[#263044] rounded-xl p-2.5 text-center text-xs font-bold");
      renderPayBox();
    };
    payBtns[m.id] = b;
    payGrid.appendChild(b);
  });
  paySec.appendChild(payGrid);

  const payBox = el("div", "p-4 rounded-xl bg-[#0b0e14] border border-[#263044] space-y-3");
  let txInp, phoneInp, refInp;
  const subBtn = el("button", "btn-g w-full py-3.5 rounded-xl font-bold text-white shadow-lg", "Valider et lancer la commande");
  subBtn.type = "submit";
  const orderRes = el("div", "hidden p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-sm space-y-2");

  form.append(field("1. Catégorie", catSel), field("2. Service", srvSel, srvInfo), field("3. Lien (Profil, Vidéo, Post)", linkInp), rowQty, paySec, payBox, subBtn);
  formCard.append(fTitle, loader, form, orderRes);
  secOrder.append(stats, formCard);

  const secTrack = el("section", "hidden card rounded-2xl p-6 space-y-4");
  secTrack.appendChild(el("h2", "text-xl font-bold text-white", "Suivre ma commande"));
  const trRow = el("div", "flex gap-2");
  const trInp = el("input", "inp flex-1 rounded-xl p-3 text-sm uppercase");
  trInp.placeholder = "Ex: CMD-123456";
  const trBtn = el("button", "btn-g px-5 rounded-xl font-bold text-white text-sm", "Vérifier");
  const trRes = el("div", "hidden p-4 rounded-xl bg-[#0b0e14] border border-[#263044] text-sm space-y-2");
  trRow.append(trInp, trBtn);
  secTrack.append(trRow, trRes);

  const secSrv = el("section", "hidden card rounded-2xl p-6 space-y-4");
  const srvHead = el("div", "flex flex-col sm:flex-row sm:items-center justify-between gap-3");
  srvHead.appendChild(el("h2", "text-xl font-bold text-white", "Catalogue des services"));
  const searchInp = el("input", "inp rounded-xl px-3 py-2 text-sm");
  searchInp.placeholder = "Rechercher...";
  srvHead.appendChild(searchInp);
  const srvList = el("div", "space-y-2 max-h-[500px] overflow-y-auto");
  secSrv.append(srvHead, srvList);

  const secTerms = el("section", "hidden card rounded-2xl p-6 space-y-3 text-sm text-gray-300");
  secTerms.append(
    el("h2", "text-xl font-bold text-white", "Règles importantes"),
    el("p", "", "• Votre compte ou page doit être en mode Public avant de commander."),
    el("p", "", "• Ne modifiez pas votre lien pendant le traitement."),
    el("p", "", "• Les paiements USDT (BEP20 / TRC20) sont automatiques via Blockchain."),
    el("p", "", "• Les paiements Mobile Money (Yas, Orange, Airtel) sont validés sous quelques minutes.")
  );

  main.append(secOrder, secTrack, secSrv, secTerms);
  container.append(sidebar, main);
  document.body.appendChild(container);

  const tgBtn = el("a", "fixed bottom-5 right-5 z-50 bg-[#0088cc] text-white px-4 py-3 rounded-full shadow-2xl flex items-center gap-2 font-bold text-sm");
  tgBtn.target = "_blank";
  tgBtn.append(el("i", "fab fa-telegram-plane text-xl"), el("span", "", "Support"));
  document.body.appendChild(tgBtn);
    function showTab(id) {
    [secOrder, secTrack, secSrv, secTerms].forEach(s => s.classList.add("hidden"));
    ({ order: secOrder, track: secTrack, services: secSrv, terms: secTerms })[id].classList.remove("hidden");
    Object.keys(navBtns).forEach(k => navBtns[k].className = k === id ? "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium bg-[#10b981]/15 text-[#10b981]" : "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium text-gray-300 hover:bg-white/5");
    if (window.innerWidth < 768) sidebar.classList.add("hidden");
  }

  menuBtn.onclick = () => sidebar.classList.toggle("hidden");
  currBtn.onclick = () => {
    curr = curr === "AR" ? "USDT" : "AR";
    currLbl.textContent = curr === "AR" ? "Devise : Ar" : "Devise : USDT";
    updatePrice();
    renderSrvList();
  };

  function getSrv() { return services.find(s => String(s.service) === String(srvSel.value)); }
  function getAmounts() {
    const s = getSrv();
    const q = Number(qtyInp.value) || 0;
    if (!s) return { usdt: 0, ar: 0 };
    const usdt = +((q / 1000) * s.rate).toFixed(4);
    return { usdt, ar: Math.ceil(usdt * (cfg.rateAr || 4900)) };
  }

  function renderPayBox() {
    payBox.innerHTML = "";
    const { usdt, ar } = getAmounts();
    txInp = null; phoneInp = null; refInp = null;
    if (pay === "USDT_BEP20" || pay === "USDT_TRC20") {
      const addr = pay === "USDT_BEP20" ? cfg.usdtBep20 : cfg.usdtTrc20;
      const net = pay === "USDT_BEP20" ? "BNB Smart Chain (BEP20)" : "TRON (TRC20)";
      payBox.append(el("div", "text-xs text-emerald-400 font-bold", "Validation 100% automatique via Blockchain"), el("p", "text-xs text-gray-300", "Envoyez " + usdt + " USDT sur " + net + " :"));
      const row = el("div", "flex items-center gap-2 bg-[#131822] p-2.5 rounded-lg border border-[#263044]");
      const cp = el("button", "bg-white/10 px-2.5 py-1 rounded text-xs font-bold", "Copier");
      cp.type = "button"; cp.onclick = () => { navigator.clipboard.writeText(addr); alert("Copié !"); };
      row.append(el("code", "text-xs text-amber-300 break-all flex-1", addr), cp);
      txInp = el("input", "inp w-full rounded-lg p-2.5 text-xs");
      txInp.required = true; txInp.placeholder = "Collez le Transaction ID (TxID / Hash)";
      payBox.append(row, txInp);
    } else {
      const num = pay === "YAS" ? cfg.yasNumber : pay === "ORANGE" ? cfg.orangeNumber : cfg.airtelNumber;
      payBox.append(el("div", "text-xs text-amber-400 font-bold", "Validation rapide par l'administrateur"), el("p", "text-xs text-gray-300", "Transférez " + ar.toLocaleString() + " Ar au numéro " + pay + " :"));
      const row = el("div", "flex items-center gap-2 bg-[#131822] p-2.5 rounded-lg border border-[#263044]");
      const cp = el("button", "bg-white/10 px-2.5 py-1 rounded text-xs font-bold", "Copier");
      cp.type = "button"; cp.onclick = () => { navigator.clipboard.writeText(num); alert("Copié !"); };
      row.append(el("span", "text-sm font-extrabold text-white flex-1", num), cp);
      const grid = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-2");
      phoneInp = el("input", "inp w-full rounded-lg p-2.5 text-xs"); phoneInp.type = "tel"; phoneInp.required = true; phoneInp.placeholder = "Votre numéro (034...)";
      refInp = el("input", "inp w-full rounded-lg p-2.5 text-xs"); refInp.required = true; refInp.placeholder = "Référence SMS";
      grid.append(phoneInp, refInp);
      payBox.append(row, grid);
    }
  }

  function updatePrice() {
    const { usdt, ar } = getAmounts();
    totMain.textContent = curr === "AR" ? ar.toLocaleString() + " Ar" : usdt + " USDT";
    totAlt.textContent = curr === "AR" ? usdt + " USDT" : ar.toLocaleString() + " Ar";
    renderPayBox();
  }

  function onSrvChange() {
    const s = getSrv();
    if (!s) return;
    const minAmt = Math.ceil(((cfg.minOrderUsdt || 0) / s.rate) * 1000);
    const rMin = Math.max(Number(s.min), minAmt || 0);
    qtyInp.min = rMin; qtyInp.max = s.max; qtyInp.value = rMin;
    qtyLim.textContent = "Minimum : " + rMin + " — Maximum : " + s.max;
    srvInfo.textContent = "ID #" + s.service + " | Tarif : " + s.rateAr.toLocaleString() + " Ar (" + s.rate + " USDT) / 1000";
    updatePrice();
  }

  function onCatChange() {
    srvSel.innerHTML = "";
    services.filter(s => s.category === catSel.value).forEach(s => {
      const o = el("option", "", "[" + s.service + "] " + s.name); o.value = s.service; srvSel.appendChild(o);
    });
    onSrvChange();
  }

  function renderSrvList() {
    srvList.innerHTML = "";
    const q = (searchInp.value || "").toLowerCase();
    services.filter(s => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || String(s.service).includes(q)).slice(0, 120).forEach(s => {
      const item = el("div", "p-3 rounded-xl bg-[#0b0e14] border border-[#1e2636] flex justify-between items-center text-xs");
      const left = el("div");
      left.append(el("div", "font-bold text-white", "#" + s.service + " - " + s.name), el("div", "text-gray-500", s.category + " | Min: " + s.min + " Max: " + s.max));
      item.append(left, el("div", "font-bold text-emerald-400 shrink-0 ml-2", curr === "AR" ? s.rateAr.toLocaleString() + " Ar" : s.rate + " USDT"));
      srvList.appendChild(item);
    });
  }

  catSel.onchange = onCatChange; srvSel.onchange = onSrvChange; qtyInp.oninput = updatePrice; searchInp.oninput = renderSrvList;
    form.onsubmit = async (e) => {
    e.preventDefault();
    const s = getSrv();
    const { usdt, ar } = getAmounts();
    if (usdt < (cfg.minOrderUsdt || 0)) return alert("Minimum requis : " + cfg.minOrderUsdt + " USDT");
    subBtn.disabled = true; subBtn.textContent = "Traitement en cours...";
    try {
      const res = await fetch(API_URL + "/api/order", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service: s.service, serviceName: s.name, link: linkInp.value.trim(), quantity: Number(qtyInp.value), amountUsdt: usdt, amountAr: ar, method: pay, txid: txInp ? txInp.value : "", phone: phoneInp ? phoneInp.value : "", ref: refInp ? refInp.value : "" })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      orderRes.classList.remove("hidden");
      orderRes.textContent = "Commande enregistrée ! Numéro de suivi : " + data.orderId + (data.prmOrder ? " (Livraison lancée automatiquement)" : " (En attente de validation Mobile Money)");
    } catch (err) { alert("Erreur : " + err.message); }
    finally { subBtn.disabled = false; subBtn.textContent = "Valider et lancer la commande"; }
  };

  trBtn.onclick = async () => {
    const id = trInp.value.trim().toUpperCase();
    if (!id) return;
    trRes.classList.remove("hidden"); trRes.textContent = "Recherche...";
    try {
      const res = await fetch(API_URL + "/api/status?id=" + encodeURIComponent(id));
      const o = await res.json();
      if (!res.ok) throw new Error(o.error);
      const st = o.status === "APPROVED" ? "Approuvée (" + (o.prmStatus && o.prmStatus.status ? o.prmStatus.status : "En cours") + ")" : o.status === "REJECTED" ? "Rejetée : " + o.rejectReason : "En attente de vérification";
      trRes.textContent = "Commande : " + o.id + " | Service : " + o.serviceName + " (" + o.quantity + ") | Statut : " + st;
    } catch (e) { trRes.textContent = e.message; }
  };

  async function init() {
    try {
      const res = await fetch(API_URL + "/api/shop");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      cfg = data.config; services = data.services || [];
      siteTitle.textContent = cfg.siteName || "PRM MADAGASCAR";
      rateBadge.textContent = "1 USDT = " + Number(cfg.rateAr).toLocaleString() + " Ar";
      tgBtn.href = cfg.telegramUrl || ["https:/", "t.me"].join("/");
      [...new Set(services.map(s => s.category))].forEach(c => { const o = el("option", "", c); o.value = c; catSel.appendChild(o); });
      loader.classList.add("hidden"); form.classList.remove("hidden");
      onCatChange(); renderSrvList();
    } catch (e) { loader.textContent = "Erreur : " + e.message; }
  }
  init();
})();
