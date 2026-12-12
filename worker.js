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
const OWNER_RECOVERY_WALLET = "8AxmDchpeDoYqjGGWpMMxyH3S59gujRSUi223AeVL1HU";

const PUBLIC_RPCS = [
  "https://api.mainnet-beta.solana.com",
  "https://solana-rpc.publicnode.com",
  "https://rpc.ankr.com/solana"
];

const ALPHA_CNFT_PASSES = [
  {
    id: "alpha-1",
    name: "$LiuSal Alpha Pass #1 — Camo Crew",
    image: SITE_URL + "/assets/cnf-burn-1.png",
    rarity: "Alpha VIP"
  },
  {
    id: "alpha-2",
    name: "$LiuSal Alpha Pass #2 — Alien Drip",
    image: SITE_URL + "/assets/cnf-burn-2.png",
    rarity: "Alpha VIP"
  },
  {
    id: "alpha-3",
    name: "$LiuSal Alpha Pass #3 — Cosmic Vault",
    image: SITE_URL + "/assets/cnf-burn-3.png",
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
    image: SITE_URL + "/assets/alpha-holder-pass-1.png"
  },
  {
    id: "pass-2",
    number: 2,
    name: "Alpha Holder Pass #2 — Crimson Puffer",
    rarity: "Common",
    weight: 28,
    image: SITE_URL + "/assets/alpha-holder-pass-2.png"
  },
  {
    id: "pass-3",
    number: 3,
    name: "Alpha Holder Pass #3 — Arctic Chrome",
    rarity: "Uncommon",
    weight: 18,
    image: SITE_URL + "/assets/alpha-holder-pass-3.png"
  },
  {
    id: "pass-4",
    number: 4,
    name: "Alpha Holder Pass #4 — Solar Flame",
    rarity: "Uncommon",
    weight: 13,
    image: SITE_URL + "/assets/alpha-holder-pass-4.png"
  },
  {
    id: "pass-5",
    number: 5,
    name: "Alpha Holder Pass #5 — Cyber Violet",
    rarity: "Rare",
    weight: 7,
    image: SITE_URL + "/assets/alpha-holder-pass-5.png"
  },
  {
    id: "pass-6",
    number: 6,
    name: "Alpha Holder Pass #6 — Cosmic Sovereign",
    rarity: "Ultra Rare",
    weight: 4,
    image: SITE_URL + "/assets/alpha-holder-pass-6.png"
  }
];

const CORS_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type"
};

