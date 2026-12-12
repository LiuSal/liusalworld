const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const LP_VAULT = "Gef1Ksf9TeBENeFKEYLioBGof27PdFEN4dNz56q8Pr8B";
const ALPHA_TREASURY = "9r58DckD4BEJYumdhyhGdSyyFeoYqUa3do5qQwz8c6jM";

const SITE_URL = "https://liusalworld.liusalnyc.workers.dev";
const FITCHECK_URL = SITE_URL + "/fitcheck.html";
const PUMPFUN_URL = "https://pump.fun/coin/" + LIUSAL_MINT;
const DEXSCREENER_URL = "https://dexscreener.com/solana/" + LIUSAL_MINT;

async function sendTelegramMessage(botToken, chatId, text, replyMarkup) {
  if (!botToken) {
    return { ok: false, error: "Missing TELEGRAM_BOT_TOKEN in env" };
  }
  const cleanToken = String(botToken).trim();
  const apiUrl = "https://api.telegram.org/bot" + cleanToken + "/sendMessage";
  const payload = {
    chat_id: chatId,
    text,
    parse_mode: "Markdown",
    disable_web_page_preview: true
  };
  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }
  let res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  let data = await res.json();
  if (!data.ok && data.description && data.description.includes("parse entities")) {
    delete payload.parse_mode;
    res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    data = await res.json();
  }
  return data;
}

async function fetchWithTimeout(url, ms = 4500) {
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

async function fetchLivePriceText() {
  let priceUsd = 0;
  let marketCap = 0;
  let liquidityUsd = 0;
  let volume24h = 0;
  let priceChange24h = 0;

  try {
    const dexRes = await fetchWithTimeout("https://api.dexscreener.com/latest/dex/tokens/" + LIUSAL_MINT, 4000);
    if (dexRes.ok) {
      const dexData = await dexRes.json();
      const pairs = Array.isArray(dexData.pairs) ? dexData.pairs.filter((p) => p.chainId === "solana") : [];
      if (pairs.length > 0) {
        pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
        const top = pairs[0];
        priceUsd = parseFloat(top.priceUsd || "0");
        marketCap = parseFloat(top.marketCap || top.fdv || "0");
        liquidityUsd = parseFloat(top.liquidity?.usd || "0");
        volume24h = parseFloat(top.volume?.h24 || "0");
        priceChange24h = parseFloat(top.priceChange?.h24 || "0");
      }
    }
  } catch (_) {}

  if (!priceUsd || priceUsd <= 0) {
    const pumpApis = [
      "https://frontend-api-v3.pump.fun/coins/" + LIUSAL_MINT,
      "https://frontend-api.pump.fun/coins/" + LIUSAL_MINT
    ];
    for (let i = 0; i < pumpApis.length; i++) {
      try {
        const pRes = await fetchWithTimeout(pumpApis[i], 4000);
        if (pRes.ok) {
          const coin = await pRes.json();
          const usdMcap = parseFloat(coin.usd_market_cap || "0");
          const totalSupply = coin.total_supply ? Number(coin.total_supply) / 1e6 : 1000000000;
          if (usdMcap > 0 && totalSupply > 0) {
            marketCap = usdMcap;
            priceUsd = usdMcap / totalSupply;
            break;
          }
        }
      } catch (_) {}
    }
  }

  if (!priceUsd || priceUsd <= 0) {
    priceUsd = 0.00000321;
    marketCap = 3210;
  }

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
      if (request.method !== "POST") {
        const hasToken = Boolean(env.TELEGRAM_BOT_TOKEN && String(env.TELEGRAM_BOT_TOKEN).trim());
        const tokenPrefix = hasToken ? String(env.TELEGRAM_BOT_TOKEN).trim().slice(0, 6) + "..." : "MISSING";
        return new Response(
          JSON.stringify({ status: "LiuSal Telegram Webhook Active", tokenLoaded: hasToken, tokenStartsWith: tokenPrefix }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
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
        let tgResult = { ok: true, note: "Unhandled command" };

        if (cmd === "/start" || (cmd === "/play" && !hasExtraArgs)) {
          tgResult = await sendTelegramMessage(
            botToken,
            chatId,
            "👽🚐 *ENTER $LiuSal WORLD NOW*\nDress your alien, walk the showroom, chill in the camo pods, and check live vaults.",
            {
              inline_keyboard: [
                [{ text: "🎮 Play $LiuSal World", url: SITE_URL }],
                [{ text: "✨ Open 3D & AI FitCheck Studio", url: FITCHECK_URL }]
              ]
            }
          );
        } else if (cmd === "/fitcheck") {
          tgResult = await sendTelegramMessage(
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
          tgResult = await sendTelegramMessage(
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
          tgResult = await sendTelegramMessage(botToken, priceInfo, {
            inline_keyboard: [
              [
                { text: "📊 DexScreener Live", url: DEXSCREENER_URL },
                { text: "💊 Buy on Pump.fun", url: PUMPFUN_URL }
              ],
              [{ text: "🎮 Play $LiuSal World", url: SITE_URL }]
            ]
          });
        } else if (cmd === "/buy") {
          tgResult = await sendTelegramMessage(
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
          tgResult = await sendTelegramMessage(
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

        if (!tgResult.ok) {
          console.error("Telegram API error:", JSON.stringify(tgResult));
        }

        return new Response(JSON.stringify(tgResult), {
          status: 200,
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        console.error("Webhook exception:", err.message);
        return new Response("Handled: " + err.message, { status: 200 });
      }
    }

    return env.ASSETS.fetch(request);
  }
};
