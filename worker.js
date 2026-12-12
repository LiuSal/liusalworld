const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const LP_VAULT = "Gef1Ksf9TeBENeFKEYLioBGof27PdFEN4dNz56q8Pr8B";
const ALPHA_TREASURY = "9r58DckD4BEJYumdhyhGdSyyFeoYqUa3do5qQwz8c6jM";

const SITE_URL = "https://liusalworld.liusalnyc.workers.dev";
const FITCHECK_URL = SITE_URL + "/fitcheck.html";
const PUMPFUN_URL = "https://pump.fun/coin/" + LIUSAL_MINT;
const DEXSCREENER_URL = "https://dexscreener.com/solana/" + LIUSAL_MINT;

const COMMUNITY_GROUP_ID = "-1002110415268";
const FALLBACK_ADMIN_ID = "6737756981";
const ALPHA_INVITE_URL = "https://t.me/+DdudZf4w4vFkMzgx";

const PASS_CATALOG = [
  { id: 1, name: "Alpha Holder Pass #1 — Emerald Camo", symbol: "LIUSAL1", rarity: "Common", file: "/assets/alpha-holder-pass-1.png" },
  { id: 2, name: "Alpha Holder Pass #2 — Crimson Puffer", symbol: "LIUSAL2", rarity: "Common", file: "/assets/alpha-holder-pass-2.png" },
  { id: 3, name: "Alpha Holder Pass #3 — Arctic Chrome", symbol: "LIUSAL3", rarity: "Uncommon", file: "/assets/alpha-holder-pass-3.png" },
  { id: 4, name: "Alpha Holder Pass #4 — Solar Flame", symbol: "LIUSAL4", rarity: "Uncommon", file: "/assets/alpha-holder-pass-4.png" },
  { id: 5, name: "Alpha Holder Pass #5 — Cyber Violet", symbol: "LIUSAL5", rarity: "Rare", file: "/assets/alpha-holder-pass-5.png" },
  { id: 6, name: "Alpha Holder Pass #6 — Cosmic Obsidian", symbol: "LIUSAL6", rarity: "Ultra Rare", file: "/assets/alpha-holder-pass-6.png" }
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...CORS_HEADERS
    }
  });
}

async function fetchWithTimeout(url, options = {}, ms = 3500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

async function sendTelegramHtml(botToken, chatId, htmlText, replyMarkup) {
  if (!botToken || !chatId) return { ok: false, error: "Missing token or chatId" };
  const cleanToken = String(botToken).trim();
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

  let res = await fetchWithTimeout(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }, 4000);
  let data = await res.json();

  if (!data.ok) {
    const plainPayload = {
      chat_id: chatId,
      text: htmlText.replace(/<[^>]+>/g, ""),
      disable_web_page_preview: true
    };
    if (replyMarkup) plainPayload.reply_markup = replyMarkup;
    res = await fetchWithTimeout(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(plainPayload)
    }, 4000);
    data = await res.json();
  }
  return data;
}

async function broadcastToGroup(botToken, htmlText, replyMarkup) {
  if (!botToken) return;
  const targets = [COMMUNITY_GROUP_ID, FALLBACK_ADMIN_ID];
  for (let i = 0; i < targets.length; i++) {
    try {
      const r = await sendTelegramHtml(botToken, targets[i], htmlText, replyMarkup);
      if (r && r.ok) break;
    } catch (_) {}
  }
}