function buildMetadataJson(metaId) {
  const alphaMatch = ALPHA_CNFT_PASSES.find((p) => p.id === metaId);
  if (alphaMatch) {
    return {
      name: alphaMatch.name,
      symbol: "LIUSAL",
      description: "Official $LiuSal Alpha VIP Membership Pass. Grants private access to the $LiuSal Alpha Group (" + ALPHA_INVITE_URL + ") and FitCheck Studio perks.",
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
    description: "Earned by permanently burning $2 worth of $LiuSal on-chain. Collect all 6 Alpha Holder Passes at " + SITE_URL + " for FREE IRL Merch. Private Alpha Chat: " + ALPHA_INVITE_URL,
    image: holderMatch.image,
    external_url: SITE_URL,
    attributes: [
      { trait_type: "Pass Number", value: "#" + holderMatch.number + " of 6" },
      { trait_type: "Rarity", value: holderMatch.rarity },
      { trait_type: "Unlock Method", value: "$2 $LiuSal On-Chain Burn" },
      { trait_type: "Set Reward", value: "Collect All 6 for FREE IRL Merch" },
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
  const metaUri = SITE_URL + "/mint-rewards?meta=" + passObj.id;
  const description = isAlpha
    ? "Official $LiuSal Alpha VIP Pass! Copy-paste your private Telegram invite link: " + ALPHA_INVITE_URL
    : "Official $LiuSal Burn Collectible (" + passObj.rarity + ")! Collect all 6 passes at " + SITE_URL + " for FREE IRL Merch. Alpha Group: " + ALPHA_INVITE_URL;

  const attributes = isAlpha
    ? [
        { trait_type: "Tier", value: "Alpha VIP ($25)" },
        { trait_type: "Invite Link", value: ALPHA_INVITE_URL }
      ]
    : [
        { trait_type: "Pass", value: "#" + passObj.number + " of 6" },
        { trait_type: "Rarity", value: passObj.rarity },
        { trait_type: "Reward", value: "6 Passes = FREE IRL Merch" },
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
          description: description,
          attributes: attributes,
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

async function sendTelegramAlert(botToken, chatIds, text, buttonText, buttonUrl) {
  if (!botToken) return;
  const cleanToken = botToken.trim();
  const uniqueIds = Array.from(new Set(chatIds.filter(Boolean)));
  for (let i = 0; i < uniqueIds.length; i++) {
    try {
      await fetch("https://api.telegram.org/bot" + cleanToken + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: uniqueIds[i],
          text: text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
          reply_markup: {
            inline_keyboard: [[{ text: buttonText, url: buttonUrl }]]
          }
        })
      });
    } catch (_) {}
  }
}

async function sendTelegramReply(botToken, chatId, htmlText, replyMarkup) {
  if (!botToken) return;
  const cleanToken = botToken.trim();
  const apiUrl = "https://api.telegram.org/bot" + cleanToken + "/sendMessage";
  const payload = {
    chat_id: chatId,
    text: htmlText,
    parse_mode: "HTML",
    disable_web_page_preview: true
  };
  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!data.ok) {
    const plainText = htmlText.replace(/<[^>]*>/g, "");
    const fallbackPayload = {
      chat_id: chatId,
      text: plainText,
      disable_web_page_preview: true
    };
    if (replyMarkup) {
      fallbackPayload.reply_markup = replyMarkup;
    }
    await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fallbackPayload)
    });
  }
}

async function fetchJsonFast(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36"
      }
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    clearTimeout(timer);
    return null;
  }
}

async function getLiveMarketStats() {
  const [dexPairsRes, dexTokenRes, pumpV3Res, pumpV1Res, geckoRes] = await Promise.all([
    fetchJsonFast("https://api.dexscreener.com/latest/dex/tokens/" + LIUSAL_MINT, 2500),
    fetchJsonFast("https://api.dexscreener.com/tokens/v1/solana/" + LIUSAL_MINT, 2500),
    fetchJsonFast("https://frontend-api-v3.pump.fun/coins/" + LIUSAL_MINT, 2500),
    fetchJsonFast("https://frontend-api.pump.fun/coins/" + LIUSAL_MINT, 2500),
    fetchJsonFast("https://api.geckoterminal.com/api/v2/networks/solana/tokens/" + LIUSAL_MINT, 2500)
  ]);

  let priceUsd = 0;
  let marketCap = 0;
  let liquidityUsd = 0;
  let volume24h = 0;
  let priceChange24h = 0;

  const dexList = (dexPairsRes && Array.isArray(dexPairsRes.pairs))
    ? dexPairsRes.pairs
    : (Array.isArray(dexTokenRes) ? dexTokenRes : []);
  const solPairs = dexList.filter((p) => p && p.chainId === "solana");
  if (solPairs.length > 0) {
    solPairs.sort((a, b) => ((b.liquidity && b.liquidity.usd) || 0) - ((a.liquidity && a.liquidity.usd) || 0));
    const top = solPairs[0];
    priceUsd = parseFloat(top.priceUsd || "0");
    marketCap = parseFloat(top.marketCap || top.fdv || "0");
    liquidityUsd = parseFloat((top.liquidity && top.liquidity.usd) || "0");
    volume24h = parseFloat((top.volume && top.volume.h24) || "0");
    priceChange24h = parseFloat((top.priceChange && top.priceChange.h24) || "0");
  }

  if (!priceUsd || priceUsd <= 0) {
    const coin = (pumpV3Res && pumpV3Res.usd_market_cap) ? pumpV3Res : pumpV1Res;
    if (coin && coin.usd_market_cap) {
      const usdMcap = parseFloat(coin.usd_market_cap || "0");
      const totalSupply = coin.total_supply ? Number(coin.total_supply) / 1e6 : 1000000000;
      if (usdMcap > 0 && totalSupply > 0) {
        marketCap = usdMcap;
        priceUsd = usdMcap / totalSupply;
      }
    }
  }

  if ((!priceUsd || priceUsd <= 0) && geckoRes && geckoRes.data && geckoRes.data.attributes) {
    const attrs = geckoRes.data.attributes;
    priceUsd = parseFloat(attrs.price_usd || "0");
    marketCap = parseFloat(attrs.market_cap_usd || attrs.fdv_usd || "0");
    liquidityUsd = parseFloat(attrs.total_reserve_in_usd || "0");
    volume24h = parseFloat((attrs.volume_usd && attrs.volume_usd.h24) || "0");
  }

  return { priceUsd, marketCap, liquidityUsd, volume24h, priceChange24h };
}

