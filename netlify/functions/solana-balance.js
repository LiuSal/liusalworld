const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const TOKEN_2022_PROGRAM = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";

const RPC_LIST = [
  process.env.SOLANA_RPC_URL,
  "https://api.mainnet-beta.solana.com",
  "https://solana-rpc.publicnode.com",
  "https://rpc.ankr.com/solana"
].filter(Boolean);

function extractWallet(event) {
  if (event.queryStringParameters && event.queryStringParameters.wallet) {
    return String(event.queryStringParameters.wallet).trim();
  }
  const raw = event.rawUrl || event.path || "";
  const qIdx = raw.indexOf("?");
  if (qIdx !== -1) {
    const params = new URLSearchParams(raw.slice(qIdx + 1));
    const w = params.get("wallet");
    if (w) return w.trim();
  }
  return "";
}

exports.handler = async (event) => {
  const wallet = extractWallet(event);
  if (!wallet) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Missing wallet parameter" })
    };
  }

  for (let i = 0; i < RPC_LIST.length; i++) {
    try {
      const res = await fetch(RPC_LIST[i], {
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
          const info = item.account && item.account.data && item.account.data.parsed && item.account.data.parsed.info;
          const tokenAmt = info && info.tokenAmount ? info.tokenAmount : {};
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
          console.log("Found LiuSal balance:", total, "for", wallet);
          return {
            statusCode: 200,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              totalUiAmount: total,
              decimals,
              programIdStr: programId,
              sourceTokenAccount: bestAcct
            })
          };
        }
      }
    } catch (err) {
      console.error("RPC check error on index", i, err && err.message);
    }
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      totalUiAmount: 0,
      decimals: 6,
      programIdStr: TOKEN_2022_PROGRAM,
      sourceTokenAccount: null
    })
  };
};
