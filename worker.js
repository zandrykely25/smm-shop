export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const url = new URL(request.url);
    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } });

    const PRM_URL = ["https:/", "prm4u.com", "api", "v2"].join("/");
    const BSC_RPC = ["https:/", "bsc-dataseed.binance.org", ""].join("/");
    const TRON_API = "https://apilist.tronscanapi.com/api/transaction-info?hash=";

    const defaultCfg = {
      siteName: "PRM MADAGASCAR",
      rateAr: 4900,
      marginPercent: 100,
      minOrderUsdt: 0.2,
      telegramUrl: ["https:/", "t.me", "votre_compte"].join("/"),
      usdtBep20: "0xVOTRE_ADRESSE_BEP20",
      usdtTrc20: "TVOTRE_ADRESSE_TRC20",
      yasNumber: "034 00 000 00",
      orangeNumber: "032 00 000 00",
      airtelNumber: "033 00 000 00",
      allowedCategories: [],
      hiddenServices: [],
      customNames: {},
      whatsappNumber: "",
      chatEnabled: true,
      chatFeeAr: 0
    };

    let cfg = defaultCfg;
    if (env.SMM_DATA) {
      const saved = await env.SMM_DATA.get("config");
      if (saved) cfg = { ...defaultCfg, ...JSON.parse(saved) };
    }

    async function getUser(uid, email, name) {
      let u = JSON.parse((await env.SMM_DATA.get("user_" + uid)) || "null");
      if (!u) {
        u = { uid, email: email || "", name: name || "", balanceUsdt: 0, orders: [], deposits: [], createdAt: new Date().toISOString() };
        await env.SMM_DATA.put("user_" + uid, JSON.stringify(u));
        const allU = JSON.parse((await env.SMM_DATA.get("users_list")) || "[]");
        if (!allU.includes(uid)) { allU.unshift(uid); await env.SMM_DATA.put("users_list", JSON.stringify(allU)); }
      }
      return u;
    }

    if (url.pathname === "/api/shop" && request.method === "GET") {
      const form = new URLSearchParams({ key: env.PRM_API_KEY, action: "services" });
      const rawServices = await fetch(PRM_URL, { method: "POST", body: form }).then(r => r.json());
      const services = (Array.isArray(rawServices) ? rawServices : [])
        .filter(s => !cfg.hiddenServices.includes(String(s.service)))
        .filter(s => cfg.allowedCategories.length === 0 || cfg.allowedCategories.includes(s.category))
        .map(s => {
          const finalRate = +((parseFloat(s.rate) || 0) * (1 + cfg.marginPercent / 100)).toFixed(4);
          return { ...s, name: cfg.customNames[String(s.service)] || s.name, rate: finalRate, rateAr: Math.ceil(finalRate * cfg.rateAr) };
        });
      return json({
        config: { siteName: cfg.siteName, rateAr: cfg.rateAr, minOrderUsdt: cfg.minOrderUsdt, telegramUrl: cfg.telegramUrl, usdtBep20: cfg.usdtBep20, usdtTrc20: cfg.usdtTrc20, yasNumber: cfg.yasNumber, orangeNumber: cfg.orangeNumber, airtelNumber: cfg.airtelNumber, whatsappNumber: cfg.whatsappNumber, chatEnabled: cfg.chatEnabled, chatFeeAr: cfg.chatFeeAr },
        services
      });
    }

    if (url.pathname === "/api/user/sync" && request.method === "POST") {
      const { uid, email, name } = await request.json();
      if (!uid) return json({ error: "Non connecté" }, 401);
      const u = await getUser(uid, email, name);
      return json({ user: u });
                 }
        if (url.pathname === "/api/user/deposit" && request.method === "POST") {
            const { uid, email, name, method, amountUsdt, amountAr, txid, phone, ref, screenshot } = await request.json();
      if (!uid) return json({ error: "Veuillez vous connecter" }, 401);
      const u = await getUser(uid, email, name);
      const depId = "DEP-" + Date.now().toString().slice(-6);

      if (method === "USDT_BEP20" || method === "USDT_TRC20") {
        const cleanTx = (txid || "").trim();
        if (!cleanTx) return json({ error: "Transaction ID manquant" }, 400);
        if (await env.SMM_DATA.get("tx_" + cleanTx)) return json({ error: "Ce Transaction ID a déjà été utilisé" }, 400);

        let paidUsdt = 0;
        if (method === "USDT_BEP20") {
          const rpc = await fetch(BSC_RPC, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [cleanTx] })
          }).then(r => r.json());
          if (rpc.result && rpc.result.status === "0x1") {
            const target = cfg.usdtBep20.toLowerCase().replace("0x", "").padStart(64, "0");
            const usdtContract = "0x55d398326f99059ff775485246999027b3197955";
            const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
            const log = (rpc.result.logs || []).find(l => l.address && l.address.toLowerCase() === usdtContract && l.topics && l.topics[0] === transferTopic && l.topics[2] && l.topics[2].toLowerCase().endsWith(target));
            if (log) paidUsdt = +(parseInt(log.data, 16) / 1e18).toFixed(4);
          }
        } else {
          const tron = await fetch(TRON_API + encodeURIComponent(cleanTx)).then(r => r.json());
          if (tron && tron.contractRet === "SUCCESS" && Array.isArray(tron.trc20TransferInfo)) {
            const tr = tron.trc20TransferInfo.find(t => t.contract_address === "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t" && t.to_address === cfg.usdtTrc20);
            if (tr) paidUsdt = +(Number(tr.amount_str) / 1e6).toFixed(4);
          }
        }

        if (paidUsdt <= 0) return json({ error: "Transaction introuvable ou non confirmée sur votre adresse." }, 400);

        await env.SMM_DATA.put("tx_" + cleanTx, depId);
        u.balanceUsdt = +(u.balanceUsdt + paidUsdt).toFixed(4);
        u.deposits.unshift({ id: depId, method, amountUsdt: paidUsdt, amountAr: Math.ceil(paidUsdt * cfg.rateAr), status: "APPROVED", txid: cleanTx, date: new Date().toISOString() });
        await env.SMM_DATA.put("user_" + uid, JSON.stringify(u));
        return json({ success: true, addedUsdt: paidUsdt, user: u });
      }

      const dep = { id: depId, uid, email: u.email, name: u.name, method, amountUsdt: Number(amountUsdt), amountAr: Number(amountAr), phone, ref, screenshot: screenshot || "", status: "PENDING", date: new Date().toISOString() };
      const allDeps = JSON.parse((await env.SMM_DATA.get("pending_deposits")) || "[]");
      allDeps.unshift(dep);
      await env.SMM_DATA.put("pending_deposits", JSON.stringify(allDeps));
      u.deposits.unshift(dep);
      await env.SMM_DATA.put("user_" + uid, JSON.stringify(u));
      return json({ success: true, status: "PENDING", user: u });
    }

    if (url.pathname === "/api/user/order" && request.method === "POST") {
      const { uid, service, serviceName, link, quantity, amountUsdt, amountAr } = await request.json();
      if (!uid) return json({ error: "Veuillez vous connecter" }, 401);
      const u = await getUser(uid);
      const cost = Number(amountUsdt);
      if (u.balanceUsdt < cost) return json({ error: "Solde insuffisant. Veuillez recharger votre compte." }, 400);

      const form = new URLSearchParams({ key: env.PRM_API_KEY, action: "add", service: String(service), link: String(link), quantity: String(quantity) });
      const prm = await fetch(PRM_URL, { method: "POST", body: form }).then(r => r.json());
            if (!prm.order) return json({ error: "⚠️ Tous les trafics ne sont pas encore disponibles pour le moment. Veuillez réessayer plus tard." }, 400);

      u.balanceUsdt = +(u.balanceUsdt - cost).toFixed(4);
      const orderId = "CMD-" + Date.now().toString().slice(-6);
      const ord = { id: orderId, prmOrder: prm.order, service, serviceName, link, quantity, amountUsdt: cost, amountAr, status: "APPROVED", date: new Date().toISOString() };
      u.orders.unshift(ord);
      await env.SMM_DATA.put("user_" + uid, JSON.stringify(u));
      await env.SMM_DATA.put("order_" + orderId, JSON.stringify(ord));
      return json({ success: true, order: ord, user: u });
    }

    if (url.pathname === "/api/status" && request.method === "GET") {
      const id = (url.searchParams.get("id") || "").trim().toUpperCase();
      const order = JSON.parse((await env.SMM_DATA.get("order_" + id)) || "null");
      if (!order) return json({ error: "Commande introuvable" }, 404);
      if (order.prmOrder) {
        const form = new URLSearchParams({ key: env.PRM_API_KEY, action: "status", order: String(order.prmOrder) });
        order.prmStatus = await fetch(PRM_URL, { method: "POST", body: form }).then(r => r.json());
      }
      return json(order);
    }

    // ---- Groupe de discussion ----
    if (url.pathname === "/api/chat" && request.method === "GET") {
      const messages = JSON.parse((await env.SMM_DATA.get("chat_messages")) || "[]");
      return json({ enabled: cfg.chatEnabled !== false, feeAr: Number(cfg.chatFeeAr) || 0, messages });
    }

    if (url.pathname === "/api/chat/send" && request.method === "POST") {
      if (cfg.chatEnabled === false) return json({ error: "Le groupe de discussion est fermé." }, 403);
      const { uid, pseudo, avatar, text } = await request.json();
      if (!uid) return json({ error: "Veuillez vous connecter" }, 401);
      const cleanText = String(text || "").trim().slice(0, 500);
      const cleanPseudo = String(pseudo || "").trim().slice(0, 24);
      if (!cleanText || cleanPseudo.length < 2) return json({ error: "Message ou pseudo invalide" }, 400);
      const u = JSON.parse((await env.SMM_DATA.get("user_" + uid)) || "null");
      if (!u) return json({ error: "Compte introuvable" }, 404);
      const feeAr = Number(cfg.chatFeeAr) || 0;
      const feeUsdt = feeAr > 0 ? +(feeAr / (cfg.rateAr || 4900)).toFixed(4) : 0;
      if (feeUsdt > 0) {
        if (u.balanceUsdt < feeUsdt) return json({ error: "Solde insuffisant : " + feeAr + " Ar requis par message." }, 400);
        u.balanceUsdt = +(u.balanceUsdt - feeUsdt).toFixed(4);
        await env.SMM_DATA.put("user_" + uid, JSON.stringify(u));
      }
      const msg = { id: "MSG-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), uid, pseudo: cleanPseudo, avatar: String(avatar || "initial").slice(0, 16), text: cleanText, date: new Date().toISOString() };
      const all = JSON.parse((await env.SMM_DATA.get("chat_messages")) || "[]");
      all.push(msg);
      await env.SMM_DATA.put("chat_messages", JSON.stringify(all.slice(-200)));
      return json({ success: true, message: msg, user: u });
    }

    if (url.pathname.startsWith("/api/admin")) {
      if (!env.ADMIN_PASS || request.headers.get("Authorization") !== env.ADMIN_PASS) return json({ error: "Mot de passe incorrect" }, 401);

      if (url.pathname === "/api/admin/data") {
        const form = new URLSearchParams({ key: env.PRM_API_KEY, action: "services" });
        const services = await fetch(PRM_URL, { method: "POST", body: form }).then(r => r.json());
        const deposits = JSON.parse((await env.SMM_DATA.get("pending_deposits")) || "[]");
        const uids = JSON.parse((await env.SMM_DATA.get("users_list")) || "[]");
        const users = [];
        for (const id of uids.slice(0, 100)) {
          const u = JSON.parse((await env.SMM_DATA.get("user_" + id)) || "null");
          if (u) users.push(u);
        }
        return json({ config: cfg, services: Array.isArray(services) ? services : [], deposits, users });
      }

      if (url.pathname === "/api/admin/chat-delete" && request.method === "POST") {
        const { id } = await request.json();
        const all = JSON.parse((await env.SMM_DATA.get("chat_messages")) || "[]");
        await env.SMM_DATA.put("chat_messages", JSON.stringify(all.filter(m => m.id !== id)));
        return json({ success: true });
      }

      if (url.pathname === "/api/admin/config" && request.method === "POST") {
        await env.SMM_DATA.put("config", JSON.stringify(await request.json()));
        return json({ success: true });
      }

      if (url.pathname === "/api/admin/balance" && request.method === "POST") {
        const { uid, deltaUsdt } = await request.json();
        const u = JSON.parse((await env.SMM_DATA.get("user_" + uid)) || "null");
        if (!u) return json({ error: "Utilisateur introuvable" }, 404);
        u.balanceUsdt = Math.max(0, +(u.balanceUsdt + Number(deltaUsdt)).toFixed(4));
        await env.SMM_DATA.put("user_" + uid, JSON.stringify(u));
        return json({ success: true, user: u });
      }

      if (url.pathname === "/api/admin/deposit-action" && request.method === "POST") {
        const { depId, action, reason } = await request.json();
        const deps = JSON.parse((await env.SMM_DATA.get("pending_deposits")) || "[]");
        const idx = deps.findIndex(d => d.id === depId);
        if (idx === -1) return json({ error: "Dépôt introuvable" }, 404);
        const d = deps[idx];
        const u = JSON.parse((await env.SMM_DATA.get("user_" + d.uid)) || "null");

        if (action === "APPROVE") {
          d.status = "APPROVED";
          if (u) {
            u.balanceUsdt = +(u.balanceUsdt + Number(d.amountUsdt)).toFixed(4);
            const ud = u.deposits.find(x => x.id === depId);
            if (ud) ud.status = "APPROVED";
            await env.SMM_DATA.put("user_" + d.uid, JSON.stringify(u));
          }
        } else {
          d.status = "REJECTED";
          d.rejectReason = reason || "Transfert non reçu";
          if (u) {
            const ud = u.deposits.find(x => x.id === depId);
            if (ud) { ud.status = "REJECTED"; ud.rejectReason = d.rejectReason; }
            await env.SMM_DATA.put("user_" + d.uid, JSON.stringify(u));
          }
        }
        await env.SMM_DATA.put("pending_deposits", JSON.stringify(deps));
        return json({ success: true });
      }
    }

    return new Response("API SMM Comptes Actifs", { headers: cors });
  }
};
        
