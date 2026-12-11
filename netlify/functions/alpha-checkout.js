// Save this file inside: netlify/functions/alpha-checkout.js
export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { txSignature, walletAddress, telegramHandle } = JSON.parse(event.body || "{}");
  if (!walletAddress) {
    return { statusCode: 400, body: JSON.stringify({ error: "Missing walletAddress" }) };
  }

  const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
  const LIQUID_WALLET = process.env.LIQUID_WALLET_ADDRESS || "8NmH6cEhVERPvpXgwDqB4eU5wibcVyKo4ooJxZSaa8zG";
  const HELIUS_RPC = process.env.SOLANA_RPC_URL;
  const ALPHA_COLLECTION_MINT = process.env.ALPHA_CNFT_COLLECTION_MINT || "";
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const ADMIN_TELEGRAM_ID = process.env.ADMIN_TELEGRAM_ID;
  const ALPHA_GROUP_INVITE_URL = "https://t.me/+Km8uiRj4tS1mYmEx";

  try {
    const dasRes = await fetch(HELIUS_RPC, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "alpha-cnft-check",
        method: "getAssetsByOwner",
        params: { ownerAddress: walletAddress, page: 1, limit: 100 }
      })
    });
    const { result: dasData } = await dasRes.json();

    let hasAlphaCnft = (dasData?.items || []).some((asset) => {
      const isAlphaPass =
        asset.content?.metadata?.name === "$LiuSal Alpha Chat Pass" ||
        (ALPHA_COLLECTION_MINT &&
          asset.grouping?.some((g) => g.group_key === "collection" && g.group_value === ALPHA_COLLECTION_MINT));
      return isAlphaPass && !asset.burnt;
    });

    let mintedAssetId = null;

    if (!hasAlphaCnft) {
      if (!txSignature) {
        return { statusCode: 402, body: JSON.stringify({ error: "Payment required ($25 in $LiuSal)" }) };
      }

      const txRes = await fetch(HELIUS_RPC, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getTransaction",
          params: [txSignature, { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: 0 }]
        })
      });
      const { result: tx } = await txRes.json();

      if (!tx || tx.meta?.err) {
        return { statusCode: 400, body: JSON.stringify({ error: "Transaction not confirmed yet. Retry in 3s." }) };
      }

      const preBal = tx.meta.preTokenBalances?.find(
        (b) => b.mint === LIUSAL_MINT && b.owner === LIQUID_WALLET
      )?.uiTokenAmount?.uiAmount || 0;

      const postBal = tx.meta.postTokenBalances?.find(
        (b) => b.mint === LIUSAL_MINT && b.owner === LIQUID_WALLET
      )?.uiTokenAmount?.uiAmount || 0;

      const receivedTokens = postBal - preBal;
      const priceRes = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${LIUSAL_MINT}`);
      const priceData = await priceRes.json();
      const liveUsdPrice = parseFloat(priceData.pairs?.[0]?.priceUsd || "0");
      const usdPaid = receivedTokens * liveUsdPrice;

      if (receivedTokens <= 0 || (liveUsdPrice > 0 && usdPaid < 24.25)) {
        return { statusCode: 403, body: JSON.stringify({ error: "Insufficient $25 $LiuSal payment" }) };
      }

      const mintParams = {
        name: "$LiuSal Alpha Chat Pass",
        symbol: "LIUSAL",
        owner: walletAddress,
        description: "Verified $LiuSal Alpha Group Pass — Grants access to $LiuSal Alpha Group & VIP Crib.",
        attributes: [
          { trait_type: "Channel", value: "$LiuSal Alpha Group" },
          { trait_type: "Tier", value: "Alpha Holder" }
        ],
        imageUrl: "https://liusalworld.netlify.app/assets/alpha-pass-cnft.png",
        externalUrl: "https://liusalworld.netlify.app",
        sellerFeeBasisPoints: 1500
      };
      if (ALPHA_COLLECTION_MINT) {
        mintParams.collection = ALPHA_COLLECTION_MINT;
      }

      const mintRes = await fetch(HELIUS_RPC, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: "mint-alpha-cnft",
          method: "mintCompressedNft",
          params: mintParams
        })
      });
      const mintData = await mintRes.json();
      mintedAssetId = mintData.result?.assetId || "Minted";
      hasAlphaCnft = true;
    }

    if (ADMIN_TELEGRAM_ID && BOT_TOKEN) {
      const msg =
        `$LiuSal ALPHA GROUP — READY TO APPROVE
` +
        `Telegram User: ${telegramHandle || "Check pending join request"}
` +
        `Wallet: ${walletAddress}
` +
        `cNFT Pass: ${mintedAssetId ? `Minted (${mintedAssetId})` : "Verified in Wallet"}
` +
        `Action: Approve their join request in $LiuSal Alpha Group`;

      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: ADMIN_TELEGRAM_ID,
          text: msg
        })
      });
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        success: true,
        cnftSentToWallet: true,
        assetId: mintedAssetId,
        alphaGroupUrl: ALPHA_GROUP_INVITE_URL
      })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