async function handleCheckBalance(url, env) {
  const wallet = (url.searchParams.get("wallet") || "").trim();
  if (!wallet) {
    return new Response(JSON.stringify({ error: "Missing wallet parameter" }), { status: 400, headers: CORS_HEADERS });
  }

  const rpcs = [env.SOLANA_RPC_URL].concat(PUBLIC_RPCS).filter(Boolean);
  for (let i = 0; i < rpcs.length; i++) {
    try {
      const res = await fetch(rpcs[i], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getParsedTokenAccountsByOwner",
          params: [wallet, { mint: LIUSAL_MINT }, { encoding: "jsonParsed" }]
        })
      });
      const data = await res.json();
      const accounts = (data && data.result && data.result.value) ? data.result.value : [];
      if (accounts.length > 0) {
        let total = 0;
        let bestAcct = null;
        let bestAmt = 0;
        let decimals = 6;
        let programId = TOKEN_2022_PROGRAM;

        for (let j = 0; j < accounts.length; j++) {
          const item = accounts[j];
          const info = item.account && item.account.data && item.account.data.parsed && item.account.data.parsed.info;
          const tokenAmt = (info && info.tokenAmount) ? info.tokenAmount : {};
          const uiAmt = parseFloat(tokenAmt.uiAmountString || tokenAmt.uiAmount || "0");
          total += uiAmt;
          if (uiAmt >= bestAmt) {
            bestAmt = uiAmt;
            bestAcct = item.pubkey;
            decimals = (tokenAmt.decimals !== undefined) ? tokenAmt.decimals : 6;
            programId = item.account.owner || programId;
          }
        }

        if (total > 0) {
          return new Response(JSON.stringify({
            totalUiAmount: total,
            decimals: decimals,
            programIdStr: programId,
            sourceTokenAccount: bestAcct
          }), { status: 200, headers: CORS_HEADERS });
        }
      }
    } catch (_) {}
  }

  return new Response(JSON.stringify({
    totalUiAmount: 0,
    decimals: 6,
    programIdStr: TOKEN_2022_PROGRAM,
    sourceTokenAccount: null
  }), { status: 200, headers: CORS_HEADERS });
}

