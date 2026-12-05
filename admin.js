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

  const st = el("style", "", "body{background:#0b0e14;color:#e2e8f0;font-family:system-ui,sans-serif;margin:0}.card{background:#131822;border:1px solid #1e2636}.inp{background:#0b0e14;border:1px solid #263044;color:#fff}.inp:focus{border-color:#10b981;outline:none}");
  document.head.appendChild(st);

  let adminPass = "", currentCfg = {}, rawServices = [];
  document.body.className = "min-h-screen p-4";

  // Login Box
  const loginBox = el("div", "max-w-sm mx-auto mt-20 card rounded-2xl p-6 space-y-4");
  const lTitle = el("h1", "text-xl font-bold text-center text-white");
  lTitle.append(el("i", "fas fa-user-shield text-emerald-400 mr-2"), document.createTextNode("Espace Administrateur"));
  const passInp = el("input", "inp w-full rounded-xl p-3 text-sm");
  passInp.type = "password"; passInp.placeholder = "Mot de passe ADMIN_PASS";
  const loginBtn = el("button", "w-full bg-emerald-600 hover:bg-emerald-500 py-3 rounded-xl font-bold text-white", "Se connecter");
  loginBox.append(lTitle, passInp, loginBtn);
  document.body.appendChild(loginBox);

  // Admin Panel
  const panel = el("div", "hidden max-w-5xl mx-auto space-y-6");
  const topBar = el("div", "flex flex-wrap items-center justify-between gap-3 card rounded-2xl p-4");
  const topTitle = el("h1", "font-bold text-lg text-white");
  topTitle.append(el("i", "fas fa-sliders-h text-emerald-400 mr-2"), document.createTextNode("Gestion de votre Panel"));

  const tabBar = el("div", "flex flex-wrap gap-2");
  const btnTabOrd = el("button", "bg-emerald-600/20 text-emerald-400 px-3 py-2 rounded-xl text-xs font-bold", "Commandes M-Money");
  const btnTabSet = el("button", "bg-blue-600/20 text-blue-400 px-3 py-2 rounded-xl text-xs font-bold", "Tarifs & Paiements");
  const btnTabCat = el("button", "bg-purple-600/20 text-purple-400 px-3 py-2 rounded-xl text-xs font-bold", "Filtrer Services");
  tabBar.append(btnTabOrd, btnTabSet, btnTabCat);
  topBar.append(topTitle, tabBar);

  // Tab 1: Orders
  const secOrd = el("section", "space-y-3");
  const ordHead = el("div", "flex justify-between items-center");
  ordHead.appendChild(el("h2", "font-bold text-white", "Paiements Mobile Money à vérifier"));
  const refBtn = el("button", "text-xs bg-white/10 px-3 py-1.5 rounded-lg", "Actualiser");
  ordHead.appendChild(refBtn);
  const ordList = el("div", "space-y-3");
  secOrd.append(ordHead, ordList);

  // Tab 2: Settings
  const secSet = el("section", "hidden card rounded-2xl p-5 space-y-4");
  secSet.appendChild(el("h2", "font-bold text-white text-lg", "Réglages généraux & Tarification"));
  const setGrid = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm");

  function makeInp(lbl, type, full) {
    const wrap = el("div", full ? "sm:col-span-2" : "");
    wrap.appendChild(el("label", "block text-gray-400 mb-1", lbl));
    const i = el("input", "inp w-full rounded-xl p-2.5");
    i.type = type || "text";
    wrap.appendChild(i);
    setGrid.appendChild(wrap);
    return i;
  }

  const fSite = makeInp("Nom du site", "text");
  const fRate = makeInp("Taux de change (1 USDT en Ariary)", "number");
  const fMargin = makeInp("Votre marge bénéficiaire (% en plus de PRM4U)", "number");
  const fMin = makeInp("Commande minimum (en USDT)", "number");
  fMin.step = "0.01";
  const fTg = makeInp("Lien Telegram Support (modifiable à tout moment)", "url", true);
  const fBep = makeInp("Adresse USDT BEP20 (0x...)", "text");
  const fTrc = makeInp("Adresse USDT TRC20 (T...)", "text");
  const fYas = makeInp("Numéro Yas / MVola", "text");
  const fOrg = makeInp("Numéro Orange Money", "text");
  const fAir = makeInp("Numéro Airtel Money", "text");

  const saveBtn1 = el("button", "bg-emerald-600 hover:bg-emerald-500 px-6 py-3 rounded-xl font-bold text-white", "Enregistrer tous les réglages");
  secSet.append(setGrid, saveBtn1);
    // Tab 3: Catalog Filter
  const secCat = el("section", "hidden card rounded-2xl p-5 space-y-4");
  const catHead = el("div", "flex flex-wrap justify-between items-center gap-2");
  const catTxt = el("div");
  catTxt.append(
    el("h2", "font-bold text-white text-lg", "Filtrer les catégories affichées aux clients"),
    el("p", "text-xs text-gray-400", "Si rien n'est coché, toutes les catégories PRM4U s'affichent.")
  );
  const saveBtn2 = el("button", "bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-xl text-xs font-bold text-white", "Sauvegarder filtres");
  catHead.append(catTxt, saveBtn2);
  const catBox = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto p-2 bg-[#0b0e14] rounded-xl");
  secCat.append(catHead, catBox);

  panel.append(topBar, secOrd, secSet, secCat);
  document.body.appendChild(panel);

  function showTab(t) {
    [secOrd, secSet, secCat].forEach(s => s.classList.add("hidden"));
    ({ ord: secOrd, set: secSet, cat: secCat })[t].classList.remove("hidden");
  }
  btnTabOrd.onclick = () => showTab("ord");
  btnTabSet.onclick = () => showTab("set");
  btnTabCat.onclick = () => showTab("cat");

  async function orderAction(orderId, action) {
    let reason = "";
    if (action === "REJECT") {
      reason = prompt("Motif du rejet (visible par le client) :", "Transfert Mobile Money non reçu ou référence invalide");
      if (reason === null) return;
    }
    const res = await fetch(API_URL + "/api/admin/action", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: adminPass },
      body: JSON.stringify({ orderId, action, reason })
    });
    const data = await res.json();
    if (!res.ok) return alert("Erreur : " + data.error);
    alert(action === "APPROVE" ? "Commande lancée chez PRM4U !" : "Commande rejetée.");
    loadAdminData();
  }

  function renderOrders(orders) {
    ordList.innerHTML = "";
    if (!orders.length) {
      ordList.appendChild(el("div", "card rounded-xl p-6 text-center text-gray-400 text-sm", "Aucune commande Mobile Money pour le moment."));
      return;
    }
    orders.forEach(o => {
      const border = o.status === "PENDING" ? "border-amber-400" : o.status === "APPROVED" ? "border-emerald-400" : "border-red-500";
      const card = el("div", "card rounded-xl p-4 space-y-2 border-l-4 " + border);
      const top = el("div", "flex justify-between items-start gap-2");

      const left = el("div");
      left.append(
        el("div", "font-bold text-white", o.id + " (" + o.method + ")"),
        el("div", "text-sm text-gray-200 mt-1", o.serviceName + " — Qté : " + o.quantity),
        el("div", "text-xs text-gray-400 break-all", "Lien : " + o.link)
      );

      const right = el("div", "text-right shrink-0");
      right.append(
        el("div", "font-bold text-emerald-400", Number(o.amountAr).toLocaleString() + " Ar"),
        el("div", "text-xs text-gray-400", "Réf SMS : " + o.ref),
        el("div", "text-xs text-blue-400", "Tél : " + o.phone)
      );
      top.append(left, right);
      card.appendChild(top);

      const actRow = el("div", "flex flex-wrap items-center gap-2 pt-2");
      if (o.status === "PENDING") {
        const bApp = el("button", "bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg text-xs font-bold text-white", "Approuver & Lancer PRM4U");
        bApp.onclick = () => orderAction(o.id, "APPROVE");
        const bRej = el("button", "bg-red-600 hover:bg-red-500 px-3 py-1.5 rounded-lg text-xs font-bold text-white", "Rejeter paiement");
        bRej.onclick = () => orderAction(o.id, "REJECT");
        actRow.append(bApp, bRej);
      } else {
        const stTxt = o.status === "APPROVED" ? "Approuvée (PRM #" + o.prmOrder + ")" : "Rejetée : " + o.rejectReason;
        actRow.appendChild(el("span", "text-xs font-bold", stTxt));
      }

      if (o.phone) {
        const callBtn = el("a", "bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-lg text-xs font-bold text-white", "Appeler " + o.phone);
        callBtn.href = "tel:" + o.phone;
        actRow.appendChild(callBtn);
      }
      card.appendChild(actRow);
      ordList.appendChild(card);
    });
  }

  function renderCategories() {
    catBox.innerHTML = "";
    const cats = [...new Set(rawServices.map(s => s.category))];
    const allowed = currentCfg.allowedCategories || [];
    cats.forEach(c => {
      const lbl = el("label", "flex items-center gap-2 text-xs p-2 rounded hover:bg-white/5 cursor-pointer");
      const chk = el("input", "cat-chk");
      chk.type = "checkbox";
      chk.value = c;
      chk.checked = allowed.includes(c);
      lbl.append(chk, document.createTextNode(" " + c));
      catBox.appendChild(lbl);
    });
  }

  async function saveConfig() {
    const checkedCats = [...document.querySelectorAll(".cat-chk:checked")].map(x => x.value);
    const updated = {
      ...currentCfg,
      siteName: fSite.value.trim(),
      rateAr: Number(fRate.value) || 4900,
      marginPercent: Number(fMargin.value) || 0,
      minOrderUsdt: Number(fMin.value) || 0,
      telegramUrl: fTg.value.trim(),
      usdtBep20: fBep.value.trim(),
      usdtTrc20: fTrc.value.trim(),
      yasNumber: fYas.value.trim(),
      orangeNumber: fOrg.value.trim(),
      airtelNumber: fAir.value.trim(),
      allowedCategories: checkedCats
    };
    const res = await fetch(API_URL + "/api/admin/config", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: adminPass },
      body: JSON.stringify(updated)
    });
    if (res.ok) alert("Réglages enregistrés avec succès !");
    else alert("Erreur lors de la sauvegarde.");
  }

  saveBtn1.onclick = saveConfig;
  saveBtn2.onclick = saveConfig;
  refBtn.onclick = loadAdminData;

  async function loadAdminData() {
    try {
      const res = await fetch(API_URL + "/api/admin/data", { headers: { Authorization: adminPass } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Mot de passe incorrect");

      loginBox.classList.add("hidden");
      panel.classList.remove("hidden");

      currentCfg = data.config;
      rawServices = data.services || [];

      fSite.value = currentCfg.siteName || "";
      fRate.value = currentCfg.rateAr || 4900;
      fMargin.value = currentCfg.marginPercent ?? 100;
      fMin.value = currentCfg.minOrderUsdt ?? 0.2;
      fTg.value = currentCfg.telegramUrl || "";
      fBep.value = currentCfg.usdtBep20 || "";
      fTrc.value = currentCfg.usdtTrc20 || "";
      fYas.value = currentCfg.yasNumber || "";
      fOrg.value = currentCfg.orangeNumber || "";
      fAir.value = currentCfg.airtelNumber || "";

      renderOrders(data.orders || []);
      renderCategories();
    } catch (e) {
      alert(e.message);
    }
  }

  loginBtn.onclick = () => {
    adminPass = passInp.value.trim();
    if (adminPass) loadAdminData();
  };
})();
                   
