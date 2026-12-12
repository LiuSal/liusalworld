export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/telegram-webhook") {
      if (request.method === "GET") {
        return new Response("LiuSal Telegram Webhook Active", { status: 200 });
      }
      if (request.method === "POST") {
        try {
          const update = await request.json();
          await handleTelegramUpdate(update, env);
        } catch (err) {
          console.error("Webhook error:", err);
        }
        return new Response("OK", { status: 200 });
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  }
};

async function handleTelegramUpdate(update, env) {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.error("Missing TELEGRAM_BOT_TOKEN secret");
    return;
  }

  const message = update.message || update.edited_message;
  if (!message || !message.chat) return;

  const chatId = message.chat.id;
  const appUrl = "https://liusalworld.liusalnyc.workers.dev";
  const fitcheckUrl = "https://liusalworld.liusalnyc.workers.dev/fitcheck.html";
  const mint = env.LIUSAL_MINT || "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
  const treasury = env.TREASURY_WALLET || "";

  // Greet new group members
  if (Array.isArray(message.new_chat_members) && message.new_chat_members.length > 0) {
    const names = message.new_chat_members
      .filter((m) => !m.is_bot)
      .map((m) => m.first_name || m.username || "LiuSalien")
      .join(", ");
    if (names) {
      await sendTelegramMessage(token, {
        chat_id: chatId,
        text: `👽 Welcome to $LiuSal, ${names}! Step into the RV Pop-Up Shop, try outfits in AI FitCheck, and explore LiuSal World.`,
        reply_markup: {
          inline_keyboard: [
            [{ text: "🚀 Enter $LiuSal World", url: appUrl }]
          ]
        }
      });
    }
    return;
  }

  const rawText = (message.text || "").trim();
  if (!rawText.startsWith("/")) return;

  // Strip @BotUsername suffix (e.g., /play@LiuSalAlphaBot -> /play)
  const command = rawText.split(/\s+/)[0].split("@")[0].toLowerCase();

  if (command === "/start") {
    await sendTelegramMessage(token, {
      chat_id: chatId,
      text: "👽 Welcome to $LiuSal World!\n\nExplore the RV Pop-Up Shop, test outfits in AI FitCheck Studio, check live $LiuSal stats, and view the community Treasury.",
      reply_markup: {
        inline_keyboard: [
          [{ text: "🚀 Enter $LiuSal World", url: appUrl }],
          [{ text: "👕 AI FitCheck Studio", url: fitcheckUrl }]
        ]
      }
    });
    return;
  }

  if (command === "/play") {
    await sendTelegramMessage(token, {
      chat_id: chatId,
      text: "🎮 Ready to enter $LiuSal World? Tap below to launch the RV Pop-Up Shop & game!",
      reply_markup: {
        inline_keyboard: [
          [{ text: "🚀 Enter $LiuSal World", url: appUrl }]
        ]
      }
    });
    return;
  }

  if (command === "/fitcheck") {
    await sendTelegramMessage(token, {
      chat_id: chatId,
      text: "👕 Launch AI FitCheck Studio to try on $LiuSal gear:",
      reply_markup: {
        inline_keyboard: [
          [{ text: "✨ Open AI FitCheck", url: fitcheckUrl }]
        ]
      }
    });
    return;
  }

  if (command === "/ca") {
    await sendTelegramMessage(token, {
      chat_id: chatId,
      text: `🪙 Official $LiuSal Contract Address (Solana):\n\n<code>${mint}</code>`,
      parse_mode: "HTML"
    });
    return;
  }

  if (command === "/treasury" || command === "/wallet") {
    if (!treasury) {
      await sendTelegramMessage(token, {
        chat_id: chatId,
        text: "🏦 Treasury wallet address is not configured yet."
      });
      return;
    }
    let solLine = "";
    try {
      const rpcRes = await fetch("https://api.mainnet-beta.solana.com", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getBalance",
          params: [treasury]
        })
      });
      const rpcData = await rpcRes.json();
      if (rpcData && rpcData.result && typeof rpcData.result.value === "number") {
        const sol = (rpcData.result.value / 1e9).toFixed(4);
        solLine = `\n💰 Live Balance: <b>${sol} SOL</b>`;
      }
    } catch (e) {
      console.error("Treasury balance fetch error:", e);
    }

    await sendTelegramMessage(token, {
      chat_id: chatId,
      text: `🏦 <b>$LiuSal Official Treasury Wallet</b>\n\n<code>${treasury}</code>${solLine}`,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [{ text: "🔍 View on Solscan", url: `https://solscan.io/account/${treasury}` }]
        ]
      }
    });
    return;
  }

  if (command === "/price") {
    try {
      const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mint}`);
      const data = await res.json();
      const pairs = Array.isArray(data.pairs) ? data.pairs : [];
      if (pairs.length === 0) {
        await sendTelegramMessage(token, {
          chat_id: chatId,
          text: `📊 Live market pair not indexed yet for <code>${mint}</code>.\n\nCheck DexScreener or Pump.fun for live updates.`,
          parse_mode: "HTML"
        });
        return;
      }
      pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
      const top = pairs[0];
      const priceUsd = top.priceUsd ? `$${top.priceUsd}` : "N/A";
      const change24h = top.priceChange?.h24 !== undefined ? `${top.priceChange.h24}%` : "N/A";
      const liqUsd = top.liquidity?.usd ? `$${Number(top.liquidity.usd).toLocaleString()}` : "N/A";
      const fdvUsd = top.fdv ? `$${Number(top.fdv).toLocaleString()}` : "N/A";

      await sendTelegramMessage(token, {
        chat_id: chatId,
        text: `📊 <b>$LiuSal Live Market Stats</b>\n\n💵 Price: <b>${priceUsd}</b>\n📈 24h Change: <b>${change24h}</b>\n💧 Liquidity: <b>${liqUsd}</b>\n🏦 Market Cap / FDV: <b>${fdvUsd}</b>`,
        parse_mode: "HTML",
        reply_markup: {
          inline_keyboard: [
            [{ text: "📈 Open DexScreener", url: top.url || `https://dexscreener.com/solana/${mint}` }]
          ]
        }
      });
    } catch (e) {
      console.error("Price fetch error:", e);
      await sendTelegramMessage(token, {
        chat_id: chatId,
        text: "⚠️ Could not fetch live price right now. Please try again shortly."
      });
    }
    return;
  }

  if (command === "/help") {
    await sendTelegramMessage(token, {
      chat_id: chatId,
      text: "👽 <b>$LiuSal Bot Commands</b>\n\n/start - Welcome & quick launch buttons\n/play - Enter $LiuSal World\n/price - Live $LiuSal price & liquidity\n/treasury - Official $LiuSal Treasury wallet & SOL balance\n/ca - Official Solana contract address\n/fitcheck - Open AI FitCheck Studio\n/help - Show this menu",
      parse_mode: "HTML"
    });
  }
}

async function sendTelegramMessage(token, payload) {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const errText = await res.text();
    console.error("Telegram sendMessage failed:", res.status, errText);
  }
}