async function handleMintRewards(request, url, env) {
  if (request.method === "OPTIONS") {
    return new Response("", { status: 200, headers: CORS_HEADERS });
  }

  const metaParam = url.searchParams.get("meta");
  if (metaParam) {
    return new Response(JSON.stringify(buildMetadataJson(metaParam)), { status: 200, headers: CORS_HEADERS });
  }

  const rpcUrl = env.SOLANA_RPC_URL;
  const botToken = env.TELEGRAM_BOT_TOKEN;
  const adminId = env.ADMIN_TELEGRAM_ID || FALLBACK_ADMIN_ID;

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
      const val = data && data.result && data.result.value;
      return new Response(JSON.stringify({
        blockhash: val ? val.blockhash : null,
        lastValidBlockHeight: val ? val.lastValidBlockHeight : null
      }), { status: 200, headers: CORS_HEADERS });
    } catch (err) {
      return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: CORS_HEADERS });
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
      const statusObj = (data && data.result && data.result.value) ? data.result.value[0] : null;
      return new Response(JSON.stringify({ status: statusObj }), { status: 200, headers: CORS_HEADERS });
    } catch (err) {
      return new Response(JSON.stringify({ error: String(err) }), { status: 500, headers: CORS_HEADERS });
    }
  }

  const wallet = (body.wallet || "").trim();
  const txSignature = (body.signature || "").trim();
  const mode = body.mode || "burn";

  if (!wallet) {
    return new Response(JSON.stringify({ error: "Missing wallet" }), { status: 400, headers: CORS_HEADERS });
  }

  const shortWallet = wallet.slice(0, 4) + "..." + wallet.slice(-4);
  const solscanUrl = txSignature ? ("https://solscan.io/tx/" + txSignature) : SITE_URL;

  if (mode === "alpha") {
    const chosenAlpha = ALPHA_CNFT_PASSES[Math.floor(Math.random() * ALPHA_CNFT_PASSES.length)];
    const mintResult = await mintHeliusCnft(rpcUrl, wallet, chosenAlpha, true);

    const msg =
      "🚨 <b>NEW $25 ALPHA VIP MEMBER!</b>\n\n" +
      "👤 <b>Wallet:</b> <code>" + shortWallet + "</code>\n" +
      "🎟️ <b>cNFT Dropped:</b> " + chosenAlpha.name + "\n" +
      "🔗 <b>Proof:</b> <a href=\"" + solscanUrl + "\">View on Solscan</a>";

    await sendTelegramAlert(botToken, [COMMUNITY_GROUP_ID, adminId], msg, "🔓 Join $LiuSal Alpha ($25)", SITE_URL);

    return new Response(JSON.stringify({
      ok: true,
      mode: "alpha",
      pass: chosenAlpha,
      inviteUrl: ALPHA_INVITE_URL,
      minted: mintResult
    }), { status: 200, headers: CORS_HEADERS });
  }

  const ownedNumbers = Array.isArray(body.ownedNumbers) ? body.ownedNumbers : [];
  const rolledPass = pickWeightedPass(ownedNumbers);
  const mintResult = await mintHeliusCnft(rpcUrl, wallet, rolledPass, false);
  const newCount = Array.from(new Set(ownedNumbers.concat([rolledPass.number]))).length;

  const burnMsg =
    "🔥 <b>NEW $2 $LiuSal ON-CHAIN BURN!</b>\n\n" +
    "👤 <b>Burner:</b> <code>" + shortWallet + "</code>\n" +
    "🃏 <b>Unlocked:</b> " + rolledPass.name + " (<i>" + rolledPass.rarity + "</i>)\n" +
    "📊 <b>Set Progress:</b> " + newCount + "/6 Alpha Passes (6 = FREE IRL Merch)\n" +
    "🔗 <b>Burn Proof:</b> <a href=\"" + solscanUrl + "\">View on Solscan</a>";

  await sendTelegramAlert(botToken, [COMMUNITY_GROUP_ID, adminId], burnMsg, "🔥 Burn $2 & Collect All 6 Passes", SITE_URL);

  return new Response(JSON.stringify({
    ok: true,
    mode: "burn",
    pass: rolledPass,
    minted: mintResult
  }), { status: 200, headers: CORS_HEADERS });
}

