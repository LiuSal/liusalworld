export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Handle Telegram Webhook POST requests
    if (request.method === "POST" && url.pathname === "/telegram-webhook") {
      try {
        const update = await request.json();
        await handleTelegramUpdate(update, env);
        return new Response("OK", { status: 200 });
      } catch (err) {
        return new Response("OK", { status: 200 });
      }
    }

    // 2. Serve all static website, game, music, and HTML assets
    return env.ASSETS.fetch(request);
  }
};

async function handleTelegramUpdate(update, env) {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token) return;

  const siteUrl = "https://liusalworld.liusalnyc.workers.dev";
  const fitcheckUrl = `${siteUrl}/fitcheck.html`;
  const mint = (env.LIUSAL_MINT || "").trim();
  const treasury = (env.TREASURY_WALLET || "").trim();

  // Welcome new members joining the LiuSaliens group
  if (update.message && Array.isArray(update.message.new_chat_members)) {
    const chatId = update.message.chat.id;
    for (const member of update.message.new_chat_members) {
      if (member.is_bot) continue;
      const name = member.first_name || "LiuSalien";
      const text =
        `👽 Welcome to the *LiuSaliens* community, *${escapeMarkdown(name)}*!\n\n` +
        `Step inside *$LiuSal World*, explore the RV Pop-Up Shop, try outfits in AI FitCheck, and rep the movement.`;
      await sendMessage(token, chatId, text, {
        inline_keyboard: [[{ text: "🛸 Enter $LiuSal World", url: siteUrl }]]
      });
    }
    return;
  }

  const msg = update.message;
  if (!msg || !msg.text) return;

  const chatId = msg.chat.id;
  const rawCmd = msg.text.trim().split(/\s+/)[0].toLowerCase();
  const cmd = rawCmd.split("@")[0];

  if (cmd === "/start") {
    const text =
      `👽 *Welcome to $LiuSal World!*\n\n` +
      `Explore the interactive RV Pop-Up Shop, test outfits in AI FitCheck Studio, and track live ecosystem rewards.\n\n` +
      `Tap below to launch or use the menu commands anytime.`;
    await sendMessage(token, chatId, text, {
      inline_keyboard: [
        [{ text: "🛸 Enter $LiuSal World", url: siteUrl }],
        [
          { text: "👕 AI FitCheck", url: fitcheckUrl },
          { text: "📊 /price", callback_data: "price" }
        ]
      ]
    });
  } else if (cmd === "/play") {
    const text =
      `🎮 *Launch $LiuSal World*\n\n` +
      `Tap below to jump straight into the RV Pop-Up Shop and explore the world:`;
    await sendMessage(token, chatId, text, {
      inline_keyboard: [[{ text: "🛸 Play $LiuSal World", url: siteUrl }]]
    });
  } else if (cmd === "/fitcheck") {
    const text =
      `👕 *AI FitCheck Studio*\n\n` +
      `Preview exclusive $LiuSal gear and test your style directly in your browser:`;
    await sendMessage(token, chatId, text, {
      inline_keyboard: [[{ text: "✨ Open AI FitCheck", url: fitcheckUrl }]]
    });
  } else if (cmd === "/price") {
    if (!mint) {
      await sendMessage(
        token,
        chatId,
        `📊 *$LiuSal Price Tracker*\n\nToken contract address (\`LIUSAL_MINT\`) is not configured yet in Cloudflare Secrets.`
      );
      return;
    }
    try {
      const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mint}`);
      const data = await res.json();
      const pair = data && Array.isArray(data.pairs) && data.pairs[0];
      if (!pair) {
        await sendMessage(
          token,
          chatId,
          `📊 *$LiuSal Live Price*\n\nNo active liquidity pair found yet on DexScreener for:\n\`${mint}\``
        );
        return;
      }
      const priceUsd = pair.priceUsd ? `$${pair.priceUsd}` : "N/A";
      const change24h =
        pair.priceChange && pair.priceChange.h24 !== undefined
          ? `${pair.priceChange.h24 >= 0 ? "+" : ""}${pair.priceChange.h24}%`
          : "N/A";
      const liq =
        pair.liquidity && pair.liquidity.usd
          ? `$${Number(pair.liquidity.usd).toLocaleString("en-US", { maximumFractionDigits: 0 })}`
          : "N/A";
      const fdv = pair.fdv
        ? `$${Number(pair.fdv).toLocaleString("en-US", { maximumFractionDigits: 0 })}`
        : "N/A";

      const text =
        `📊 *$LiuSal Live Market Stats*\n\n` +
        `• *Price:* ${priceUsd}\n` +
        `• *24h Change:* ${change24h}\n` +
        `• *Liquidity:* ${liq}\n` +
        `• *FDV / MCap:* ${fdv}\n\n` +
        `*CA:* \`${mint}\``;

      const buttons = [];
      if (pair.url) {
        buttons.push([{ text: "📈 View Chart on DexScreener", url: pair.url }]);
      }
      buttons.push([{ text: "🛸 Enter $LiuSal World", url: siteUrl }]);

      await sendMessage(token, chatId, text, { inline_keyboard: buttons });
    } catch (e) {
      await sendMessage(
        token,
        chatId,
        `⚠️ Unable to fetch live $LiuSal price right now. Please try again in a moment.`
      );
    }
  } else if (cmd === "/treasury" || cmd === "/wallet") {
    if (!treasury) {
      await sendMessage(
        token,
        chatId,
        `🏦 *$LiuSal Treasury Wallet*\n\nTreasury address (\`TREASURY_WALLET\`) is not configured yet in Cloudflare Secrets.`
      );
      return;
    }
    let solBalanceText = "";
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
        solBalanceText = `• *SOL Balance:* ${sol} SOL\n`;
      }
    } catch (e) {}

    const text =
      `🏦 *Official $LiuSal Treasury Wallet*\n\n` +
      `${solBalanceText}` +
      `• *Address:*\n\`${treasury}\`\n\n` +
      `Always verify official links before sending any transaction.`;

    await sendMessage(token, chatId, text, {
      inline_keyboard: [
        [{ text: "🔍 View on Solscan", url: `https://solscan.io/account/${treasury}` }],
        [{ text: "🛸 Enter $LiuSal World", url: siteUrl }]
      ]
    });
  } else if (cmd === "/ca") {
    if (!mint) {
      await sendMessage(
        token,
        chatId,
        `🪙 *$LiuSal Contract Address*\n\nContract address (\`LIUSAL_MINT\`) is not configured yet in Cloudflare Secrets.`
      );
      return;
    }
    await sendMessage(
      token,
      chatId,
      `🪙 *Official $LiuSal Contract Address (Solana):*\n\n\`${mint}\``,
      {
        inline_keyboard: [[{ text: "🛸 Enter $LiuSal World", url: siteUrl }]]
      }
    );
  } else if (cmd === "/help") {
    const text =
      `🛸 *$LiuSal Alpha Bot Commands*\n\n` +
      `• /start — Welcome & launch menu\n` +
      `• /play — Enter $LiuSal World (RV Pop-Up Shop)\n` +
      `• /fitcheck — Open AI FitCheck Studio\n` +
      `• /price — Live $LiuSal price, liquidity & chart\n` +
      `• /treasury — Official $LiuSal Treasury Wallet & balance\n` +
      `• /ca — Official $LiuSal Solana contract address\n` +
      `• /help — Show this command list`;
    await sendMessage(token, chatId, text, {
      inline_keyboard: [[{ text: "🛸 Enter $LiuSal World", url: siteUrl }]]
    });
  }
}

async function sendMessage(token, chatId, text, replyMarkup) {
  const payload = {
    chat_id: chatId,
    text,
    parse_mode: "Markdown",
    disable_web_page_preview: true
  };
  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

function escapeMarkdown(str) {
  return String(str).replace(/([_*`\[])/g, "\\$1");
}