async function fetchLiveMarketStats() {
  let priceUsd = 0;
  let marketCap = 0;
  let liquidityUsd = 0;
  let volume24h = 0;
  let priceChange24h = 0;
  let sourceName = "";

  const headers = {
    "Accept": "application/json",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
  };

  const results = await Promise.allSettled([
    fetchWithTimeout("https://api.dexscreener.com/latest/dex/tokens/" + LIUSAL_MINT, { headers }, 2600).then((r) => r.ok ? r.json() : null),
    fetchWithTimeout("https://api.dexscreener.com/tokens/v1/solana/" + LIUSAL_MINT, { headers }, 2600).then((r) => r.ok ? r.json() : null),
    fetchWithTimeout("https://frontend-api-v3.pump.fun/coins/" + LIUSAL_MINT, { headers }, 2600).then((r) => r.ok ? r.json() : null),
    fetchWithTimeout("https://frontend-api.pump.fun/coins/" + LIUSAL_MINT, { headers }, 2600).then((r) => r.ok ? r.json() : null),
    fetchWithTimeout("https://api.geckoterminal.com/api/v2/networks/solana/tokens/" + LIUSAL_MINT, { headers }, 2600).then((r) => r.ok ? r.json() : null)
  ]);

  for (let idx = 0; idx < 2; idx++) {
    const val = results[idx]?.status === "fulfilled" ? results[idx].value : null;
    const rawPairs = Array.isArray(val) ? val : (Array.isArray(val?.pairs) ? val.pairs : []);
    const pairs = rawPairs.filter((p) => p && p.chainId === "solana");
    if (pairs.length > 0) {
      pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
      const top = pairs[0];
      const p = parseFloat(top.priceUsd || "0");
      if (p > 0) {
        priceUsd = p;
        marketCap = parseFloat(top.marketCap || top.fdv || "0");
        liquidityUsd = parseFloat(top.liquidity?.usd || "0");
        volume24h = parseFloat(top.volume?.h24 || "0");
        priceChange24h = parseFloat(top.priceChange?.h24 || "0");
        sourceName = "DexScreener";
        break;
      }
    }
  }

  if (!priceUsd || priceUsd <= 0) {
    for (let idx = 2; idx <= 3; idx++) {
      const coin = results[idx]?.status === "fulfilled" ? results[idx].value : null;
      if (coin && typeof coin === "object") {
        const usdMcap = parseFloat(coin.usd_market_cap || "0");
        const totalSupply = coin.total_supply ? Number(coin.total_supply) / 1e6 : 1000000000;
        if (usdMcap > 0 && totalSupply > 0) {
          marketCap = usdMcap;
          priceUsd = usdMcap / totalSupply;
          sourceName = "Pump.fun";
          break;
        }
      }
    }
  }

  if (!priceUsd || priceUsd <= 0) {
    const gt = results[4]?.status === "fulfilled" ? results[4].value : null;
    const attr = gt?.data?.attributes;
    const p = parseFloat(attr?.price_usd || "0");
    if (p > 0) {
      priceUsd = p;
      marketCap = parseFloat(attr?.fdv_usd || attr?.market_cap_usd || "0");
      volume24h = parseFloat(attr?.volume_usd?.h24 || "0");
      sourceName = "GeckoTerminal";
    }
  }

  return { priceUsd, marketCap, liquidityUsd, volume24h, priceChange24h, sourceName };
}

function buildLivePriceHtml(stats) {
  if (!stats.priceUsd || stats.priceUsd <= 0) {
    return (
      "📈 <b>$LiuSal LIVE CHART &amp; MARKET STATS</b>\n" +
      "• Status: <b>Active on Pump.fun Bonding Curve</b>\n" +
      "• Mint: <code>" + LIUSAL_MINT + "</code>\n\n" +
      "Tap below to inspect the real-time chart and buy directly:"
    );
  }
  const formattedPrice = stats.priceUsd < 0.01 ? stats.priceUsd.toFixed(9).replace(/0+$/, "") : stats.priceUsd.toFixed(4);
  const formattedMcap = "$" + stats.marketCap.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formattedLiq = "$" + Math.round(stats.liquidityUsd).toLocaleString("en-US");
  const formattedVol = "$" + stats.volume24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    "📈 <b>$LiuSal LIVE CHART &amp; MARKET STATS</b> (" + stats.sourceName + ")\n" +
    "• Price: <b>$" + formattedPrice + "</b>\n" +
    "• Market Cap: <b>" + formattedMcap + "</b>\n" +
    "• Liquidity: <b>" + formattedLiq + "</b>\n" +
    "• 24h Volume: <b>" + formattedVol + "</b>\n" +
    "• 24h Change: <b>" + stats.priceChange24h + "%</b>\n" +
    "• Mint: <code>" + LIUSAL_MINT + "</code>"
  );
}

