const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const TOKEN_2022_PROGRAM = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const LP_VAULT = "Gef1Ksf9TeBENeFKEYLioBGof27PdFEN4dNz56q8Pr8B";
const ALPHA_TREASURY = "9r58DckD4BEJYumdhyhGdSyyFeoYqUa3do5qQwz8c6jM";

const SITE_URL = "https://liusalworld.liusalnyc.workers.dev";
const FITCHECK_URL = SITE_URL + "/fitcheck.html";
const PUMPFUN_URL = "https://pump.fun/coin/" + LIUSAL_MINT;
const DEXSCREENER_URL = "https://dexscreener.com/solana/" + LIUSAL_MINT;
const ALPHA_INVITE_URL = "https://t.me/+DdudZf4w4vFkMzgx";
const COMMUNITY_GROUP_ID = "-1002110415268";
const FALLBACK_ADMIN_ID = "6737756981";
const FOUNDER_WALLET = "8AxmDchpeDoYqjGGWpMMxyH3S59gujRSUi223AeVL1HU";

const ALPHA_CNFT_PASSES = [
  {
    id: "alpha-1",
    name: "$LiuSal Alpha Pass #1 — Camo Crew",
    image: `${SITE_URL}/assets/cnf-burn-1.png`,
    rarity: "Alpha VIP"
  },
  {
    id: "alpha-2",
    name: "$LiuSal Alpha Pass #2 — Alien Drip",
    image: `${SITE_URL}/assets/cnf-burn-2.png`,
    rarity: "Alpha VIP"
  },
  {
    id: "alpha-3",
    name: "$LiuSal Alpha Pass #3 — Cosmic Vault",
    image: `${SITE_URL}/assets/cnf-burn-3.png`,
    rarity: "Alpha VIP"
  }
];

const HOLDER_BURN_PASSES = [
  {
    id: "pass-1",
    number: 1,
    name: "Alpha Holder Pass #1 — Emerald Camo",
    rarity: "Common",
    weight: 30,
    image: `${SITE_URL}/assets/alpha-holder-pass-1.png`
  },
  {
    id: "pass-2",
    number: 2,
    name: "Alpha Holder Pass #2 — Crimson Puffer",
    rarity: "Common",
    weight: 28,
    image: `${SITE_URL}/assets/alpha-holder-pass-2.png`
  },
  {
    id: "pass-3",
    number: 3,
    name: "Alpha Holder Pass #3 — Arctic Chrome",
    rarity: "Uncommon",
    weight: 18,
    image: `${SITE_URL}/assets/alpha-holder-pass-3.png`
  },
  {
    id: "pass-4",
    number: 4,
    name: "Alpha Holder Pass #4 — Solar Flame",
    rarity: "Uncommon",
    weight: 13,
    image: `${SITE_URL}/assets/alpha-holder-pass-4.png`
  },
  {
    id: "pass-5",
    number: 5,
    name: "Alpha Holder Pass #5 — Cyber Violet",
    rarity: "Rare",
    weight: 7,
    image: `${SITE_URL}/assets/alpha-holder-pass-5.png`
  },
  {
    id: "pass-6",
    number: 6,
    name: "Alpha Holder Pass #6 — Cosmic Sovereign",
    rarity: "Ultra Rare",
    weight: 4,
    image: `${SITE_URL}/assets/alpha-holder-pass-6.png`
  }
];

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
    }
  });
}

function buildMetadataJson(metaId) {
  const alphaMatch = ALPHA_CNFT_PASSES.find((p) => p.id === metaId);
  if (alphaMatch) {
    return {
      name: alphaMatch.name,
      symbol: "LIUSAL",
      description: `Official $LiuSal Alpha VIP Membership Pass. Grants private access to the $LiuSal Alpha Group (${ALPHA_INVITE_URL}) and FitCheck Studio perks.`,
      image: alphaMatch.image,
      external_url: SITE_URL,
      attributes: [
        { trait_type: "Tier", value: "Alpha VIP ($25)" },
        { trait_type: "Rarity", value: alphaMatch.rarity },
        { trait_type: "Alpha Invite", value: ALPHA_INVITE_URL },
        { trait_type: "Mint", value: LIUSAL_MINT }
      ],
      properties: {
        files: [{ uri: alphaMatch.image, type: "image/png" }],
        category: "image"
      }
    };
  }

  const holderMatch = HOLDER_BURN_PASSES.find((p) => p.id === metaId) || HOLDER_BURN_PASSES[0];
  return {
    name: holderMatch.name,
    symbol: "LIUSAL",
    description: `Earned by permanently burning $2 worth of $LiuSal on-chain. Collect all 6 Alpha Holder Passes for FREE IRL Merch at ${SITE_URL}. Private Alpha Chat: ${ALPHA_INVITE_URL}`,
    image: holderMatch.image,
    external_url: SITE_URL,
    attributes: [
      { trait_type: "Pass Number", value: `#${holderMatch.number} of 6` },
      { trait_type: "Rarity", value: holderMatch.rarity },
      { trait_type: "Unlock Method", value: "$2 $LiuSal On-Chain Burn" },
      { trait_type: "Alpha Invite", value: ALPHA_INVITE_URL }
    ],
    properties: {
      files: [{ uri: holderMatch.image, type: "image/png" }],
      category: "image"
    }
  };
}

