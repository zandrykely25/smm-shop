(function () {
  const API_URL = ["https:/", "smm-shop.juvinabdolin82.workers.dev"].join("/");
  const FB_CFG = {
    apiKey: "AIzaSyCLfZRl" + "rNZxTFFeGggLIoHQJ0L",
    authDomain: "prm-madagascar" + ".firebaseapp" + ".com",
    projectId: "prm-madagascar"
  };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const s1 = el("script"); s1.src = "https://" + "cdn." + "tailwindcss" + ".com"; document.head.appendChild(s1);
  const l1 = el("link"); l1.rel = "stylesheet"; l1.href = "https://" + "cdnjs." + "cloudflare" + ".com/ajax/libs/font-awesome/6.5.0/css/all.min.css"; document.head.appendChild(l1);
  const st = el("style", "", "body{background:#0b0e14;color:#e2e8f0;font-family:system-ui,sans-serif;margin:0}.card{background:#131822;border:1px solid #1e2636}.inp{background:#0b0e14;border:1px solid #263044;color:#fff}.inp:focus{border-color:#10b981;outline:none}.btn-g{background:linear-gradient(135deg,#10b981,#059669)}");
  document.head.appendChild(st);

  let cfg = {}, services = [], curr = "AR", pay = "USDT_BEP20", fbAuth = null, curUser = null, userData = { balanceUsdt: 0, orders: [], deposits: [] }, recaptcha = null, confirmResult = null;
  document.body.className = "min-h-screen flex flex-col";

  // 1. ÉCRAN D'ACCUEIL : CONNEXION / INSCRIPTION EN PREMIER
  const authScreen = el("div", "min-h-screen flex items-center justify-center p-4");
  const authCard = el("div", "card rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl");
  const brandHead = el("div", "text-center space-y-1");
  const brandIcon = el("div", "w-12 h-12 rounded-xl btn-g mx-auto flex items-center justify-center text-white text-xl font-bold");
  brandIcon.appendChild(el("i", "fas fa-bolt"));
  const authTitle = el("h1", "text-xl font-extrabold text-white pt-2", "PRM MADAGASCAR");
  brandHead.append(brandIcon, authTitle, el("p", "text-xs text-gray-400", "Connectez-vous ou créez un compte pour accéder au panel"));

  const gBtn = el("button", "w-full bg-white text-gray-900 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow");
  gBtn.append(el("i", "fab fa-google text-red-500"), document.createTextNode("Continuer avec Google"));

  const mailInp = el("input", "inp w-full rounded-xl p-3 text-sm"); mailInp.type = "email"; mailInp.placeholder = "Adresse e-mail";
  const passInp = el("input", "inp w-full rounded-xl p-3 text-sm"); passInp.type = "password"; passInp.placeholder = "Mot de passe (Majuscule, chiffre, symbole...)";
  const mailRow = el("div", "grid grid-cols-2 gap-2");
  const loginMailBtn = el("button", "btn-g py-3 rounded-xl font-bold text-xs text-white", "Se connecter");
  const regMailBtn = el("button", "bg-blue-600 py-3 rounded-xl font-bold text-xs text-white", "S'inscrire");
  mailRow.append(loginMailBtn, regMailBtn);

  const phoneBox = el("div", "pt-3 border-t border-[#1e2636] space-y-2");
  const phInp = el("input", "inp w-full rounded-xl p-3 text-sm"); phInp.type = "tel"; phInp.placeholder = "Numéro téléphone (+26134...)";
  const sendSmsBtn = el("button", "w-full bg-amber-600 py-2.5 rounded-xl font-bold text-xs text-white", "Recevoir code SMS");
  const codeInp = el("input", "hidden inp w-full rounded-xl p-3 text-sm"); codeInp.placeholder = "Code SMS à 6 chiffres";
  const verSmsBtn = el("button", "hidden w-full btn-g py-2.5 rounded-xl font-bold text-xs text-white", "Valider le code SMS");
  const recDiv = el("div"); recDiv.id = "recaptcha-box";
  phoneBox.append(el("div", "text-xs text-gray-400", "Ou connexion rapide par téléphone :"), phInp, sendSmsBtn, codeInp, verSmsBtn, recDiv);

  authCard.append(brandHead, gBtn, el("div", "text-center text-xs text-gray-500", "— OU PAR E-MAIL —"), mailInp, passInp, mailRow, phoneBox);
  authScreen.appendChild(authCard);
  document.body.appendChild(authScreen);

  // 2. APPLICATION PRINCIPALE (CACHÉE TANT QUE NON CONNECTÉ)
  const appWrap = el("div", "hidden min-h-screen flex flex-col");
  const header = el("header", "bg-[#131822] border-b border-[#1e2636] sticky top-0 z-40");
  const hWrap = el("div", "max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2");
  const hLeft = el("div", "flex items-center gap-2");
  const menuBtn = el("button", "md:hidden text-gray-300 text-xl p-2"); menuBtn.appendChild(el("i", "fas fa-bars"));
  const siteTitle = el("span", "font-extrabold text-base sm:text-lg text-white", "PRM MADAGASCAR");
  hLeft.append(menuBtn, siteTitle);

  const hRight = el("div", "flex items-center gap-2");
  const balBadge = el("button", "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 px-3 py-1.5 rounded-lg text-xs font-extrabold", "Solde : 0 Ar");
  const currBtn = el("button", "bg-white/5 border border-[#263044] text-gray-200 px-2.5 py-1.5 rounded-lg text-xs font-bold", "Ar / USDT");
  const logoutBtn = el("button", "bg-red-500/20 text-red-400 px-2.5 py-1.5 rounded-lg text-xs font-bold", "Quitter");
  hRight.append(balBadge, currBtn, logoutBtn);
  hWrap.append(hLeft, hRight);
  header.appendChild(hWrap);
  appWrap.appendChild(header);
    const container = el("div", "max-w-6xl mx-auto w-full flex-1 flex flex-col md:flex-row gap-6 p-4");
  const sidebar = el("aside", "hidden md:block w-full md:w-64 shrink-0");
  const navCard = el("div", "card rounded-2xl p-3 space-y-1 sticky top-20");

  const tabs = [
    { id: "order", icon: "fas fa-cart-plus", label: "Nouvelle commande" },
    { id: "deposit", icon: "fas fa-wallet", label: "Recharger mon solde" },
    { id: "history", icon: "fas fa-history", label: "Mes commandes" },
    { id: "services", icon: "fas fa-list-ul", label: "Liste des services" }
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

  function makeBackBtn(targetTab, label) {
    const b = el("button", "inline-flex items-center gap-2 text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg mb-2");
    b.type = "button";
    b.append(el("i", "fas fa-arrow-left"), document.createTextNode(" " + (label || "Retour aux commandes")));
    b.onclick = () => showTab(targetTab || "order");
    return b;
  }

  // TAB 1: ORDER
  const secOrder = el("section", "card rounded-2xl p-5 sm:p-6 space-y-4");
  const ordTop = el("div", "flex items-center justify-between gap-2");
  const fTitle = el("h1", "text-xl font-bold text-white", "Passer une commande");
  const goDepQuick = el("button", "bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 px-3 py-1.5 rounded-lg text-xs font-bold", "+ Recharger");
  goDepQuick.onclick = () => showTab("deposit");
  ordTop.append(fTitle, goDepQuick);

  const loader = el("div", "text-center py-8 text-gray-400", "Chargement des services...");
  const form = el("form", "hidden space-y-4");
  const catSel = el("select", "inp w-full rounded-xl p-3 text-sm");
  const srvSel = el("select", "inp w-full rounded-xl p-3 text-sm");
  const srvInfo = el("div", "mt-2 p-3 rounded-xl bg-[#0b0e14] border border-[#1e2636] text-xs text-gray-300");
  const linkInp = el("input", "inp w-full rounded-xl p-3 text-sm"); linkInp.type = "url"; linkInp.required = true; linkInp.placeholder = "https://...";
  const qtyInp = el("input", "inp w-full rounded-xl p-3 text-sm"); qtyInp.type = "number"; qtyInp.required = true;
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
  rowQty.append(field("4. Quantité", qtyInp, qtyLim), field("Coût de la commande", totBox));

  const subBtn = el("button", "btn-g w-full py-3.5 rounded-xl font-bold text-white shadow-lg", "Commander avec mon solde");
  subBtn.type = "submit";
  const orderRes = el("div", "hidden p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-sm");
  form.append(field("1. Catégorie", catSel), field("2. Service", srvSel, srvInfo), field("3. Lien", linkInp), rowQty, subBtn);
  secOrder.append(ordTop, loader, form, orderRes);

  // TAB 2: DEPOSIT (AVEC BOUTON RETOUR)
  const secDep = el("section", "hidden card rounded-2xl p-5 sm:p-6 space-y-4");
  secDep.append(makeBackBtn("order", "Retour à Nouvelle commande"), el("h2", "text-xl font-bold text-white", "Recharger mon portefeuille"));
  const payGrid = el("div", "grid grid-cols-2 sm:grid-cols-5 gap-2");
  const methods = [
    { id: "USDT_BEP20", name: "USDT BEP20 (Auto)" },
    { id: "USDT_TRC20", name: "USDT TRC20 (Auto)" },
    { id: "YAS", name: "Yas / MVola" },
    { id: "ORANGE", name: "Orange Money" },
    { id: "AIRTEL", name: "Airtel Money" }
  ];
  const payBtns = {};
  methods.forEach((m, i) => {
    const b = el("button", i === 0 ? "border border-[#10b981] bg-[#10b981]/15 rounded-xl p-2.5 text-center text-xs font-bold" : "border border-[#263044] rounded-xl p-2.5 text-center text-xs font-bold", m.name);
    b.type = "button";
    b.onclick = () => {
      pay = m.id;
      Object.keys(payBtns).forEach(k => payBtns[k].className = k === pay ? "border border-[#10b981] bg-[#10b981]/15 rounded-xl p-2.5 text-center text-xs font-bold" : "border border-[#263044] rounded-xl p-2.5 text-center text-xs font-bold");
      renderDepBox();
    };
    payBtns[m.id] = b;
    payGrid.appendChild(b);
  });
  const depBox = el("div", "p-4 rounded-xl bg-[#0b0e14] border border-[#263044] space-y-3");
  const depHist = el("div", "space-y-2 pt-3 border-t border-[#1e2636]");
  secDep.append(payGrid, depBox, el("h3", "font-bold text-sm text-gray-300 pt-2", "Historique de mes dépôts"), depHist);

  // TAB 3: HISTORY (AVEC BOUTON RETOUR)
  const secHist = el("section", "hidden card rounded-2xl p-6 space-y-4");
  const ordHistList = el("div", "space-y-2");
  secHist.append(makeBackBtn("order", "Retour à Nouvelle commande"), el("h2", "text-xl font-bold text-white", "Historique de mes commandes"), ordHistList);

  // TAB 4: SERVICES (AVEC BOUTON RETOUR)
  const secSrv = el("section", "hidden card rounded-2xl p-6 space-y-4");
  const searchInp = el("input", "inp w-full rounded-xl px-3 py-2 text-sm"); searchInp.placeholder = "Rechercher un service...";
  const srvList = el("div", "space-y-2 max-h-[500px] overflow-y-auto");
  secSrv.append(makeBackBtn("order", "Retour à Nouvelle commande"), el("h2", "text-xl font-bold text-white", "Liste des services"), searchInp, srvList);

  main.append(secOrder, secDep, secHist, secSrv);
  container.append(sidebar, main);
  appWrap.appendChild(container);
  document.body.appendChild(appWrap);

  const tgBtn = el("a", "fixed bottom-5 right-5 z-50 bg-[#0088cc] text-white px-4 py-3 rounded-full shadow-2xl flex items-center gap-2 font-bold text-sm");
  tgBtn.target = "_blank";
  tgBtn.append(el("i", "fab fa-telegram-plane text-xl"), el("span", "", "Support"));
  document.body.appendChild(tgBtn);
    function showTab(id) {
    [secOrder, secDep, secHist, secSrv].forEach(s => s.classList.add("hidden"));
    ({ order: secOrder, deposit: secDep, history: secHist, services: secSrv })[id].classList.remove("hidden");
    Object.keys(navBtns).forEach(k => navBtns[k].className = k === id ? "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium bg-[#10b981]/15 text-[#10b981]" : "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium text-gray-300 hover:bg-white/5");
    if (window.innerWidth < 768) sidebar.classList.add("hidden");
  }

  menuBtn.onclick = () => sidebar.classList.toggle("hidden");
  balBadge.onclick = () => showTab("deposit");
  currBtn.onclick = () => {
    curr = curr === "AR" ? "USDT" : "AR";
    updateUI();
  };

  function fmtMoney(usdt) {
    const ar = Math.ceil(Number(usdt || 0) * (cfg.rateAr || 4900));
    return curr === "AR" ? ar.toLocaleString() + " Ar" : Number(usdt || 0).toFixed(2) + " USDT";
  }

  function updateUI() {
    balBadge.textContent = "Solde : " + fmtMoney(userData.balanceUsdt);
    updatePrice();
    renderSrvList();
    renderUserHistory();
  }

  function getSrv() { return services.find(s => String(s.service) === String(srvSel.value)); }
  function getAmounts() {
    const s = getSrv();
    const q = Number(qtyInp.value) || 0;
    if (!s) return { usdt: 0, ar: 0 };
    const usdt = +((q / 1000) * s.rate).toFixed(4);
    return { usdt, ar: Math.ceil(usdt * (cfg.rateAr || 4900)) };
  }

  function updatePrice() {
    const { usdt, ar } = getAmounts();
    totMain.textContent = curr === "AR" ? ar.toLocaleString() + " Ar" : usdt + " USDT";
    totAlt.textContent = curr === "AR" ? usdt + " USDT" : ar.toLocaleString() + " Ar";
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
      item.append(el("div", "font-bold text-white", "#" + s.service + " - " + s.name), el("div", "font-bold text-emerald-400 shrink-0 ml-2", curr === "AR" ? s.rateAr.toLocaleString() + " Ar" : s.rate + " USDT"));
      srvList.appendChild(item);
    });
  }

  function renderDepBox() {
    depBox.innerHTML = "";
    if (pay === "USDT_BEP20" || pay === "USDT_TRC20") {
      const addr = pay === "USDT_BEP20" ? cfg.usdtBep20 : cfg.usdtTrc20;
      const net = pay === "USDT_BEP20" ? "BNB Smart Chain (BEP20)" : "TRON (TRC20)";
      depBox.append(el("div", "text-xs text-emerald-400 font-bold", "Crédit automatique du solde via Blockchain"), el("p", "text-xs text-gray-300", "Envoyez des USDT sur " + net + " à :"));
      const row = el("div", "flex items-center gap-2 bg-[#131822] p-2.5 rounded-lg border border-[#263044]");
      const cp = el("button", "bg-white/10 px-2.5 py-1 rounded text-xs font-bold", "Copier");
      cp.type = "button"; cp.onclick = () => { navigator.clipboard.writeText(addr); alert("Copié !"); };
      row.append(el("code", "text-xs text-amber-300 break-all flex-1", addr), cp);
      const tx = el("input", "inp w-full rounded-lg p-2.5 text-xs"); tx.placeholder = "Collez le Transaction ID (TxID / Hash)";
      const btn = el("button", "btn-g w-full py-2.5 rounded-xl font-bold text-xs text-white", "Vérifier et créditer mon solde");
      btn.onclick = () => submitDeposit({ method: pay, txid: tx.value.trim() }, btn);
      depBox.append(row, tx, btn);
    } else {
      const num = pay === "YAS" ? cfg.yasNumber : pay === "ORANGE" ? cfg.orangeNumber : cfg.airtelNumber;
      depBox.append(el("div", "text-xs text-amber-400 font-bold", "Dépôt Mobile Money (" + pay + ")"), el("p", "text-xs text-gray-300", "Envoyez le montant souhaité au numéro :"));
      const row = el("div", "flex items-center gap-2 bg-[#131822] p-2.5 rounded-lg border border-[#263044]");
      const cp = el("button", "bg-white/10 px-2.5 py-1 rounded text-xs font-bold", "Copier");
      cp.type = "button"; cp.onclick = () => { navigator.clipboard.writeText(num); alert("Copié !"); };
      row.append(el("span", "text-sm font-extrabold text-white flex-1", num), cp);
      const amt = el("input", "inp w-full rounded-lg p-2.5 text-xs"); amt.type = "number"; amt.placeholder = "Montant envoyé en Ariary (ex: 5000)";
      const ph = el("input", "inp w-full rounded-lg p-2.5 text-xs"); ph.type = "tel"; ph.placeholder = "Votre numéro de téléphone";
      const rf = el("input", "inp w-full rounded-lg p-2.5 text-xs"); rf.placeholder = "Référence SMS";
      const btn = el("button", "btn-g w-full py-2.5 rounded-xl font-bold text-xs text-white", "Envoyer la demande de recharge");
      btn.onclick = () => {
        const arVal = Number(amt.value) || 0;
        if (arVal < 500) return alert("Montant invalide");
        submitDeposit({ method: pay, amountAr: arVal, amountUsdt: +(arVal / (cfg.rateAr || 4900)).toFixed(4), phone: ph.value.trim(), ref: rf.value.trim() }, btn);
      };
      depBox.append(row, amt, ph, rf, btn);
    }
        }
        async function submitDeposit(payload, btn) {
    btn.disabled = true;
    try {
      const res = await fetch(API_URL + "/api/user/deposit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: curUser.uid, email: curUser.email || curUser.phoneNumber || "", name: curUser.displayName || "", ...payload })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      userData = data.user;
      updateUI();
      alert(data.addedUsdt ? "Solde crédité de +" + data.addedUsdt + " USDT !" : "Demande envoyée ! Votre solde sera crédité après vérification.");
    } catch (e) { alert("Erreur : " + e.message); }
    finally { btn.disabled = false; }
  }

  function renderUserHistory() {
    depHist.innerHTML = "";
    (userData.deposits || []).forEach(d => {
      depHist.appendChild(el("div", "p-2.5 rounded-lg bg-[#0b0e14] border border-[#1e2636] text-xs flex justify-between", d.id + " (" + d.method + ") — " + Number(d.amountAr).toLocaleString() + " Ar | " + d.status + (d.rejectReason ? " (" + d.rejectReason + ")" : "")));
    });
    ordHistList.innerHTML = "";
    (userData.orders || []).forEach(o => {
      ordHistList.appendChild(el("div", "p-3 rounded-xl bg-[#0b0e14] border border-[#1e2636] text-xs", o.id + " | " + o.serviceName + " (Qté: " + o.quantity + ") — " + fmtMoney(o.amountUsdt)));
    });
  }

  catSel.onchange = onCatChange; srvSel.onchange = onSrvChange; qtyInp.oninput = updatePrice; searchInp.oninput = renderSrvList;

  form.onsubmit = async (e) => {
    e.preventDefault();
    const s = getSrv();
    const { usdt, ar } = getAmounts();
    if (usdt < (cfg.minOrderUsdt || 0)) return alert("Minimum requis : " + cfg.minOrderUsdt + " USDT");
    subBtn.disabled = true; subBtn.textContent = "Envoi...";
    try {
      const res = await fetch(API_URL + "/api/user/order", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: curUser.uid, service: s.service, serviceName: s.name, link: linkInp.value.trim(), quantity: Number(qtyInp.value), amountUsdt: usdt, amountAr: ar })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      userData = data.user;
      updateUI();
      orderRes.classList.remove("hidden");
      orderRes.textContent = "Commande lancée avec succès ! ID : " + data.order.id;
    } catch (err) { alert("Erreur : " + err.message); }
    finally { subBtn.disabled = false; subBtn.textContent = "Commander avec mon solde"; }
  };

  logoutBtn.onclick = () => fbAuth && fbAuth.signOut();

  function setupFirebase() {
    const f1 = el("script"); f1.src = "https://" + "www." + "gstatic" + ".com/firebasejs/10.12.0/firebase-app-compat.js";
    const f2 = el("script"); f2.src = "https://" + "www." + "gstatic" + ".com/firebasejs/10.12.0/firebase-auth-compat.js";
    f1.onload = () => {
      f2.onload = () => {
        firebase.initializeApp(FB_CFG);
        fbAuth = firebase.auth();
        fbAuth.onAuthStateChanged(async (u) => {
          curUser = u;
          if (u) {
            authScreen.classList.add("hidden");
            appWrap.classList.remove("hidden");
            const r = await fetch(API_URL + "/api/user/sync", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ uid: u.uid, email: u.email || u.phoneNumber || "", name: u.displayName || "" })
            }).then(x => x.json());
            if (r.user) { userData = r.user; updateUI(); }
          } else {
            appWrap.classList.add("hidden");
            authScreen.classList.remove("hidden");
          }
        });

        gBtn.onclick = () => fbAuth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e => alert(e.message));
        loginMailBtn.onclick = () => fbAuth.signInWithEmailAndPassword(mailInp.value.trim(), passInp.value).catch(e => alert(e.message));
        regMailBtn.onclick = () => fbAuth.createUserWithEmailAndPassword(mailInp.value.trim(), passInp.value).catch(e => alert(e.message));
        sendSmsBtn.onclick = () => {
          if (!recaptcha) recaptcha = new firebase.auth.RecaptchaVerifier("recaptcha-box", { size: "invisible" });
          fbAuth.signInWithPhoneNumber(phInp.value.trim(), recaptcha).then(res => {
            confirmResult = res; codeInp.classList.remove("hidden"); verSmsBtn.classList.remove("hidden"); alert("Code SMS envoyé !");
          }).catch(e => alert(e.message));
        };
        verSmsBtn.onclick = () => confirmResult && confirmResult.confirm(codeInp.value.trim()).catch(e => alert(e.message));
      };
      document.head.appendChild(f2);
    };
    document.head.appendChild(f1);
  }

  async function init() {
    setupFirebase();
    renderDepBox();
    try {
      const data = await fetch(API_URL + "/api/shop").then(r => r.json());
      cfg = data.config || {};
      services = data.services || [];
      siteTitle.textContent = cfg.siteName || "PRM MADAGASCAR";
      authTitle.textContent = cfg.siteName || "PRM MADAGASCAR";
      tgBtn.href = cfg.telegramUrl || ["https:/", "t.me"].join("/");
      [...new Set(services.map(s => s.category))].forEach(c => { const o = el("option", "", c); o.value = c; catSel.appendChild(o); });
      loader.classList.add("hidden");
      form.classList.remove("hidden");
      onCatChange();
      renderSrvList();
    } catch (e) { loader.textContent = "Erreur : " + e.message; }
  }
  init();
})();