function buildBurnHtml(stats) {
  let tokenLine = "• Burn Cost: <b>$2.00 USD in $LiuSal</b> per NFT roll";
  if (stats && stats.priceUsd > 0) {
    const tokensForTwoUsd = Math.ceil(2 / stats.priceUsd);
    tokenLine = "• Burn Cost: <b>~$2.00 (~" + tokensForTwoUsd.toLocaleString("en-US") + " $LiuSal)</b> per NFT";
  }
  return (
    "🔥 <b>$2 $LiuSal BURN → 6-NFT FREE IRL MERCH COLLECTION</b>\n\n" +
    tokenLine + "\n" +
    "• <b>1 Burn = 1 On-Chain Alpha Holder Pass NFT</b> (6 total designs)\n" +
    "• <b>Collect All 6 NFTs = FREE Exclusive IRL Merch!</b>\n\n" +
    "Every burn permanently reduces $LiuSal supply on-chain and delivers your pass straight to your wallet:"
  );
}

function getRpcList(env) {
  return [
    env.SOLANA_RPC_URL ? String(env.SOLANA_RPC_URL).trim() : "",
    "https://solana-rpc.publicnode.com",
    "https://api.mainnet-beta.solana.com",
    "https://rpc.ankr.com/solana"
  ].filter(Boolean);
}

async function handleCheckBalance(url, env) {
  const wallet = (url.searchParams.get("wallet") || "").trim();
  if (!wallet) {
    return jsonResponse({ error: "Missing wallet parameter" }, 400);
  }
  const rpcs = getRpcList(env);
  for (let i = 0; i < rpcs.length; i++) {
    try {
      const res = await fetchWithTimeout(rpcs[i], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getParsedTokenAccountsByOwner",
          params: [wallet, { mint: LIUSAL_MINT }, { encoding: "jsonParsed" }]
        })
      }, 4000);
      const data = await res.json();
      const accounts = data?.result?.value || [];
      if (accounts.length > 0) {
        let total = 0;
        let bestAcct = null;
        let bestAmt = 0;
        let decimals = 6;
        let programId = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";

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
    programIdStr: "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb",
    sourceTokenAccount: null
  });
}

function buildPassMetadata(metaIdParam) {
  const idNum = parseInt(String(metaIdParam || "1"), 10);
  const pass = PASS_CATALOG.find((p) => p.id === idNum) || PASS_CATALOG[0];
  const imgUrl = SITE_URL + pass.file;
  return {
    name: pass.name,
    symbol: pass.symbol,
    description:
      "Earned by permanently burning $2 worth of $LiuSal on-chain. Collect all 6 Alpha Holder Passes at " +
      SITE_URL +
      " for FREE IRL Merch.",
    image: imgUrl,
    external_url: SITE_URL,
    attributes: [
      { trait_type: "Pass Number", value: "#" + pass.id + " of 6" },
      { trait_type: "Rarity", value: pass.rarity },
      { trait_type: "Unlock Method", value: "$2 $LiuSal On-Chain Burn" },
      { trait_type: "Set Reward", value: "Collect All 6 for FREE IRL Merch" }
    ],
    properties: {
      files: [{ uri: imgUrl, type: "image/png" }],
      category: "image"
    }
  };
}