function pickWeightedPass(ownedNumbers) {
  const unowned = HOLDER_BURN_PASSES.filter((p) => !ownedNumbers.includes(p.number));
  const pool = unowned.length > 0 ? unowned : HOLDER_BURN_PASSES;
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    roll -= pool[i].weight;
    if (roll <= 0) return pool[i];
  }
  return pool[0];
}

async function mintHeliusCnft(rpcUrl, ownerWallet, passObj, isAlpha) {
  if (!rpcUrl) return { ok: false, error: "Missing SOLANA_RPC_URL" };
  const metaUri = `${SITE_URL}/.netlify/functions/mint-rewards?meta=${passObj.id}`;
  const description = isAlpha
    ? `Official $LiuSal Alpha VIP Pass! Copy-paste your private Telegram invite link: ${ALPHA_INVITE_URL}`
    : `Official $LiuSal Burn Collectible (${passObj.rarity})! Collect all 6 passes for FREE IRL Merch at ${SITE_URL}. Alpha Group: ${ALPHA_INVITE_URL}`;

  const attributes = isAlpha
    ? [
        { trait_type: "Tier", value: "Alpha VIP ($25)" },
        { trait_type: "Invite Link", value: ALPHA_INVITE_URL }
      ]
    : [
        { trait_type: "Pass", value: `#${passObj.number} of 6` },
        { trait_type: "Rarity", value: passObj.rarity },
        { trait_type: "Invite Link", value: ALPHA_INVITE_URL }
      ];

  try {
    const res = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "liusal-cnft-mint",
        method: "mintCompressedNft",
        params: {
          name: passObj.name,
          symbol: "LIUSAL",
          owner: ownerWallet,
          description,
          attributes,
          imageUrl: passObj.image,
          externalUrl: SITE_URL,
          uri: metaUri,
          sellerFeeBasisPoints: 500,
          confirmTransaction: true
        }
      })
    });
    const data = await res.json();
    if (data && data.result && data.result.assetId) {
      return { ok: true, assetId: data.result.assetId, signature: data.result.signature || null };
    }
    return { ok: false, error: JSON.stringify(data.error || data) };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

async function sendTelegramMessage(botToken, chatId, text, replyMarkup, parseMode = "HTML") {
  if (!botToken) return;
  const cleanToken = String(botToken).trim();
  const apiUrl = `https://api.telegram.org/bot${cleanToken}/sendMessage`;
  const payload = {
    chat_id: chatId,
    text,
    disable_web_page_preview: true
  };
  if (parseMode) payload.parse_mode = parseMode;
  if (replyMarkup) payload.reply_markup = replyMarkup;

  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!data.ok && parseMode) {
    delete payload.parse_mode;
    payload.text = text.replace(/<[^>]*>/g, "");
    await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  }
}

async function sendTelegramAlert(botToken, chatIds, text, buttonText, buttonUrl) {
  if (!botToken) return;
  const uniqueIds = Array.from(new Set(chatIds.filter(Boolean)));
  for (let i = 0; i < uniqueIds.length; i++) {
    try {
      await sendTelegramMessage(botToken, uniqueIds[i], text, {
        inline_keyboard: [[{ text: buttonText, url: buttonUrl }]]
      }, "HTML");
    } catch (_) {}
  }
}

