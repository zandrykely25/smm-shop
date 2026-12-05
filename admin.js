(function () {
  const API_URL = ["https:/", "smm-shop.juvinabdolin82.workers.dev"].join("/");

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const s1 = el("script"); s1.src = "https://" + "cdn." + "tailwindcss" + ".com"; document.head.appendChild(s1);
  const l1 = el("link"); l1.rel = "stylesheet"; l1.href = "https://" + "cdnjs." + "cloudflare" + ".com/ajax/libs/font-awesome/6.5.0/css/all.min.css"; document.head.appendChild(l1);
  const st = el("style", "", "body{background:#0b0e14;color:#e2e8f0;font-family:system-ui,sans-serif;margin:0}.card{background:#131822;border:1px solid #1e2636}.inp{background:#0b0e14;border:1px solid #263044;color:#fff}");
  document.head.appendChild(st);

    let adminPass = sessionStorage.getItem("adm_p") || "", currentCfg = {}, rawServices = [];
  document.body.className = "min-h-screen p-4";

  const loginBox = el("div", "max-w-sm mx-auto mt-20 card rounded-2xl p-6 space-y-4");
  const passInp = el("input", "inp w-full rounded-xl p-3 text-sm"); passInp.type = "password"; passInp.placeholder = "Mot de passe ADMIN_PASS";
  const loginBtn = el("button", "w-full bg-emerald-600 py-3 rounded-xl font-bold text-white", "Se connecter");
  loginBox.append(el("h1", "text-xl font-bold text-center text-white", "Espace Administrateur"), passInp, loginBtn);
  document.body.appendChild(loginBox);

  const panel = el("div", "hidden max-w-5xl mx-auto space-y-6");
  const topBar = el("div", "flex flex-wrap items-center justify-between gap-3 card rounded-2xl p-4");
  const tabBar = el("div", "flex flex-wrap gap-2");
  const btnDep = el("button", "bg-emerald-600/20 text-emerald-400 px-3 py-2 rounded-xl text-xs font-bold", "Recharges M-Money");
  const btnUsr = el("button", "bg-amber-600/20 text-amber-400 px-3 py-2 rounded-xl text-xs font-bold", "Utilisateurs & Soldes");
  const btnSet = el("button", "bg-blue-600/20 text-blue-400 px-3 py-2 rounded-xl text-xs font-bold", "Tarifs & Paiements");
  const btnCat = el("button", "bg-purple-600/20 text-purple-400 px-3 py-2 rounded-xl text-xs font-bold", "Filtrer Services");
  tabBar.append(btnDep, btnUsr, btnSet, btnCat);
  topBar.append(el("h1", "font-bold text-lg text-white", "Gestion du Panel"), tabBar);

  const secDep = el("section", "space-y-3");
  const depHead = el("div", "flex justify-between items-center");
  const refBtn = el("button", "text-xs bg-white/10 px-3 py-1.5 rounded-lg", "Actualiser");
  depHead.append(el("h2", "font-bold text-white", "Demandes de recharge Mobile Money"), refBtn);
  const depList = el("div", "space-y-3");
  secDep.append(depHead, depList);

  const secUsr = el("section", "hidden space-y-3");
  secUsr.appendChild(el("h2", "font-bold text-white", "Clients inscrits et Soldes"));
  const usrList = el("div", "space-y-2");
  secUsr.appendChild(usrList);

  const secSet = el("section", "hidden card rounded-2xl p-5 space-y-4");
  const setGrid = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm");
  function makeInp(lbl, type, full) {
    const w = el("div", full ? "sm:col-span-2" : "");
    w.appendChild(el("label", "block text-gray-400 mb-1", lbl));
    const i = el("input", "inp w-full rounded-xl p-2.5"); i.type = type || "text";
    w.appendChild(i); setGrid.appendChild(w); return i;
  }
  const fSite = makeInp("Nom du site"), fRate = makeInp("1 USDT en Ariary", "number"), fMargin = makeInp("Marge (%)", "number"), fMin = makeInp("Minimum USDT", "number");
  fMin.step = "0.01";
  const fTg = makeInp("Lien Telegram Support", "url", true), fBep = makeInp("USDT BEP20"), fTrc = makeInp("USDT TRC20"), fYas = makeInp("Numéro Yas"), fOrg = makeInp("Numéro Orange"), fAir = makeInp("Numéro Airtel");
  const saveBtn1 = el("button", "bg-emerald-600 px-6 py-3 rounded-xl font-bold text-white", "Enregistrer les réglages");
  secSet.append(el("h2", "font-bold text-white text-lg", "Réglages généraux"), setGrid, saveBtn1);
    const secCat = el("section", "hidden card rounded-2xl p-5 space-y-4");
  const saveBtn2 = el("button", "bg-emerald-600 px-4 py-2 rounded-xl text-xs font-bold text-white", "Sauvegarder filtres");
  const catBox = el("div", "grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto p-2 bg-[#0b0e14] rounded-xl");
  secCat.append(el("h2", "font-bold text-white text-lg", "Filtrer les catégories"), saveBtn2, catBox);

  panel.append(topBar, secDep, secUsr, secSet, secCat);
  document.body.appendChild(panel);

  function showTab(t) {
    [secDep, secUsr, secSet, secCat].forEach(s => s.classList.add("hidden"));
    ({ dep: secDep, usr: secUsr, set: secSet, cat: secCat })[t].classList.remove("hidden");
  }
  btnDep.onclick = () => showTab("dep");
  btnUsr.onclick = () => showTab("usr");
  btnSet.onclick = () => showTab("set");
  btnCat.onclick = () => showTab("cat");

  async function depAction(depId, action) {
    let reason = "";
    if (action === "REJECT") {
      reason = prompt("Motif du rejet :", "Transfert Mobile Money non reçu");
      if (reason === null) return;
    }
    const res = await fetch(API_URL + "/api/admin/deposit-action", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: adminPass },
      body: JSON.stringify({ depId, action, reason })
    });
    if (res.ok) { alert("Action validée !"); loadAdminData(); }
  }

    async function adjustBalance(uid, email) {
    const valAr = prompt("Ajouter ou retirer du solde (en Ariary) pour " + email + " (ex: 25500 ou -5000) :");
    if (!valAr || isNaN(Number(valAr))) return;
    const deltaUsdt = +(Number(valAr) / (currentCfg.rateAr || 4900)).toFixed(4);
    const res = await fetch(API_URL + "/api/admin/balance", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: adminPass },
      body: JSON.stringify({ uid, deltaUsdt })
    });
    if (res.ok) { alert("Solde mis à jour !"); loadAdminData(); }
  }


  function renderDeposits(deps) {
    depList.innerHTML = "";
    if (!deps.length) { depList.appendChild(el("div", "card rounded-xl p-6 text-center text-gray-400 text-sm", "Aucune demande de recharge.")); return; }
    deps.forEach(d => {
      const c = el("div", "card rounded-xl p-4 space-y-2 border-l-4 " + (d.status === "PENDING" ? "border-amber-400" : d.status === "APPROVED" ? "border-emerald-400" : "border-red-500"));
            c.append(
        el("div", "font-bold text-white", d.id + " — " + d.method + " (" + d.amountAr + " Ar / " + d.amountUsdt + " USDT)"),
        el("div", "text-xs text-gray-300", "Client : " + d.email + " | Tél : " + (d.phone || "-") + " | Réf : " + (d.ref || "-"))
      );
      if (d.screenshot) {
        const img = el("img", "w-full max-h-64 object-contain rounded-xl border border-gray-700 my-2");
        img.src = d.screenshot;
        c.appendChild(img);
      }
      const row = el("div", "flex flex-wrap gap-2 mt-2");
      if (d.status === "PENDING") {
        const b1 = el("button", "bg-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold text-white", "Approuver & Créditer");
        b1.onclick = () => depAction(d.id, "APPROVE");
        const b2 = el("button", "bg-red-600 px-3 py-1.5 rounded-lg text-xs font-bold text-white", "Rejeter");
        b2.onclick = () => depAction(d.id, "REJECT");
        row.append(b1, b2);
      } else {
        row.appendChild(el("span", "text-xs font-bold", d.status === "APPROVED" ? "✅ Crédité" : "❌ Rejeté : " + d.rejectReason));
      }
      if (d.phone) {
        const call = el("a", "bg-blue-600 px-3 py-1.5 rounded-lg text-xs font-bold text-white", "Appeler " + d.phone);
        call.href = "tel:" + d.phone;
        row.appendChild(call);
      }
      c.appendChild(row);
      depList.appendChild(c);
    });
  }

  function renderUsers(users) {
    usrList.innerHTML = "";
    users.forEach(u => {
      const c = el("div", "card rounded-xl p-4 flex flex-wrap justify-between items-center gap-2 text-xs");
      const ar = Math.ceil((u.balanceUsdt || 0) * (currentCfg.rateAr || 4900));
      c.append(
        el("div", "font-bold text-white", (u.email || u.uid) + " — Solde : " + ar.toLocaleString() + " Ar (" + (u.balanceUsdt || 0) + " USDT)"),
        (() => { const b = el("button", "bg-amber-600 px-3 py-1.5 rounded-lg font-bold text-white", "+/- Modifier Solde"); b.onclick = () => adjustBalance(u.uid, u.email || u.uid); return b; })()
      );
      usrList.appendChild(c);
    });
  }

  function renderCategories() {
    catBox.innerHTML = "";
    const allowed = currentCfg.allowedCategories || [];
    [...new Set(rawServices.map(s => s.category))].forEach(c => {
      const l = el("label", "flex items-center gap-2 text-xs p-2 rounded hover:bg-white/5");
      const k = el("input", "cat-chk"); k.type = "checkbox"; k.value = c; k.checked = allowed.includes(c);
      l.append(k, document.createTextNode(" " + c)); catBox.appendChild(l);
    });
  }

  async function saveConfig() {
    const updated = {
      ...currentCfg, siteName: fSite.value.trim(), rateAr: Number(fRate.value) || 4900, marginPercent: Number(fMargin.value) || 0,
      minOrderUsdt: Number(fMin.value) || 0, telegramUrl: fTg.value.trim(), usdtBep20: fBep.value.trim(), usdtTrc20: fTrc.value.trim(),
      yasNumber: fYas.value.trim(), orangeNumber: fOrg.value.trim(), airtelNumber: fAir.value.trim(),
      allowedCategories: [...document.querySelectorAll(".cat-chk:checked")].map(x => x.value)
    };
    const res = await fetch(API_URL + "/api/admin/config", { method: "POST", headers: { "Content-Type": "application/json", Authorization: adminPass }, body: JSON.stringify(updated) });
    if (res.ok) alert("Réglages enregistrés !");
  }
  saveBtn1.onclick = saveConfig; saveBtn2.onclick = saveConfig; refBtn.onclick = loadAdminData;

  async function loadAdminData() {
    const res = await fetch(API_URL + "/api/admin/data", { headers: { Authorization: adminPass } });
    const data = await res.json();
    if (!res.ok) return alert(data.error || "Mot de passe incorrect");
    loginBox.classList.add("hidden"); panel.classList.remove("hidden");
    currentCfg = data.config; rawServices = data.services || [];
    fSite.value = currentCfg.siteName || ""; fRate.value = currentCfg.rateAr || 4900; fMargin.value = currentCfg.marginPercent ?? 100;
    fMin.value = currentCfg.minOrderUsdt ?? 0.2; fTg.value = currentCfg.telegramUrl || ""; fBep.value = currentCfg.usdtBep20 || "";
    fTrc.value = currentCfg.usdtTrc20 || ""; fYas.value = currentCfg.yasNumber || ""; fOrg.value = currentCfg.orangeNumber || ""; fAir.value = currentCfg.airtelNumber || "";
    renderDeposits(data.deposits || []); renderUsers(data.users || []); renderCategories();
  }

    loginBtn.onclick = () => { adminPass = passInp.value.trim(); if (adminPass) { sessionStorage.setItem("adm_p", adminPass); loadAdminData(); } };
  if (adminPass) loadAdminData();
})();