async function handleMintRewards(request, url, env) {
  const metaParam = url.searchParams.get("meta");
  if (metaParam) {
    return jsonResponse(buildPassMetadata(metaParam));
  }

  if (request.method === "GET") {
    return jsonResponse({ ok: true, service: "LiuSal Rewards & Metadata API" });
  }

  let body = {};
  try {
    body = await request.json();
  } catch (_) {
    return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
  }

  const rpcs = getRpcList(env);

  if (body.action === "blockhash") {
    for (let i = 0; i < rpcs.length; i++) {
      try {
        const res = await fetchWithTimeout(rpcs[i], {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "getLatestBlockhash",
            params: [{ commitment: "confirmed" }]
          })
        }, 3500);
        const data = await res.json();
        const val = data?.result?.value;
        if (val && val.blockhash) {
          return jsonResponse({
            blockhash: val.blockhash,
            lastValidBlockHeight: val.lastValidBlockHeight || 0
          });
        }
      } catch (_) {}
    }
    return jsonResponse({ ok: false, error: "Could not fetch blockhash" }, 502);
  }

  if (body.action === "status" && body.signature) {
    for (let i = 0; i < rpcs.length; i++) {
      try {
        const res = await fetchWithTimeout(rpcs[i], {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "getSignatureStatuses",
            params: [[body.signature], { searchTransactionHistory: true }]
          })
        }, 3500);
        const data = await res.json();
        const st = data?.result?.value?.[0];
        if (st) {
          if (st.err) {
            return jsonResponse({ confirmed: true, err: st.err });
          }
          if (st.confirmationStatus === "confirmed" || st.confirmationStatus === "finalized") {
            return jsonResponse({ confirmed: true, err: null });
          }
        }
      } catch (_) {}
    }
    return jsonResponse({ confirmed: false });
  }

  const mode = body.mode || "burn";
  const wallet = String(body.wallet || "").trim();
  const signature = String(body.signature || "").trim();
  const shortWallet = wallet ? wallet.slice(0, 4) + "..." + wallet.slice(-4) : "Player";
  const tokensFormatted = Number(body.tokensAmount || 0).toLocaleString("en-US");
  const solscanTx = signature ? "https://solscan.io/tx/" + signature : SITE_URL;

  if (mode === "alpha") {
    const alertHtml =
      "🔓 <b>NEW $LiuSal ALPHA VIP UNLOCKED!</b>\n\n" +
      "• Wallet: <code>" + shortWallet + "</code>\n" +
      "• Paid: <b>$25.00 (" + tokensFormatted + " $LiuSal)</b>\n" +
      "• Reward: <b>VIP Alpha Pass + Private Chat Access</b>";
    await broadcastToGroup(env.TELEGRAM_BOT_TOKEN, alertHtml, {
      inline_keyboard: [
        [{ text: "🔍 View Solscan Receipt", url: solscanTx }],
        [{ text: "🎮 Enter $LiuSal World", url: SITE_URL }]
      ]
    });
    return jsonResponse({
      ok: true,
      mode: "alpha",
      passName: "$LiuSal Alpha VIP Pass",
      imageUrl: SITE_URL + "/assets/alpha-holder-pass-6.png",
      inviteUrl: ALPHA_INVITE_URL
    });
  }

  const reqPassId = parseInt(String(body.passId || "0"), 10);
  const chosenPass = PASS_CATALOG.find((p) => p.id === reqPassId) || PASS_CATALOG[Math.floor(Math.random() * PASS_CATALOG.length)];

  const burnAlertHtml =
    "🔥 <b>LIVE $2 $LiuSal BURN + NFT MINT!</b>\n\n" +
    "• Burner: <code>" + shortWallet + "</code>\n" +
    "• Burned Forever: <b>$2.00 (" + tokensFormatted + " $LiuSal)</b>\n" +
    "• Minted Pass: <b>" + chosenPass.name + " (" + chosenPass.rarity + ")</b>\n" +
    "• Collection Goal: <b>6 Passes = FREE IRL Merch!</b>";

  await broadcastToGroup(env.TELEGRAM_BOT_TOKEN, burnAlertHtml, {
    inline_keyboard: [
      [{ text: "🔍 Verify Burn & NFT on Solscan", url: solscanTx }],
      [{ text: "🔥 Burn $2 & Collect Passes", url: SITE_URL }]
    ]
  });

  return jsonResponse({
    ok: true,
    mode: "burn",
    passId: chosenPass.id,
    passName: chosenPass.name,
    rarity: chosenPass.rarity,
    imageUrl: SITE_URL + chosenPass.file
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname === "/check-balance" || url.pathname === "/.netlify/functions/check-balance" || url.pathname === "/.netlify/functions/solana-balance") {
      return handleCheckBalance(url, env);
    }

    if (url.pathname === "/mint-rewards" || url.pathname === "/.netlify/functions/mint-rewards") {
      return handleMintRewards(request, url, env);
    }

    if (url.pathname === "/telegram-webhook" || url.pathname === "/.netlify/functions/telegram-webhook") {
      const botToken = env.TELEGRAM_BOT_TOKEN ? String(env.TELEGRAM_BOT_TOKEN).trim() : "";

      if (request.method !== "POST") {
        return jsonResponse({
          status: "LiuSal Telegram Webhook Active",
          tokenLoaded: Boolean(botToken),
          tokenStartsWith: botToken ? botToken.slice(0, 6) + "..." : "MISSING"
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
          await sendTelegramHtml(
            botToken,
            chatId,
            "👽🚐 <b>ENTER $LiuSal WORLD NOW</b>\n\n" +
            "Dress your alien, walk the showroom, try AI outfits, and burn <b>$2 in $LiuSal</b> per NFT (collect all 6 for <b>FREE IRL Merch</b>).",
            {
              inline_keyboard: [
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }],
                [{ text: "✨ Open 3D & AI FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/burn" || cmd === "/nft" || cmd === "/merch") {
          const stats = await fetchLiveMarketStats();
          const burnHtml = buildBurnHtml(stats);
          await sendTelegramHtml(botToken, chatId, burnHtml, {
            inline_keyboard: [
              [{ text: "🔥 Burn $2 & Collect 6 NFTs", url: SITE_URL }],
              [{ text: "💊 Buy $LiuSal on Pump.fun", url: PUMPFUN_URL }]
            ]
          });
        } else if (cmd === "/fitcheck") {
          await sendTelegramHtml(
            botToken,
            chatId,
            "👕✨ <b>$LiuSal 3D &amp; AI FitCheck Studio</b>\n\n" +
            "Upload any 2D shirt, hoodie, or jacket and tailor it onto your alien character with Gemini AI.",
            {
              inline_keyboard: [
                [{ text: "✨ Launch 3D FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/alpha") {
          await sendTelegramHtml(
            botToken,
            chatId,
            "🔐 <b>$LiuSal Private Alpha Group ($25 in $LiuSal)</b>\n\n" +
            "Connect your Solana wallet in-game and send ~$25 in $LiuSal to the verified Alpha Treasury (<code>" + ALPHA_TREASURY + "</code>) to unlock your private invite link automatically.",
            {
              inline_keyboard: [
                [{ text: "🔒 Pay $25 & Mint Alpha Pass", url: SITE_URL }]
              ]
            }
          );
        } else if (cmd === "/price") {
          const stats = await fetchLiveMarketStats();
          const priceHtml = buildLivePriceHtml(stats);
          await sendTelegramHtml(botToken, chatId, priceHtml, {
            inline_keyboard: [
              [
                { text: "📊 DexScreener Live", url: DEXSCREENER_URL },
                { text: "💊 Buy on Pump.fun", url: PUMPFUN_URL }
              ],
              [{ text: "🎮 Play $LiuSal World", url: SITE_URL }]
            ]
          });
        } else if (cmd === "/buy") {
          await sendTelegramHtml(
            botToken,
            chatId,
            "💊 <b>Buy $LiuSal on Pump.fun Bonding Curve</b>\n\n" +
            "Contract Address (Token-2022):\n<code>" + LIUSAL_MINT + "</code>",
            {
              inline_keyboard: [
                [{ text: "💊 Buy on Pump.fun", url: PUMPFUN_URL }],
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }]
              ]
            }
          );
        } else if (cmd === "/vault" || cmd === "/vaults") {
          await sendTelegramHtml(
            botToken,
            chatId,
            "🛡️ <b>$LiuSal Verified On-Chain Vaults</b>\n\n" +
            "• <b>Mint:</b> <code>" + LIUSAL_MINT + "</code>\n" +
            "• <b>LP Vault:</b> <code>" + LP_VAULT + "</code>\n" +
            "• <b>Alpha Treasury:</b> <code>" + ALPHA_TREASURY + "</code>",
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