async function fetchLivePriceData() {
  const headers = {
    "Accept": "application/json",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
  };

  const sources = [
    fetch("https://api.dexscreener.com/latest/dex/tokens/" + LIUSAL_MINT, { headers }).then(r => r.ok ? r.json() : null).catch(() => null),
    fetch("https://api.dexscreener.com/tokens/v1/solana/" + LIUSAL_MINT, { headers }).then(r => r.ok ? r.json() : null).catch(() => null),
    fetch("https://frontend-api-v3.pump.fun/coins/" + LIUSAL_MINT, { headers }).then(r => r.ok ? r.json() : null).catch(() => null),
    fetch("https://frontend-api.pump.fun/coins/" + LIUSAL_MINT, { headers }).then(r => r.ok ? r.json() : null).catch(() => null),
    fetch("https://api.geckoterminal.com/api/v2/networks/solana/tokens/" + LIUSAL_MINT, { headers }).then(r => r.ok ? r.json() : null).catch(() => null)
  ];

  const [dex1, dex2, pump3, pump1, gecko] = await Promise.race([
    Promise.all(sources),
    new Promise(resolve => setTimeout(() => resolve([null, null, null, null, null]), 3500))
  ]);

  let priceUsd = 0;
  let marketCap = 0;
  let liquidityUsd = 0;
  let volume24h = 0;
  let priceChange24h = 0;

  const dexPairs = (dex1 && Array.isArray(dex1.pairs)) ? dex1.pairs : (Array.isArray(dex2) ? dex2 : []);
  const solPairs = dexPairs.filter(p => p && p.chainId === "solana");
  if (solPairs.length > 0) {
    solPairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
    const top = solPairs[0];
    priceUsd = parseFloat(top.priceUsd || "0");
    marketCap = parseFloat(top.marketCap || top.fdv || "0");
    liquidityUsd = parseFloat(top.liquidity?.usd || "0");
    volume24h = parseFloat(top.volume?.h24 || "0");
    priceChange24h = parseFloat(top.priceChange?.h24 || "0");
  }

  if (!priceUsd || priceUsd <= 0) {
    const coin = (pump3 && pump3.usd_market_cap) ? pump3 : ((pump1 && pump1.usd_market_cap) ? pump1 : null);
    if (coin) {
      const usdMcap = parseFloat(coin.usd_market_cap || "0");
      const totalSupply = coin.total_supply ? Number(coin.total_supply) / 1e6 : 1000000000;
      if (usdMcap > 0 && totalSupply > 0) {
        marketCap = usdMcap;
        priceUsd = usdMcap / totalSupply;
      }
    }
  }

  if ((!priceUsd || priceUsd <= 0) && gecko && gecko.data && gecko.data.attributes) {
    const attr = gecko.data.attributes;
    priceUsd = parseFloat(attr.price_usd || "0");
    marketCap = parseFloat(attr.market_cap_usd || attr.fdv_usd || "0");
    volume24h = parseFloat(attr.volume_usd?.h24 || "0");
  }

  return { priceUsd, marketCap, liquidityUsd, volume24h, priceChange24h };
}

async function buildPriceHtml() {
  const { priceUsd, marketCap, liquidityUsd, volume24h, priceChange24h } = await fetchLivePriceData();
  if (!priceUsd || priceUsd <= 0) {
    return (
      `📈 <b>$LiuSal LIVE CHART &amp; MARKET STATS</b>
` +
      `• Status: <b>Live on Pump.fun Bonding Curve</b>
` +
      `• Mint: <code>${LIUSAL_MINT}</code>

` +
      `Tap below to view real-time price &amp; candles:`
    );
  }

  const formattedPrice = priceUsd < 0.01 ? priceUsd.toFixed(9).replace(/0+$/, "") : priceUsd.toFixed(4);
  const formattedMcap = "$" + marketCap.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formattedLiq = liquidityUsd > 0 ? "$" + Math.round(liquidityUsd).toLocaleString("en-US") : "Pump.fun Curve";
  const formattedVol = volume24h > 0 ? "$" + volume24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "Live";

  return (
    `📈 <b>$LiuSal LIVE CHART &amp; MARKET STATS</b>
` +
    `• Price: <b>$${formattedPrice}</b>
` +
    `• Market Cap: <b>${formattedMcap}</b>
` +
    `• Liquidity: <b>${formattedLiq}</b>
` +
    `• 24h Volume: <b>${formattedVol}</b>
` +
    `• 24h Change: <b>${priceChange24h}%</b>
` +
    `• Mint: <code>${LIUSAL_MINT}</code>`
  );
}

