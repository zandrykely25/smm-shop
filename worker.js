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
    const TRON_API = ["https:/", "https://tronscanapi.com", "api", "transaction-info?hash="].join("/");

    const defaultCfg = {
      siteName: "PRM MADAGASCAR",
      rateAr: 4900,
      marginPercent: 100,
      minOrderUsdt: 0.2,
      telegramUrl: "https://t.me",
      usdtBep20: "0xVOTRE_ADRESSE_BEP20",
      usdtTrc20: "TVOTRE_ADRESSE_TRC20",
      yasNumber: "034 00 000 00",
      orangeNumber: "032 00 000 00",
      airtelNumber: "033 00 000 00",
      allowedCategories: [],
      hiddenServices: [],
      customNames: {}
    };

    let cfg = defaultCfg;
    if (env.SMM_DATA) {
      const saved = await env.SMM_DATA.get("config");
      if (saved) cfg = { ...defaultCfg, ...JSON.parse(saved) };
    }

    // 1. Catalogue boutique public
    if (url.pathname === "/api/shop" && request.method === "GET") {
      if (!env.PRM_API_KEY) return json({ error: "Clé PRM_API_KEY non configurée dans Cloudflare" }, 500);
      const form = new URLSearchParams({ key: env.PRM_API_KEY, action: "services" });
      const res = await fetch(PRM_URL, { method: "POST", body: form });
      const rawServices = await res.json();

      if (!Array.isArray(rawServices)) {
        return json({ error: rawServices.error || "Erreur de connexion à PRM4U" }, 400);
      }

      const services = rawServices
        .filter(s => !cfg.hiddenServices.includes(String(s.service)))
        .filter(s => cfg.allowedCategories.length === 0 || cfg.allowedCategories.includes(s.category))
        .map(s => {
          const baseRate = parseFloat(s.rate) || 0;
          const finalRate = +(baseRate * (1 + cfg.marginPercent / 100)).toFixed(4);
          return {
            ...s,
            name: cfg.customNames[String(s.service)] || s.name,
            rate: finalRate,
            rateAr: Math.ceil(finalRate * cfg.rateAr)
          };
        });

      return json({
        config: {
          siteName: cfg.siteName,
          rateAr: cfg.rateAr,
          minOrderUsdt: cfg.minOrderUsdt,
          telegramUrl: cfg.telegramUrl,
          usdtBep20: cfg.usdtBep20,
          usdtTrc20: cfg.usdtTrc20,
          yasNumber: cfg.yasNumber,
          orangeNumber: cfg.orangeNumber,
          airtelNumber: cfg.airtelNumber
        },
        services
      });
    }

    // 2. Nouvelle commande (Crypto Auto ou Mobile Money Manuel)
    if (url.pathname === "/api/order" && request.method === "POST") {
      const body = await request.json();
      const orderId = "CMD-" + Date.now().toString().slice(-6);

      if (body.method === "USDT_BEP20" || body.method === "USDT_TRC20") {
        const txid = (body.txid || "").trim();
        if (!txid) return json({ error: "Transaction ID manquant" }, 400);
        if (await env.SMM_DATA.get("tx_" + txid)) {
          return json({ error: "Ce Transaction ID a déjà été utilisé" }, 400);
        }

        let valid = false;

        if (body.method === "USDT_BEP20") {
          const rpcRes = await fetch(BSC_RPC, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [txid] })
          });
          const rpc = await rpcRes.json();

          if (rpc.result && rpc.result.status === "0x1") {
            const target = cfg.usdtBep20.toLowerCase().replace("0x", "").padStart(64, "0");
            const usdtContract = "0x55d398326f99059ff775485246999027b3197955";
            const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

            const log = (rpc.result.logs || []).find(
              l =>
                l.address &&
                l.address.toLowerCase() === usdtContract &&
                l.topics &&
                l.topics[0] === transferTopic &&
                l.topics[2] &&
                l.topics[2].toLowerCase().endsWith(target)
            );
            if (log) {
              const paid = parseInt(log.data, 16) / 1e18;
              if (paid >= Number(body.amountUsdt) * 0.98) valid = true;
            }
          }
        } else if (body.method === "USDT_TRC20") {
          const tronRes = await fetch(TRON_API + encodeURIComponent(txid));
          const tron = await tronRes.json();

          if (tron && tron.contractRet === "SUCCESS" && Array.isArray(tron.trc20TransferInfo)) {
            const tr = tron.trc20TransferInfo.find(
              t => t.contract_address === "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t" && t.to_address === cfg.usdtTrc20
            );
            if (tr && Number(tr.amount_str) / 1e6 >= Number(body.amountUsdt) * 0.98) valid = true;
          }
        }

        if (!valid) {
          return json({ error: "Transaction introuvable, non confirmée ou montant insuffisant." }, 400);
        }

        const form = new URLSearchParams({
          key: env.PRM_API_KEY,
          action: "add",
          service: String(body.service),
          link: String(body.link),
          quantity: String(body.quantity)
        });
        const prmRes = await fetch(PRM_URL, { method: "POST", body: form });
        const prm = await prmRes.json();
        if (!prm.order) return json({ error: prm.error || "Erreur lors de l'envoi chez PRM4U" }, 400);

        await env.SMM_DATA.put("tx_" + txid, orderId);
        const order = { ...body, id: orderId, status: "APPROVED", prmOrder: prm.order, date: new Date().toISOString() };
        await env.SMM_DATA.put("order_" + orderId, JSON.stringify(order));
        return json({ success: true, orderId, prmOrder: prm.order });
      }

      // Mobile Money (En attente de validation admin)
      const order = { ...body, id: orderId, status: "PENDING", date: new Date().toISOString() };
      const list = JSON.parse((await env.SMM_DATA.get("pending_orders")) || "[]");
      list.unshift(order);
      await env.SMM_DATA.put("pending_orders", JSON.stringify(list));
      await env.SMM_DATA.put("order_" + orderId, JSON.stringify(order));
      return json({ success: true, orderId, status: "PENDING" });
    }

    // 3. Suivi de commande client
    if (url.pathname === "/api/status" && request.method === "GET") {
      const id = (url.searchParams.get("id") || "").trim().toUpperCase();
      const order = JSON.parse((await env.SMM_DATA.get("order_" + id)) || "null");
      if (!order) return json({ error: "Commande introuvable" }, 404);
      if (order.prmOrder) {
        const form = new URLSearchParams({ key: env.PRM_API_KEY, action: "status", order: String(order.prmOrder) });
        const prmStatusRes = await fetch(PRM_URL, { method: "POST", body: form });
        order.prmStatus = await prmStatusRes.json();
      }
      return json(order);
    }

    // 4. Espace Admin sécurisé
    if (url.pathname.startsWith("/api/admin")) {
      if (!env.ADMIN_PASS || request.headers.get("Authorization") !== env.ADMIN_PASS) {
        return json({ error: "Mot de passe incorrect" }, 401);
      }

      if (url.pathname === "/api/admin/data") {
        const form = new URLSearchParams({ key: env.PRM_API_KEY, action: "services" });
        const services = await fetch(PRM_URL, { method: "POST", body: form }).then(r => r.json());
        const orders = JSON.parse((await env.SMM_DATA.get("pending_orders")) || "[]");
        return json({ config: cfg, services: Array.isArray(services) ? services : [], orders });
      }

      if (url.pathname === "/api/admin/config" && request.method === "POST") {
        const newCfg = await request.json();
        await env.SMM_DATA.put("config", JSON.stringify(newCfg));
        return json({ success: true });
      }

      if (url.pathname === "/api/admin/action" && request.method === "POST") {
        const { orderId, action, reason } = await request.json();
        const orders = JSON.parse((await env.SMM_DATA.get("pending_orders")) || "[]");
        const idx = orders.findIndex(o => o.id === orderId);
        if (idx === -1) return json({ error: "Commande introuvable" }, 404);

        if (action === "APPROVE") {
          const o = orders[idx];
          const form = new URLSearchParams({
            key: env.PRM_API_KEY,
            action: "add",
            service: String(o.service),
            link: String(o.link),
            quantity: String(o.quantity)
          });
          const prm = await fetch(PRM_URL, { method: "POST", body: form }).then(r => r.json());
          if (!prm.order) return json({ error: prm.error || "Erreur PRM4U" }, 400);
          orders[idx].status = "APPROVED";
          orders[idx].prmOrder = prm.order;
        } else {
          orders[idx].status = "REJECTED";
          orders[idx].rejectReason = reason || "Paiement non reçu ou incorrect";
        }

        await env.SMM_DATA.put("pending_orders", JSON.stringify(orders));
        await env.SMM_DATA.put("order_" + orderId, JSON.stringify(orders[idx]));
        return json({ success: true, order: orders[idx] });
      }
    }

    return new Response("API SMM Active - Tout est opérationnel", { headers: cors });
  }
};
                                    
