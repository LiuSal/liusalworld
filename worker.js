const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const LP_VAULT = "Gef1Ksf9TeBENeFKEYLioBGof27PdFEN4dNz56q8Pr8B";
const ALPHA_TREASURY = "9r58DckD4BEJYumdhyhGdSyyFeoYqUa3do5qQwz8c6jM";

const SITE_URL = "https://liusalworld.liusalnyc.workers.dev";
const FITCHECK_URL = SITE_URL + "/fitcheck.html";
const PUMPFUN_URL = "https://pump.fun/coin/" + LIUSAL_MINT;
const DEXSCREENER_URL = "https://dexscreener.com/solana/" + LIUSAL_MINT;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendTelegramMessage(botToken, chatId, htmlText, replyMarkup) {
  const token = (botToken || "").trim();
  if (!token) return { ok: false, error: "MISSING_TOKEN" };
  const apiUrl = "https://api.telegram.org/bot" + token + "/sendMessage";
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
    const plainPayload = {
      chat_id: chatId,
      text: htmlText.replace(/<[^>]+>/g, ""),
      disable_web_page_preview: true
    };
    if (replyMarkup) {
      plainPayload.reply_markup = replyMarkup;
    }
    const retryRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(plainPayload)
    });
    return await retryRes.json();
  }
  return data;
}

async function fetchJsonSafe(url, ms = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Origin": "https://pump.fun",
        "Referer": "https://pump.fun/"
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
  let priceUsd = 0;
  let marketCap = 0;
  let liquidityUsd = 0;
  let volume24h = 0;
  let priceChange24h = 0;
  let source = "";

  const [dexData, dexTokenData, pumpV3, pumpV1, geckoterminal] = await Promise.all([
    fetchJsonSafe("https://api.dexscreener.com/latest/dex/tokens/" + LIUSAL_MINT, 3000),
    fetchJsonSafe("https://api.dexscreener.com/tokens/v1/solana/" + LIUSAL_MINT, 3000),
    fetchJsonSafe("https://frontend-api-v3.pump.fun/coins/" + LIUSAL_MINT, 3000),
    fetchJsonSafe("https://frontend-api.pump.fun/coins/" + LIUSAL_MINT, 3000),
    fetchJsonSafe("https://api.geckoterminal.com/api/v2/networks/solana/tokens/" + LIUSAL_MINT, 3000)
  ]);

  const allDexPairs = [
    ...(Array.isArray(dexData?.pairs) ? dexData.pairs : []),
    ...(Array.isArray(dexTokenData) ? dexTokenData : [])
  ].filter((p) => p && p.chainId === "solana");

  if (allDexPairs.length > 0) {
    allDexPairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
    const top = allDexPairs[0];
    priceUsd = parseFloat(top.priceUsd || "0");
    marketCap = parseFloat(top.marketCap || top.fdv || "0");
    liquidityUsd = parseFloat(top.liquidity?.usd || "0");
    volume24h = parseFloat(top.volume?.h24 || "0");
    priceChange24h = parseFloat(top.priceChange?.h24 || "0");
    source = "DexScreener Live";
  }

  const coin = pumpV3 && pumpV3.usd_market_cap ? pumpV3 : pumpV1;
  if ((!priceUsd || priceUsd <= 0) && coin) {
    const usdMcap = parseFloat(coin.usd_market_cap || "0");
    const totalSupply = coin.total_supply ? Number(coin.total_supply) / 1e6 : 1000000000;
    if (usdMcap > 0 && totalSupply > 0) {
      marketCap = usdMcap;
      priceUsd = usdMcap / totalSupply;
      liquidityUsd = parseFloat(coin.virtual_sol_reserves || "0") > 0 ? marketCap * 0.45 : 0;
      source = "Pump.fun Live";
    }
  }

  if ((!priceUsd || priceUsd <= 0) && geckoterminal?.data?.attributes) {
    const attr = geckoterminal.data.attributes;
    const gtPrice = parseFloat(attr.price_usd || "0");
    const gtFdv = parseFloat(attr.fdv_usd || attr.market_cap_usd || "0");
    if (gtPrice > 0) {
      priceUsd = gtPrice;
      marketCap = gtFdv > 0 ? gtFdv : gtPrice * 1000000000;
      volume24h = parseFloat(attr.volume_usd?.h24 || "0");
      source = "GeckoTerminal Live";
    }
  }

  return { priceUsd, marketCap, liquidityUsd, volume24h, priceChange24h, source };
}