async function handleCheckBalance(request, env) {
  const url = new URL(request.url);
  const wallet = (url.searchParams.get("wallet") || "").trim();
  if (!wallet) {
    return jsonResponse({ error: "Missing wallet parameter" }, 400);
  }

  const rpcList = [
    env.SOLANA_RPC_URL ? String(env.SOLANA_RPC_URL).trim() : "",
    "https://api.mainnet-beta.solana.com",
    "https://solana-rpc.publicnode.com",
    "https://rpc.ankr.com/solana"
  ].filter(Boolean);

  for (let i = 0; i < rpcList.length; i++) {
    try {
      const res = await fetch(rpcList[i], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getParsedTokenAccountsByOwner",
          params: [
            wallet,
            { mint: LIUSAL_MINT },
            { encoding: "jsonParsed" }
          ]
        })
      });

      const data = await res.json();
      const accounts = data && data.result && data.result.value ? data.result.value : [];
      if (accounts.length > 0) {
        let total = 0;
        let bestAcct = null;
        let bestAmt = 0;
        let decimals = 6;
        let programId = TOKEN_2022_PROGRAM;

        for (let j = 0; j < accounts.length; j++) {
          const item = accounts[j];
          const info = item.account?.data?.parsed?.info;
          const tokenAmt = info?.tokenAmount || {};
          const uiAmt = parseFloat(tokenAmt.uiAmountString || tokenAmt.uiAmount || "0");
          total += uiAmt;
          if (uiAmt >= bestAmt) {
            bestAmt = uiAmt;
            bestAcct = item.pubkey;
            decimals = tokenAmt.decimals ?? 6;
            programId = item.account.owner || programId;
          }
        }

        if (total > 0) {
          return jsonResponse({
            totalUiAmount: total,
            decimals,
            programIdStr: programId,
            sourceTokenAccount: bestAcct
          });
        }
      }
    } catch (_) {}
  }

  return jsonResponse({
    totalUiAmount: 0,
    decimals: 6,
    programIdStr: TOKEN_2022_PROGRAM,
    sourceTokenAccount: null
  });
}

async function handleMintRewards(request, env) {
  if (request.method === "OPTIONS") {
    return jsonResponse({}, 200);
  }

  const url = new URL(request.url);
  const metaParam = url.searchParams.get("meta");
  if (metaParam) {
    return jsonResponse(buildMetadataJson(metaParam), 200);
  }

  const rpcUrl = env.SOLANA_RPC_URL ? String(env.SOLANA_RPC_URL).trim() : "";
  const botToken = env.TELEGRAM_BOT_TOKEN ? String(env.TELEGRAM_BOT_TOKEN).trim() : "";
  const adminId = env.ADMIN_TELEGRAM_ID ? String(env.ADMIN_TELEGRAM_ID).trim() : FALLBACK_ADMIN_ID;

  let body = {};
  if (request.method === "POST") {
    try {
      body = await request.json();
    } catch (_) {}
  }

  const action = body.action || url.searchParams.get("action") || "";

  if (action === "blockhash") {
    try {
      const res = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getLatestBlockhash",
          params: [{ commitment: "confirmed" }]
        })
      });
      const data = await res.json();
      const val = data?.result?.value;
      return jsonResponse({
        blockhash: val ? val.blockhash : null,
        lastValidBlockHeight: val ? val.lastValidBlockHeight : null
      });
    } catch (err) {
      return jsonResponse({ error: String(err) }, 500);
    }
  }

  if (action === "status") {
    const sig = body.signature || url.searchParams.get("signature");
    try {
      const res = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getSignatureStatuses",
          params: [[sig], { searchTransactionHistory: true }]
        })
      });
      const data = await res.json();
      const statusObj = data?.result?.value ? data.result.value[0] : null;
      return jsonResponse({ status: statusObj });
    } catch (err) {
      return jsonResponse({ error: String(err) }, 500);
    }
  }

  const wallet = (body.wallet || "").trim();
  const txSignature = (body.signature || "").trim();
  const mode = body.mode || "burn";

  if (!wallet) {
    return jsonResponse({ error: "Missing wallet" }, 400);
  }

  const shortWallet = `${wallet.slice(0, 4)}...${wallet.slice(-4)}`;
  const solscanUrl = txSignature ? `https://solscan.io/tx/${txSignature}` : SITE_URL;

  if (mode === "alpha") {
    const chosenAlpha = ALPHA_CNFT_PASSES[Math.floor(Math.random() * ALPHA_CNFT_PASSES.length)];
    const mintResult = await mintHeliusCnft(rpcUrl, wallet, chosenAlpha, true);

    const msg =
      `🚨 <b>NEW $25 ALPHA VIP MEMBER!</b>

` +
      `👤 <b>Wallet:</b> <code>${shortWallet}</code>
` +
      `🎟️ <b>cNFT Dropped:</b> ${chosenAlpha.name}
` +
      `🔗 <b>Proof:</b> <a href="${solscanUrl}">View on Solscan</a>`;

    await sendTelegramAlert(botToken, [COMMUNITY_GROUP_ID, adminId], msg, "🔓 Join $LiuSal Alpha ($25)", SITE_URL);

    return jsonResponse({
      ok: true,
      mode: "alpha",
      pass: chosenAlpha,
      inviteUrl: ALPHA_INVITE_URL,
      minted: mintResult
    });
  }

  const ownedNumbers = Array.isArray(body.ownedNumbers) ? body.ownedNumbers : [];
  const rolledPass = pickWeightedPass(ownedNumbers);
  const mintResult = await mintHeliusCnft(rpcUrl, wallet, rolledPass, false);
  const newCount = Array.from(new Set([...ownedNumbers, rolledPass.number])).length;

  const burnMsg =
    `🔥 <b>NEW $2 $LiuSal ON-CHAIN BURN!</b>

` +
    `👤 <b>Burner:</b> <code>${shortWallet}</code>
` +
    `🃏 <b>Unlocked:</b> ${rolledPass.name} (<i>${rolledPass.rarity}</i>)
` +
    `📊 <b>Set Progress:</b> ${newCount}/6 Alpha Passes (6/6 = FREE IRL Merch!)
` +
    `🔗 <b>Burn Proof:</b> <a href="${solscanUrl}">View on Solscan</a>`;

  await sendTelegramAlert(botToken, [COMMUNITY_GROUP_ID, adminId], burnMsg, "🔥 Burn $2 & Collect All 6 Passes", SITE_URL);

  return jsonResponse({
    ok: true,
    mode: "burn",
    pass: rolledPass,
    minted: mintResult
  });
}