async function handleClaimStuck(env) {
  const rpcUrl = env.SOLANA_RPC_URL;
  if (!rpcUrl) {
    return new Response(JSON.stringify({ ok: false, error: "SOLANA_RPC_URL missing in Cloudflare Secrets" }), { status: 500, headers: CORS_HEADERS });
  }
  const pass5 = HOLDER_BURN_PASSES.find((p) => p.id === "pass-5");
  const pass1 = HOLDER_BURN_PASSES.find((p) => p.id === "pass-1");

  const res5 = await mintHeliusCnft(rpcUrl, OWNER_RECOVERY_WALLET, pass5, false);
  const res1 = await mintHeliusCnft(rpcUrl, OWNER_RECOVERY_WALLET, pass1, false);

  return new Response(JSON.stringify({
    ok: Boolean(res5.ok && res1.ok),
    recipient: OWNER_RECOVERY_WALLET,
    pass5_CyberViolet: res5,
    pass1_EmeraldCamo: res1
  }, null, 2), { status: 200, headers: CORS_HEADERS });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/check-balance" || path === "/.netlify/functions/check-balance") {
      return handleCheckBalance(url, env);
    }

    if (path === "/mint-rewards" || path === "/.netlify/functions/mint-rewards") {
      return handleMintRewards(request, url, env);
    }

    if (path === "/claim-stuck") {
      return handleClaimStuck(env);
    }

    if (path === "/telegram-webhook" || path === "/.netlify/functions/telegram-webhook") {
      if (request.method !== "POST") {
        const tok = (env.TELEGRAM_BOT_TOKEN || "").trim();
        const rpc = (env.SOLANA_RPC_URL || "").trim();
        return new Response(JSON.stringify({
          status: "LiuSal Cloudflare Worker Active",
          tokenLoaded: tok.length > 10,
          tokenStartsWith: tok ? tok.slice(0, 6) + "..." : "MISSING",
          rpcLoaded: rpc.length > 15
        }), { status: 200, headers: CORS_HEADERS });
      }

      try {
        const botToken = env.TELEGRAM_BOT_TOKEN;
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
          await sendTelegramReply(
            botToken,
            chatId,
            "👽🚐 <b>ENTER $LiuSal WORLD NOW</b>\nDress your alien, walk the showroom, chill in the camo pods, and check live vaults.\n\n🔥 <b>$2 $LiuSal Burn Reward:</b> Burn $2 in $LiuSal per NFT — <b>collect all 6 NFTs to claim FREE IRL Merch!</b>",
            {
              inline_keyboard: [
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }],
                [{ text: "🔥 Burn $2 & Collect 6 NFTs", url: SITE_URL }],
                [{ text: "✨ Open 3D & AI FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/burn" || cmd === "/nft" || cmd === "/merch") {
          const stats = await getLiveMarketStats();
          let burnLine = "• Live Rate: <b>Check live chart for current $2 token quote</b>\n";
          if (stats.priceUsd > 0) {
            const tokensFor2Usd = Math.round(2 / stats.priceUsd).toLocaleString("en-US");
            burnLine = "• Current $2 Burn Amount: <b>~" + tokensFor2Usd + " $LiuSal</b>\n";
          }
          await sendTelegramReply(
            botToken,
            chatId,
            "🔥👕 <b>$2 $LiuSal BURN -> 6-NFT FREE IRL MERCH COLLECTION</b>\n\n" +
            "• Burn Cost: <b>$2 worth of $LiuSal</b> per NFT mint\n" +
            burnLine +
            "• Collection Goal: <b>Collect all 6 $LiuSal NFTs</b>\n" +
            "• Holder Reward: <b>FREE Official IRL $LiuSal Merch + Alpha Access</b>\n\n" +
            "Tap below to enter $LiuSal World, connect your wallet, and burn $2 in $LiuSal to mint your NFT!",
            {
              inline_keyboard: [
                [{ text: "🔥 Burn $2 & Mint NFT Now", url: SITE_URL }],
                [{ text: "💊 Buy $LiuSal on Pump.fun", url: PUMPFUN_URL }]
              ]
            }
          );
        } else if (cmd === "/fitcheck") {
          await sendTelegramReply(
            botToken,
            chatId,
            "👕✨ <b>$LiuSal 3D & AI FitCheck Studio</b>\n\nUpload any 2D shirt, hoodie, or jacket and tailor it onto your alien character with Gemini AI.",
            {
              inline_keyboard: [
                [{ text: "✨ Launch 3D FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/alpha") {
          await sendTelegramReply(
            botToken,
            chatId,
            "🔐 <b>$LiuSal Private Alpha Group ($25 in $LiuSal)</b>\n\nConnect your Solana wallet in-game and send ~$25 in $LiuSal to the verified Alpha Treasury (<code>" + ALPHA_TREASURY + "</code>) to unlock your private invite link automatically.",
            {
              inline_keyboard: [
                [{ text: "🔒 Pay $25 & Mint Alpha Pass", url: SITE_URL }]
              ]
            }
          );
        } else if (cmd === "/price") {
          const stats = await getLiveMarketStats();
          let priceText = "";
          if (stats.priceUsd > 0) {
            const formattedPrice = stats.priceUsd < 0.01 ? stats.priceUsd.toFixed(9).replace(/0+$/, "") : stats.priceUsd.toFixed(4);
            const formattedMcap = "$" + stats.marketCap.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            const formattedLiq = "$" + Math.round(stats.liquidityUsd).toLocaleString("en-US");
            const formattedVol = "$" + stats.volume24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            priceText =
              "📈 <b>$LiuSal LIVE CHART & MARKET STATS</b>\n" +
              "• Price: <b>$" + formattedPrice + "</b>\n" +
              "• Market Cap: <b>" + formattedMcap + "</b>\n" +
              "• Liquidity: <b>" + formattedLiq + "</b>\n" +
              "• 24h Volume: <b>" + formattedVol + "</b>\n" +
              "• 24h Change: <b>" + stats.priceChange24h + "%</b>\n" +
              "• Mint: <code>" + LIUSAL_MINT + "</code>";
          } else {
            priceText =
              "📈 <b>$LiuSal LIVE ON PUMP.FUN & DEXSCREENER</b>\n" +
              "• Contract (Token-2022): <code>" + LIUSAL_MINT + "</code>\n" +
              "• Tap <b>Pump.fun</b> or <b>DexScreener</b> below for live real-time price & market cap!";
          }

          await sendTelegramReply(
            botToken,
            chatId,
            priceText,
            {
              inline_keyboard: [
                [
                  { text: "📊 DexScreener Live", url: DEXSCREENER_URL },
                  { text: "💊 Buy on Pump.fun", url: PUMPFUN_URL }
                ],
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }]
              ]
            }
          );
        } else if (cmd === "/buy") {
          await sendTelegramReply(
            botToken,
            chatId,
            "💊 <b>Buy $LiuSal on Pump.fun Bonding Curve</b>\n\nContract Address (Token-2022):\n<code>" + LIUSAL_MINT + "</code>",
            {
              inline_keyboard: [
                [{ text: "💊 Buy on Pump.fun", url: PUMPFUN_URL }],
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }]
              ]
            }
          );
        } else if (cmd === "/vault" || cmd === "/vaults") {
          await sendTelegramReply(
            botToken,
            chatId,
            "🛡️ <b>$LiuSal Verified On-Chain Vaults</b>\n\n• <b>Mint:</b> <code>" + LIUSAL_MINT + "</code>\n• <b>LP Vault:</b> <code>" + LP_VAULT + "</code>\n• <b>Alpha Treasury:</b> <code>" + ALPHA_TREASURY + "</code>",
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
        return new Response("OK", { status: 200 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