function buildPriceHtml(stats) {
  if (!stats.priceUsd || stats.priceUsd <= 0) {
    return (
      "📈 <b>$LiuSal LIVE CHART &amp; MARKET STATS</b>\n\n" +
      "• <b>Contract:</b> <code>" + LIUSAL_MINT + "</code>\n" +
      "• <b>Status:</b> Live on Pump.fun Bonding Curve\n" +
      "• Tap <b>DexScreener Live</b> or <b>Pump.fun</b> below for real-time candle &amp; market cap data."
    );
  }

  const formattedPrice = stats.priceUsd < 0.01 ? stats.priceUsd.toFixed(9).replace(/0+$/, "") : stats.priceUsd.toFixed(4);
  const formattedMcap = "$" + stats.marketCap.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const formattedLiq = stats.liquidityUsd > 0 ? "$" + Math.round(stats.liquidityUsd).toLocaleString("en-US") : "Bonding Curve";
  const formattedVol = "$" + stats.volume24h.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    "📈 <b>$LiuSal LIVE CHART &amp; MARKET STATS</b> (" + escapeHtml(stats.source) + ")\n" +
    "• Price: <b>$" + escapeHtml(formattedPrice) + "</b>\n" +
    "• Market Cap: <b>" + escapeHtml(formattedMcap) + "</b>\n" +
    "• Liquidity: <b>" + escapeHtml(formattedLiq) + "</b>\n" +
    "• 24h Volume: <b>" + escapeHtml(formattedVol) + "</b>\n" +
    "• 24h Change: <b>" + escapeHtml(String(stats.priceChange24h)) + "%</b>\n" +
    "• Mint: <code>" + LIUSAL_MINT + "</code>"
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/telegram-webhook" || url.pathname === "/.netlify/functions/telegram-webhook") {
      const token = (env.TELEGRAM_BOT_TOKEN || "").trim();
      if (request.method !== "POST") {
        return new Response(
          JSON.stringify({
            status: "LiuSal Telegram Webhook Active",
            tokenLoaded: Boolean(token),
            tokenStartsWith: token ? token.slice(0, 6) + "..." : "MISSING"
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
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
            token,
            chatId,
            "👽🚐 <b>ENTER $LiuSal WORLD NOW</b>\n" +
            "Dress your alien, walk the showroom, chill in the camo pods, and check live vaults.\n\n" +
            "🔥 <b>$2 $LiuSal Burn -&gt; Collect 6 NFTs = FREE IRL Merch!</b>",
            {
              inline_keyboard: [
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }],
                [{ text: "✨ Open 3D & AI FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/burn" || cmd === "/nft" || cmd === "/merch") {
          const stats = await getLiveMarketStats();
          const burnLine = stats.priceUsd > 0
            ? "(~" + Math.round(2 / stats.priceUsd).toLocaleString("en-US") + " $LiuSal at live price)"
            : "(calculated automatically at live price in-game)";

          await sendTelegramMessage(
            token,
            chatId,
            "🔥 <b>$2 $LiuSal BURN -&gt; 6-NFT FREE IRL MERCH COLLECTION</b>\n\n" +
            "1️⃣ Connect your Solana wallet inside <b>$LiuSal World</b>\n" +
            "2️⃣ Burn <b>$2 worth of $LiuSal</b> " + escapeHtml(burnLine) + " to mint each collectible NFT\n" +
            "3️⃣ Collect all <b>6 NFTs</b> in the set to unlock <b>FREE IRL $LiuSal Merch + Alpha Chat access!</b>\n\n" +
            "• <b>Token Mint:</b> <code>" + LIUSAL_MINT + "</code>",
            {
              inline_keyboard: [
                [{ text: "🔥 Burn $2 & Mint NFT in World", url: SITE_URL }],
                [{ text: "💊 Buy $LiuSal on Pump.fun", url: PUMPFUN_URL }]
              ]
            }
          );
        } else if (cmd === "/fitcheck") {
          await sendTelegramMessage(
            token,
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
          await sendTelegramMessage(
            token,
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
          const stats = await getLiveMarketStats();
          await sendTelegramMessage(token, chatId, buildPriceHtml(stats), {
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
            token,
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
          await sendTelegramMessage(
            token,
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
        return new Response("Handled: " + err.message, { status: 200 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