async function handleClaimStuck(request, env) {
  const url = new URL(request.url);
  const rpcUrl = env.SOLANA_RPC_URL ? String(env.SOLANA_RPC_URL).trim() : "";
  if (!rpcUrl) {
    return jsonResponse({ ok: false, error: "SOLANA_RPC_URL is missing in Cloudflare Secrets" }, 500);
  }

  const targetWallet = (url.searchParams.get("wallet") || FOUNDER_WALLET).trim();
  const pass5 = HOLDER_BURN_PASSES.find((p) => p.number === 5);
  const pass1 = HOLDER_BURN_PASSES.find((p) => p.number === 1);

  const res5 = await mintHeliusCnft(rpcUrl, targetWallet, pass5, false);
  const res1 = await mintHeliusCnft(rpcUrl, targetWallet, pass1, false);

  return jsonResponse({
    ok: res5.ok && res1.ok,
    wallet: targetWallet,
    delivered: [
      { pass: pass5.name, result: res5 },
      { pass: pass1.name, result: res1 }
    ]
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/claim-stuck") {
      return handleClaimStuck(request, env);
    }

    if (url.pathname === "/check-balance" || url.pathname === "/.netlify/functions/check-balance") {
      return handleCheckBalance(request, env);
    }

    if (url.pathname === "/mint-rewards" || url.pathname === "/.netlify/functions/mint-rewards") {
      return handleMintRewards(request, env);
    }

    if (url.pathname === "/telegram-webhook" || url.pathname === "/.netlify/functions/telegram-webhook") {
      const botToken = env.TELEGRAM_BOT_TOKEN ? String(env.TELEGRAM_BOT_TOKEN).trim() : "";
      if (request.method !== "POST") {
        return jsonResponse({
          status: "LiuSal Telegram Webhook Active",
          tokenLoaded: Boolean(botToken),
          rpcLoaded: Boolean(env.SOLANA_RPC_URL)
        });
      }

      try {
        const update = await request.json();
        const msg = update.message || update.edited_message;
        if (!msg || !msg.text) {
          return new Response("OK", { status: 200 });
        }

        const chatId = msg.chat.id;
        const rawText = msg.text.trim();
        const parts = rawText.split(/\s+/);
        const cmdToken = parts[0].toLowerCase();
        const cmd = cmdToken.includes("@") ? cmdToken.split("@")[0] : cmdToken;
        const hasExtraArgs = parts.length > 1;

        if (cmd === "/start" || (cmd === "/play" && !hasExtraArgs)) {
          await sendTelegramMessage(
            botToken,
            chatId,
            "👽🚐 <b>ENTER $LiuSal WORLD NOW</b>
Dress your alien, walk the showroom, chill in the camo pods, and check live vaults.

🔥 <b>$2 $LiuSal Burn:</b> Mint 1 of 6 Alpha NFTs per burn — collect all <b>6 NFTs</b> to claim <b>FREE IRL Merch</b>!",
            {
              inline_keyboard: [
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }],
                [{ text: "🔥 Burn $2 & Collect 6 NFTs", url: SITE_URL }],
                [{ text: "✨ Open 3D & AI FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/burn" || cmd === "/nft" || cmd === "/merch") {
          const { priceUsd } = await fetchLivePriceData();
          const burnEstimate = priceUsd > 0
            ? `≈ <b>${Math.round(2 / priceUsd).toLocaleString("en-US")} $LiuSal</b> at live price`
            : "Calculated live at checkout";
          await sendTelegramMessage(
            botToken,
            chatId,
            `🔥👕 <b>$2 $LiuSal BURN → 6-NFT FREE IRL MERCH COLLECTION</b>

` +
            `• <b>Burn Cost:</b> $2 USD in $LiuSal (${burnEstimate})
` +
            `• <b>Instant Reward:</b> 1 Official $LiuSal Alpha Holder NFT minted straight to your Solana wallet
` +
            `• <b>Grand Reward:</b> Collect all <b>6 NFTs</b> to unlock <b>FREE IRL $LiuSal Merch</b> + Private Alpha Access!
` +
            `• <b>Mint CA:</b> <code>${LIUSAL_MINT}</code>`,
            {
              inline_keyboard: [
                [{ text: "🔥 Burn $2 & Mint NFT Now", url: SITE_URL }],
                [{ text: "💊 Buy $LiuSal on Pump.fun", url: PUMPFUN_URL }]
              ]
            }
          );
        } else if (cmd === "/fitcheck") {
          await sendTelegramMessage(
            botToken,
            chatId,
            "👕✨ <b>$LiuSal 3D &amp; AI FitCheck Studio</b>

Upload any 2D shirt, hoodie, or jacket and tailor it onto your alien character with Gemini AI.",
            {
              inline_keyboard: [
                [{ text: "✨ Launch 3D FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/alpha") {
          await sendTelegramMessage(
            botToken,
            chatId,
            `🔐 <b>$LiuSal Private Alpha Group ($25 in $LiuSal)</b>

Connect your Solana wallet in-game and send ~$25 in $LiuSal to the verified Alpha Treasury (<code>${ALPHA_TREASURY}</code>) to unlock your private invite link automatically.`,
            {
              inline_keyboard: [
                [{ text: "🔒 Pay $25 & Mint Alpha Pass", url: SITE_URL }]
              ]
            }
          );
        } else if (cmd === "/price") {
          const priceHtml = await buildPriceHtml();
          await sendTelegramMessage(botToken, priceHtml, {
            inline_keyboard: [
              [
                { text: "📊 DexScreener Live", url: DEXSCREENER_URL },
                { text: "💊 Buy on Pump.fun", url: PUMPFUN_URL }
              ],
              [{ text: "🔥 Burn $2 for NFT (6 = Free Merch)", url: SITE_URL }]
            ]
          });
        } else if (cmd === "/buy") {
          await sendTelegramMessage(
            botToken,
            chatId,
            `💊 <b>Buy $LiuSal on Pump.fun Bonding Curve</b>

Contract Address (Token-2022):
<code>${LIUSAL_MINT}</code>`,
            {
              inline_keyboard: [
                [{ text: "💊 Buy on Pump.fun", url: PUMPFUN_URL }],
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }]
              ]
            }
          );
        } else if (cmd === "/vault" || cmd === "/vaults") {
          await sendTelegramMessage(
            botToken,
            chatId,
            `🛡️ <b>$LiuSal Verified On-Chain Vaults</b>

• <b>Mint:</b> <code>${LIUSAL_MINT}</code>
• <b>LP Vault:</b> <code>${LP_VAULT}</code>
• <b>Alpha Treasury:</b> <code>${ALPHA_TREASURY}</code>`,
            {
              inline_keyboard: [
                [{ text: "🔍 Inspect Mint on Solscan", url: "https://solscan.io/token/" + LIUSAL_MINT }],
                [{ text: "🔍 Inspect Alpha Vault", url: "https://solscan.io/account/" + ALPHA_TREASURY }]
              ]
            }
          );
        }

        return new Response("OK", { status: 200 });
      } catch (err) {
        return new Response("Handled: " + err.message, { status: 200 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
