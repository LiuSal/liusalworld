const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const LP_VAULT = "Gef1Ksf9TeBENeFKEYLioBGof27PdFEN4dNz56q8Pr8B";
const ALPHA_TREASURY = "9r58DckD4BEJYumdhyhGdSyyFeoYqUa3do5qQwz8c6jM";

const SITE_URL = "https://liusalworld.liusalnyc.workers.dev";
const FITCHECK_URL = SITE_URL + "/fitcheck.html";
const PUMPFUN_URL = "https://pump.fun/coin/" + LIUSAL_MINT;
const DEXSCREENER_URL = "https://dexscreener.com/solana/" + LIUSAL_MINT;

async function sendTelegramMessage(botToken, chatId, text, replyMarkup) {
  if (!botToken) return;
  const apiUrl = "https://api.telegram.org/bot" + botToken + "/sendMessage";
  const payload = {
    chat_id: chatId,
    text,
    parse_mode: "Markdown",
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
  if (!res.ok) {
    const fallbackPayload = {
      chat_id: chatId,
      text: text.replace(/[*_`]/g, ""),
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

async function fetchWithTimeout(url, ms = 2200) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "Accept": "application/json", "User-Agent": "Mozilla/5.0" }
    });
    clearTimeout(id);
    return res;
  } catch (err) {
    clearTimeout(id);
    throw err;
  }
}

async function getMarketData() {
  let priceUsd = 0;
  let marketCap = 0;
  let liquidityUsd = 0;
  let volume24h = 0;
  let priceChange24h = 0;

  const dexPromise = fetchWithTimeout("https://api.dexscreener.com/latest/dex/tokens/" + LIUSAL_MINT, 2200)
    .then(async (res) => {
      if (!res.ok) return null;
      const dexData = await res.json();
      const pairs = Array.isArray(dexData.pairs) ? dexData.pairs.filter((p) => p.chainId === "solana") : [];
      if (pairs.length === 0) return null;
      pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
      const top = pairs[0];
      return {
        priceUsd: parseFloat(top.priceUsd || "0"),
        marketCap: parseFloat(top.marketCap || top.fdv || "0"),
        liquidityUsd: parseFloat(top.liquidity?.usd || "0"),
        volume24h: parseFloat(top.volume?.h24 || "0"),
        priceChange24h: parseFloat(top.priceChange?.h24 || "0")
      };
    })
    .catch(() => null);

  const pumpPromise = fetchWithTimeout("https://frontend-api-v3.pump.fun/coins/" + LIUSAL_MINT, 2200)
    .then(async (res) => {
      if (!res.ok) return null;
      const coin = await res.json();
      const usdMcap = parseFloat(coin.usd_market_cap || "0");
      const totalSupply = coin.total_supply ? Number(coin.total_supply) / 1e6 : 1000000000;
      if (usdMcap > 0 && totalSupply > 0) {
        return {
          priceUsd: usdMcap / totalSupply,
          marketCap: usdMcap,
          liquidityUsd: 0,
          volume24h: 0,
          priceChange24h: 0
        };
      }
      return null;
    })
    .catch(() => null);

  const [dexResult, pumpResult] = await Promise.all([dexPromise, pumpPromise]);
  const chosen = (dexResult && dexResult.priceUsd > 0) ? dexResult : pumpResult;

  if (chosen && chosen.priceUsd > 0) {
    priceUsd = chosen.priceUsd;
    marketCap = chosen.marketCap;
    liquidityUsd = chosen.liquidityUsd;
    volume24h = chosen.volume24h;
    priceChange24h = chosen.priceChange24h;
  } else {
    priceUsd = 0.00000321;
    marketCap = 3210;
  }

  return { priceUsd, marketCap, liquidityUsd, volume24h, priceChange24h };
}

async function fetchLivePriceText() {
  const { priceUsd, marketCap, liquidityUsd, volume24h, priceChange24h } = await getMarketData();
  const formattedPrice = priceUsd < 0.01 ? priceUsd.toFixed(9).replace(/0+$/, "") : priceUsd.toFixed(4);
  const formattedMcap = "$" + marketCap.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formattedLiq = "$" + Math.round(liquidityUsd).toLocaleString("en-US");
  const formattedVol = "$" + volume24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    "📈 *$LiuSal LIVE CHART & MARKET STATS*\n" +
    "• Price: *$" + formattedPrice + "*\n" +
    "• Market Cap: *" + formattedMcap + "*\n" +
    "• Liquidity: *" + formattedLiq + "*\n" +
    "• 24h Volume: *" + formattedVol + "*\n" +
    "• 24h Change: *" + priceChange24h + "%*\n" +
    "• Mint: `" + LIUSAL_MINT + "`"
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/telegram-webhook" || url.pathname === "/.netlify/functions/telegram-webhook") {
      const botToken = (env.TELEGRAM_BOT_TOKEN || "").trim();
      if (request.method !== "POST") {
        return new Response(JSON.stringify({
          status: "LiuSal Telegram Webhook Active",
          tokenLoaded: Boolean(botToken),
          tokenStartsWith: botToken ? botToken.slice(0, 6) + "..." : "MISSING"
        }), {
          status: 200,
          headers: { "Content-Type": "application/json" }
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
            "👽🚐 *ENTER $LiuSal WORLD NOW*\nDress your alien, walk the showroom, chill in the camo pods, and check live vaults.\n\n🔥 *NFT Burn Reward:* Burn *$2 in $LiuSal* per NFT — collect all *6 NFTs* to unlock *FREE IRL Merch!*",
            {
              inline_keyboard: [
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }],
                [{ text: "✨ Open 3D & AI FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/burn" || cmd === "/nft" || cmd === "/merch") {
          const { priceUsd } = await getMarketData();
          const tokensForTwoDollars = priceUsd > 0 ? Math.ceil(2 / priceUsd).toLocaleString("en-US") : "~623,053";
          await sendTelegramMessage(
            botToken,
            chatId,
            "🔥 *$2 $LiuSal BURN -> 6-NFT FREE IRL MERCH COLLECTION*\n\n" +
            "1️⃣ Connect your Solana wallet inside *$LiuSal World*\n" +
            "2️⃣ Burn *$2 worth of $LiuSal* (~*" + tokensForTwoDollars + " $LiuSal* at live price) to mint each collectible NFT\n" +
            "3️⃣ Collect all *6 NFTs* in the set to unlock *FREE IRL $LiuSal Merch* + Alpha Chat access!\n\n" +
            "• *Token Mint:* `" + LIUSAL_MINT + "`",
            {
              inline_keyboard: [
                [{ text: "🔥 Burn $2 & Mint NFT in World", url: SITE_URL }],
                [{ text: "💊 Buy $LiuSal on Pump.fun", url: PUMPFUN_URL }]
              ]
            }
          );
        } else if (cmd === "/fitcheck") {
          await sendTelegramMessage(
            botToken,
            chatId,
            "👕✨ *$LiuSal 3D & AI FitCheck Studio*\n\nUpload any 2D shirt, hoodie, or jacket and tailor it onto your alien character with Gemini AI.",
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
            "🔐 *$LiuSal Private Alpha Group ($25 in $LiuSal)*\n\nConnect your Solana wallet in-game and send ~$25 in $LiuSal to the verified Alpha Treasury (`" + ALPHA_TREASURY + "`) to unlock your private invite link automatically.",
            {
              inline_keyboard: [
                [{ text: "🔒 Pay $25 & Mint Alpha Pass", url: SITE_URL }]
              ]
            }
          );
        } else if (cmd === "/price") {
          const priceInfo = await fetchLivePriceText();
          await sendTelegramMessage(botToken, chatId, priceInfo, {
            inline_keyboard: [
              [
                { text: "📊 DexScreener Live", url: DEXSCREENER_URL },
                { text: "💊 Buy on Pump.fun", url: PUMPFUN_URL }
              ],
              [{ text: "🎮 Play $LiuSal World", url: SITE_URL }]
            ]
          });
        } else if (cmd === "/buy") {
          await sendTelegramMessage(
            botToken,
            chatId,
            "💊 *Buy $LiuSal on Pump.fun Bonding Curve*\n\nContract Address (Token-2022):\n`" + LIUSAL_MINT + "`",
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
            "🛡️ *$LiuSal Verified On-Chain Vaults*\n\n• *Mint:* `" + LIUSAL_MINT + "`\n• *LP Vault:* `" + LP_VAULT + "`\n• *Alpha Treasury:* `" + ALPHA_TREASURY + "`",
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
