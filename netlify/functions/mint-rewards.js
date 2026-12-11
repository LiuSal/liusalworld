const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const SITE_URL = "https://liusalworld.netlify.app";
const ALPHA_INVITE_URL = "https://t.me/+DdudZf4w4vFkMzgx";
const COMMUNITY_GROUP_ID = "-1002110415268";
const FALLBACK_ADMIN_ID = "6737756981";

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
    description: `Earned by permanently burning $2 worth of $LiuSal on-chain. Collect all 6 Alpha Holder Passes at ${SITE_URL}. Private Alpha Chat: ${ALPHA_INVITE_URL}`,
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
    : `Official $LiuSal Burn Collectible (${passObj.rarity})! Collect all 6 passes at ${SITE_URL}. Alpha Group: ${ALPHA_INVITE_URL}`;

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
          confirmTransaction: false
        }
      })
    });
    const data = await res.json();
    console.log("Helius mintCompressedNft response:", JSON.stringify(data));
    if (data && data.result && data.result.assetId) {
      return { ok: true, assetId: data.result.assetId, signature: data.result.signature || null };
    }
    return { ok: false, error: JSON.stringify(data.error || data) };
  } catch (err) {
    console.error("Helius mintCompressedNft exception:", err);
    return { ok: false, error: String(err) };
  }
}

async function sendTelegramAlert(botToken, chatIds, text, buttonText, buttonUrl) {
  if (!botToken) return;
  const uniqueIds = Array.from(new Set(chatIds.filter(Boolean)));
  for (let i = 0; i < uniqueIds.length; i++) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: uniqueIds[i],
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
          reply_markup: {
            inline_keyboard: [[{ text: buttonText, url: buttonUrl }]]
          }
        })
      });
      const out = await res.json();
      console.log(`Telegram alert to ${uniqueIds[i]}:`, JSON.stringify(out));
    } catch (err) {
      console.error(`Telegram alert error for ${uniqueIds[i]}:`, err);
    }
  }
}

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  const query = event.queryStringParameters || {};
  if (query.meta) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(buildMetadataJson(query.meta))
    };
  }

  const rpcUrl = process.env.SOLANA_RPC_URL;
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const adminId = process.env.ADMIN_TELEGRAM_ID || FALLBACK_ADMIN_ID;

  let body = {};
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch (_) {}

  const action = body.action || query.action || "";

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
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          blockhash: val ? val.blockhash : null,
          lastValidBlockHeight: val ? val.lastValidBlockHeight : null
        })
      };
    } catch (err) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: String(err) }) };
    }
  }

  if (action === "status") {
    const sig = body.signature || query.signature;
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
      const statusObj = data && data.result && data.result.value ? data.result.value[0] : null;
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ status: statusObj })
      };
    } catch (err) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: String(err) }) };
    }
  }

  const wallet = (body.wallet || "").trim();
  const txSignature = (body.signature || "").trim();
  const mode = body.mode || "burn";

  if (!wallet) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Missing wallet" }) };
  }

  const shortWallet = `${wallet.slice(0, 4)}...${wallet.slice(-4)}`;
  const solscanUrl = txSignature ? `https://solscan.io/tx/${txSignature}` : SITE_URL;

  if (mode === "alpha") {
    const chosenAlpha = ALPHA_CNFT_PASSES[Math.floor(Math.random() * ALPHA_CNFT_PASSES.length)];
    const mintResult = await mintHeliusCnft(rpcUrl, wallet, chosenAlpha, true);

    const msg =
      `🚨 <b>NEW $25 ALPHA VIP MEMBER!</b>\n\n` +
      `👤 <b>Wallet:</b> <code>${shortWallet}</code>\n` +
      `🎟️ <b>cNFT Dropped:</b> ${chosenAlpha.name}\n` +
      `🔗 <b>Proof:</b> <a href="${solscanUrl}">View on Solscan</a>`;

    await sendTelegramAlert(
      botToken,
      [COMMUNITY_GROUP_ID, adminId],
      msg,
      "🔓 Join $LiuSal Alpha ($25)",
      SITE_URL
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        ok: true,
        mode: "alpha",
        pass: chosenAlpha,
        inviteUrl: ALPHA_INVITE_URL,
        minted: mintResult
      })
    };
  }

  const ownedNumbers = Array.isArray(body.ownedNumbers) ? body.ownedNumbers : [];
  const rolledPass = pickWeightedPass(ownedNumbers);
  const mintResult = await mintHeliusCnft(rpcUrl, wallet, rolledPass, false);
  const newCount = Array.from(new Set([...ownedNumbers, rolledPass.number])).length;

  const burnMsg =
    `🔥 <b>NEW $2 $LiuSal ON-CHAIN BURN!</b>\n\n` +
    `👤 <b>Burner:</b> <code>${shortWallet}</code>\n` +
    `🃏 <b>Unlocked:</b> ${rolledPass.name} (<i>${rolledPass.rarity}</i>)\n` +
    `📊 <b>Set Progress:</b> ${newCount}/6 Alpha Passes\n` +
    `🔗 <b>Burn Proof:</b> <a href="${solscanUrl}">View on Solscan</a>`;

  await sendTelegramAlert(
    botToken,
    [COMMUNITY_GROUP_ID, adminId],
    burnMsg,
    "🔥 Burn $2 & Collect All 6 Passes",
    SITE_URL
  );

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      ok: true,
      mode: "burn",
      pass: rolledPass,
      minted: mintResult
    })
  };
};
