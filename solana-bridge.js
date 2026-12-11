const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const ALPHA_TREASURY = "9r58DckD4BEJYumdhyhGdSyyFeoYqUa3do5qQwz8c6jM";
const LP_VAULT = "Gef1Ksf9TeBENeFKEYLioBGof27PdFEN4dNz56q8Pr8B";
const ALPHA_INVITE_URL = "https://" + "t.me/+DdudZf4w4vFkMzgx";
const PUMPFUN_COIN_URL = "https://" + "pump.fun/coin/" + LIUSAL_MINT;
const FITCHECK_PATH = "/fitcheck.html";
const REWARDS_ENDPOINT = "/.netlify/functions/mint-rewards";
const BALANCE_ENDPOINT = "/.netlify/functions/solana-balance";

const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022_PROGRAM_ID = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const ASSOCIATED_TOKEN_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";

const RPC_ENDPOINTS = [
  "https://" + "solana-rpc.publicnode.com",
  "https://" + "api.mainnet-beta.solana.com",
  "https://" + "rpc.ankr.com/solana"
];

const ALPHA_PASS_ASSETS = [
  { id: 1, name: "Alpha Holder Pass #1", file: "/assets/alpha-holder-pass-1.png", rarity: "Common" },
  { id: 2, name: "Alpha Holder Pass #2", file: "/assets/alpha-holder-pass-2.png", rarity: "Common" },
  { id: 3, name: "Alpha Holder Pass #3", file: "/assets/alpha-holder-pass-3.png", rarity: "Uncommon" },
  { id: 4, name: "Alpha Holder Pass #4", file: "/assets/alpha-holder-pass-4.png", rarity: "Uncommon" },
  { id: 5, name: "Alpha Holder Pass #5", file: "/assets/alpha-holder-pass-5.png", rarity: "Rare" },
  { id: 6, name: "Alpha Holder Pass #6", file: "/assets/alpha-holder-pass-6.png", rarity: "Ultra Rare" }
];

let connectedWalletPubkey = null;
let connectedProviderType = null;
let mwaAuthToken = null;
let isTxBusy = false;

function ensureWeb3Loaded() {
  return new Promise((resolve, reject) => {
    if (window.solanaWeb3) return resolve(window.solanaWeb3);
    const script = document.createElement("script");
    script.src = "https://" + "unpkg.com/@solana/web3.js@1.95.3/lib/index.iife.min.js";
    script.onload = () => resolve(window.solanaWeb3);
    script.onerror = () => reject(new Error("Failed to load Solana Web3 library."));
    document.head.appendChild(script);
  });
}

function base64ToUint8Array(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function uint8ArrayToBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

async function getWorkingConnection() {
  const web3 = await ensureWeb3Loaded();
  for (let i = 0; i < RPC_ENDPOINTS.length; i++) {
    try {
      const conn = new web3.Connection(RPC_ENDPOINTS[i], "confirmed");
      await conn.getLatestBlockhash("confirmed");
      return conn;
    } catch (_) {}
  }
  return new web3.Connection(RPC_ENDPOINTS[0], "confirmed");
}

async function fetchFastBlockhash(conn) {
  try {
    const res = await fetch(REWARDS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "blockhash" })
    });
    const data = await res.json();
    if (data && data.blockhash) {
      return {
        blockhash: data.blockhash,
        lastValidBlockHeight: data.lastValidBlockHeight || 0
      };
    }
  } catch (_) {}
  return await conn.getLatestBlockhash("confirmed");
}

async function waitForSignatureHttp(signature, conn) {
  const maxAttempts = 25;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch(REWARDS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status", signature })
      });
      const data = await res.json();
      if (data && data.confirmed) {
        if (data.err) throw new Error("Transaction failed on-chain: " + JSON.stringify(data.err));
        return true;
      }
    } catch (e) {
      if (e && String(e.message || "").includes("Transaction failed")) throw e;
    }

    try {
      const st = await conn.getSignatureStatuses([signature]);
      const val = st && st.value && st.value[0];
      if (val) {
        if (val.err) throw new Error("Transaction failed on-chain: " + JSON.stringify(val.err));
        if (val.confirmationStatus === "confirmed" || val.confirmationStatus === "finalized") {
          return true;
        }
      }
    } catch (e) {
      if (e && String(e.message || "").includes("Transaction failed")) throw e;
    }

    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error("Confirmation still pending. Check Solscan receipt: " + signature.slice(0, 10) + "...");
}

function formatCompactTokens(num) {
  if (!num || num <= 0) return "0";
  if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
  if (num >= 1e3) return (num / 1e3).toFixed(1) + "K";
  return Math.floor(num).toLocaleString();
}

async function getUserLiusalBalance(conn, ownerPubkeyStr) {
  try {
    const res = await fetch(`${BALANCE_ENDPOINT}?wallet=${encodeURIComponent(ownerPubkeyStr)}`);
    if (res.ok) {
      const srv = await res.json();
      if (srv && parseFloat(srv.totalUiAmount || "0") > 0) {
        const web3 = await ensureWeb3Loaded();
        return {
          totalUiAmount: parseFloat(srv.totalUiAmount),
          decimals: srv.decimals ?? 6,
          programIdStr: srv.programIdStr || TOKEN_2022_PROGRAM_ID,
          sourceTokenAccount: srv.sourceTokenAccount ? new web3.PublicKey(srv.sourceTokenAccount) : null
        };
      }
    }
  } catch (_) {}

  const web3 = await ensureWeb3Loaded();
  const owner = new web3.PublicKey(ownerPubkeyStr);
  const mint = new web3.PublicKey(LIUSAL_MINT);
  const ataProgPk = new web3.PublicKey(ASSOCIATED_TOKEN_PROGRAM_ID);
  const programs = [TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID];

  for (let i = 0; i < programs.length; i++) {
    const progStr = programs[i];
    try {
      const tokenProgPk = new web3.PublicKey(progStr);
      const [ata] = web3.PublicKey.findProgramAddressSync(
        [owner.toBuffer(), tokenProgPk.toBuffer(), mint.toBuffer()],
        ataProgPk
      );
      const balResp = await conn.getTokenAccountBalance(ata);
      const amt = parseFloat(balResp?.value?.uiAmountString || balResp?.value?.uiAmount || "0");
      if (amt > 0) {
        return {
          totalUiAmount: amt,
          decimals: balResp.value.decimals ?? 6,
          programIdStr: progStr,
          sourceTokenAccount: ata
        };
      }
    } catch (_) {}
  }

  for (let i = 0; i < programs.length; i++) {
    try {
      const parsed = await conn.getParsedTokenAccountsByOwner(owner, { mint });
      const list = parsed?.value || [];
      for (let j = 0; j < list.length; j++) {
        const info = list[j].account?.data?.parsed?.info;
        const amt = parseFloat(info?.tokenAmount?.uiAmountString || info?.tokenAmount?.uiAmount || "0");
        if (amt > 0) {
          return {
            totalUiAmount: amt,
            decimals: info.tokenAmount.decimals ?? 6,
            programIdStr: list[j].account.owner.toBase58(),
            sourceTokenAccount: list[j].pubkey
          };
        }
      }
    } catch (_) {}
  }

  const token2022Pk = new web3.PublicKey(TOKEN_2022_PROGRAM_ID);
  const [fallbackAta] = web3.PublicKey.findProgramAddressSync(
    [owner.toBuffer(), token2022Pk.toBuffer(), mint.toBuffer()],
    ataProgPk
  );

  return {
    totalUiAmount: 0,
    decimals: 6,
    programIdStr: TOKEN_2022_PROGRAM_ID,
    sourceTokenAccount: fallbackAta
  };
}

async function updateWalletHudButton(pubkeyStr) {
  const btn = document.getElementById("hud-wallet-btn");
  if (!btn) return;
  if (!pubkeyStr) {
    btn.textContent = "Connect Wallet";
    btn.style.borderColor = "#30363d";
    btn.style.color = "#e6edf3";
    return;
  }

  const shortAddr = `${pubkeyStr.slice(0, 4)}...${pubkeyStr.slice(-4)}`;
  btn.textContent = `${shortAddr} • Checking...`;
  btn.style.borderColor = "#3fb950";
  btn.style.color = "#3fb950";

  try {
    const conn = await getWorkingConnection();
    const bal = await getUserLiusalBalance(conn, pubkeyStr);
    if (bal.totalUiAmount > 0) {
      btn.textContent = `${shortAddr} • ${formatCompactTokens(bal.totalUiAmount)} $LiuSal`;
    } else {
      btn.textContent = `Connected: ${shortAddr}`;
    }
  } catch (_) {
    btn.textContent = `Connected: ${shortAddr}`;
  }
}

function showWalletChooserModal(onPick) {
  const existing = document.getElementById("liusal-wallet-modal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "liusal-wallet-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.88);display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;pointer-events:auto;";
  modal.innerHTML = `
    <div style="background:#0d1117;border:1px solid #30363d;border-radius:16px;max-width:380px;width:100%;padding:20px;color:#e6edf3;pointer-events:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:15px;color:#3fb950;">Select Solana Wallet</strong>
        <button id="close-wallet-chooser-btn" style="background:none;border:none;color:#8b949e;font-size:22px;cursor:pointer;pointer-events:auto;">&times;</button>
      </div>
      <button id="pick-phantom-btn" style="width:100%;background:#ab9ff2;border:none;color:#111;font-weight:800;padding:12px;border-radius:10px;cursor:pointer;font-size:14px;margin-bottom:10px;pointer-events:auto;">
        👻 Connect Phantom Wallet
      </button>
      <button id="pick-mwa-btn" style="width:100%;background:#21262d;border:1px solid #3fb950;color:#e6edf3;font-weight:800;padding:12px;border-radius:10px;cursor:pointer;font-size:14px;pointer-events:auto;">
        📱 Seeker Seed Vault / Mobile Wallet
      </button>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById("close-wallet-chooser-btn").onclick = () => modal.remove();
  document.getElementById("pick-phantom-btn").onclick = () => {
    modal.remove();
    onPick("phantom");
  };
  document.getElementById("pick-mwa-btn").onclick = () => {
    modal.remove();
    onPick("mwa");
  };
}

async function connectWithMode(mode) {
  try {
    const web3 = await ensureWeb3Loaded();

    if (mode === "phantom") {
      const provider = window.phantom?.solana || window.solana;
      if (!provider || (!provider.isPhantom && !provider.connect)) {
        const targetUrl = encodeURIComponent(window.location.href);
        window.location.href = "https://" + "phantom.app/ul/browse/" + targetUrl + "?ref=" + encodeURIComponent(window.location.origin);
        return null;
      }
      const resp = await provider.connect();
      const pk = resp?.publicKey || provider.publicKey;
      if (!pk) throw new Error("Phantom returned an empty public key.");
      connectedWalletPubkey = pk.toString();
      connectedProviderType = "injected";
      await updateWalletHudButton(connectedWalletPubkey);
      return connectedWalletPubkey;
    }

    const mwaUrl = "https://" + "esm.sh/@solana-mobile/mobile-wallet-adapter-protocol-web3js@2.1.3";
    const mwa = await import(mwaUrl);
    await mwa.transact(async (wallet) => {
      const auth = await wallet.authorize({
        cluster: "mainnet-beta",
        identity: {
          name: "$LiuSal World",
          uri: window.location.origin,
          icon: "/favicon.ico"
        }
      });
      mwaAuthToken = auth.auth_token;
      const acct = auth.accounts && auth.accounts[0];
      if (!acct) throw new Error("No wallet account authorized.");

      if (acct.publicKey) {
        connectedWalletPubkey = acct.publicKey.toString();
      } else if (acct.address) {
        const rawBytes = base64ToUint8Array(acct.address);
        connectedWalletPubkey = new web3.PublicKey(rawBytes).toBase58();
      }
    });

    if (!connectedWalletPubkey) throw new Error("Could not read mobile wallet address.");
    connectedProviderType = "mwa";
    await updateWalletHudButton(connectedWalletPubkey);
    return connectedWalletPubkey;
  } catch (err) {
    alert("Wallet connection notice: " + (err?.message || err));
    return null;
  }
}

function connectLiusalWallet() {
  return new Promise((resolve) => {
    if (window.phantom?.solana?.isPhantom) {
      connectWithMode("phantom").then(resolve);
      return;
    }
    showWalletChooserModal((chosenMode) => {
      connectWithMode(chosenMode).then(resolve);
    });
  });
}

async function getLiusalUsdPrice() {
  try {
    const pumpUrl = "https://" + "frontend-api-v3.pump.fun/coins/" + LIUSAL_MINT;
    const pRes = await fetch(pumpUrl);
    if (pRes.ok) {
      const coin = await pRes.json();
      const vSol = Number(coin?.virtual_sol_reserves || 0);
      const vTok = Number(coin?.virtual_token_reserves || 0);
      if (vSol > 0 && vTok > 0) {
        const solPriceRes = await fetch("https://" + "api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd");
        const solJson = await solPriceRes.json();
        const solUsd = Number(solJson?.solana?.usd || 145);
        const priceInSol = (vSol / 1e9) / (vTok / 1e6);
        const usdPrice = priceInSol * solUsd;
        if (usdPrice >= 0.0000025) return usdPrice;
      }
    }
  } catch (_) {}

  try {
    const dexUrl = "https://" + "api.dexscreener.com/latest/dex/tokens/" + LIUSAL_MINT;
    const res = await fetch(dexUrl);
    const data = await res.json();
    const pairs = Array.isArray(data.pairs) ? data.pairs.filter((p) => p.chainId === "solana") : [];
    if (pairs.length > 0) {
      pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
      const price = parseFloat(pairs[0].priceUsd || "0");
      if (price >= 0.0000025) return price;
    }
  } catch (_) {}

  return 0.00000321;
}

async function checkSolGasBalance(conn, ownerPk) {
  try {
    const lamports = await conn.getBalance(ownerPk, "confirmed");
    return lamports / 1e9;
  } catch (_) {
    return 1;
  }
}

function showSwapTopUpModal(neededTokens, currentBalance, label, resumeCallback) {
  const existing = document.getElementById("liusal-swap-modal");
  if (existing) existing.remove();

  const shortfall = Math.max(1000, Math.ceil((neededTokens - currentBalance) * 1.03));

  const modal = document.createElement("div");
  modal.id = "liusal-swap-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.88);display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;pointer-events:auto;";
  modal.innerHTML = `
    <div style="background:#0d1117;border:1px solid #2ea043;border-radius:16px;max-width:420px;width:100%;padding:20px;color:#e6edf3;box-shadow:0 12px 40px rgba(0,0,0,0.75);pointer-events:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong style="color:#3fb950;font-size:16px;">Top Up ~${shortfall.toLocaleString()} $LiuSal</strong>
        <button id="close-topup-modal-btn" style="background:none;border:none;color:#8b949e;font-size:22px;cursor:pointer;pointer-events:auto;">&times;</button>
      </div>
      <p style="font-size:13px;color:#c9d1d9;line-height:1.5;margin:0 0 14px;">
        ${label} requires <b>~${Math.ceil(neededTokens).toLocaleString()} $LiuSal</b>. Your connected wallet holds <b>${Math.floor(currentBalance).toLocaleString()} $LiuSal</b>. Buy $LiuSal on Pump.fun or switch wallets below.
      </p>
      <a href="${PUMPFUN_COIN_URL}" target="_blank" rel="noopener" style="display:block;text-align:center;background:#1f6feb;color:#fff;font-weight:700;padding:12px;border-radius:10px;text-decoration:none;margin-bottom:8px;pointer-events:auto;">
        Buy $LiuSal on Pump.fun Pool &nearr;
      </a>
      <button id="liusal-switch-wallet-btn" style="width:100%;background:#21262d;border:1px solid #30363d;color:#e6edf3;font-weight:700;padding:10px;border-radius:10px;cursor:pointer;font-size:13px;margin-bottom:8px;pointer-events:auto;">
        Switch Wallet (Phantom / Seeker)
      </button>
      <button id="liusal-resume-pay-btn" style="width:100%;background:#2ea043;border:none;color:#fff;font-weight:700;padding:12px;border-radius:10px;cursor:pointer;font-size:14px;pointer-events:auto;">
        I Completed Buy &mdash; Resume ${label}
      </button>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById("close-topup-modal-btn").onclick = () => modal.remove();
  document.getElementById("liusal-switch-wallet-btn").onclick = async () => {
    modal.remove();
    connectedWalletPubkey = null;
    await connectLiusalWallet();
  };
  document.getElementById("liusal-resume-pay-btn").onclick = () => {
    modal.remove();
    resumeCallback();
  };
}

async function triggerBackendReward(payload) {
  try {
    const res = await fetch(REWARDS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return await res.json();
  } catch (err) {
    return { ok: false, error: err?.message || "Reward endpoint unreachable" };
  }
}

function showAlphaUnlockModal(txSig, rewardResult) {
  const existing = document.getElementById("liusal-unlock-modal");
  if (existing) existing.remove();

  const solscanTxUrl = "https://" + "solscan.io/tx/" + txSig;
  const cnftName = rewardResult?.passName || "$LiuSal Alpha VIP cNFT Pass";
  const cnftImg = rewardResult?.imageUrl || "/assets/cnf-burn-1.png";

  const modal = document.createElement("div");
  modal.id = "liusal-unlock-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;pointer-events:auto;";
  modal.innerHTML = `
    <div style="background:#0d1117;border:2px solid #3fb950;border-radius:16px;max-width:420px;width:100%;padding:22px;color:#e6edf3;text-align:center;pointer-events:auto;">
      <img src="${cnftImg}" alt="${cnftName}" style="width:96px;height:96px;object-fit:cover;border-radius:14px;border:2px solid #3fb950;margin-bottom:10px;" />
      <h3 style="margin:0 0 6px;color:#3fb950;">🔓 Alpha Chat Unlocked!</h3>
      <div style="font-size:12px;color:#8b949e;margin-bottom:10px;">Dropped to Wallet: <b style="color:#e6edf3;">${cnftName}</b></div>
      <p style="font-size:13px;color:#c9d1d9;line-height:1.5;margin:0 0 14px;">
        Your $25 $LiuSal transfer is confirmed on-chain and your VIP cNFT pass + Telegram invite link are active.
      </p>
      <a href="${ALPHA_INVITE_URL}" target="_blank" rel="noopener" style="display:block;background:#2ea043;color:#fff;font-weight:700;padding:13px;border-radius:10px;text-decoration:none;margin-bottom:10px;pointer-events:auto;">
        Join $LiuSal Alpha Group on Telegram &rarr;
      </a>
      <a href="${solscanTxUrl}" target="_blank" rel="noopener" style="display:block;color:#58a6ff;font-size:12px;text-decoration:none;margin-bottom:12px;pointer-events:auto;">
        View Solscan Receipt (${txSig.slice(0, 8)}...)
      </a>
      <button id="close-alpha-unlock-btn" style="background:#21262d;border:1px solid #30363d;color:#c9d1d9;padding:8px 16px;border-radius:8px;cursor:pointer;pointer-events:auto;">
        Close
      </button>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById("close-alpha-unlock-btn").onclick = () => modal.remove();
}

function getCollectedPasses() {
  try {
    return JSON.parse(localStorage.getItem("liusal_collected_passes") || "[]");
  } catch (_) {
    return [];
  }
}

function saveCollectedPass(passId) {
  const list = getCollectedPasses();
  if (!list.includes(passId)) {
    list.push(passId);
    localStorage.setItem("liusal_collected_passes", JSON.stringify(list));
  }
  return list;
}

function showBurnWinModal(txSig, passObj, collectedList) {
  const existing = document.getElementById("liusal-burn-win-modal");
  if (existing) existing.remove();

  const solscanTxUrl = "https://" + "solscan.io/tx/" + txSig;
  const modal = document.createElement("div");
  modal.id = "liusal-burn-win-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.92);display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;pointer-events:auto;";
  modal.innerHTML = `
    <div style="background:#0d1117;border:2px solid #f78166;border-radius:16px;max-width:420px;width:100%;padding:22px;color:#e6edf3;text-align:center;pointer-events:auto;">
      <div style="font-size:12px;font-weight:800;color:#f78166;letter-spacing:1px;margin-bottom:8px;">🔥 ON-CHAIN BURN CONFIRMED</div>
      <img src="${passObj.file}" alt="${passObj.name}" style="width:128px;height:128px;object-fit:cover;border-radius:16px;border:2px solid #f78166;margin-bottom:10px;" />
      <h3 style="margin:0 0 4px;color:#ffffff;">${passObj.name}</h3>
      <div style="font-size:12px;color:#3fb950;font-weight:700;margin-bottom:10px;">Rarity: ${passObj.rarity} • Set Progress: ${collectedList.length}/6</div>
      <p style="font-size:13px;color:#c9d1d9;line-height:1.45;margin:0 0 14px;">
        Your $2 $LiuSal burn permanently reduced supply and delivered this Alpha Holder Pass to your wallet!
      </p>
      <a href="${solscanTxUrl}" target="_blank" rel="noopener" style="display:block;color:#58a6ff;font-size:12px;text-decoration:none;margin-bottom:12px;pointer-events:auto;">
        View Burn Proof on Solscan (${txSig.slice(0, 8)}...)
      </a>
      <button id="burn-again-btn" style="width:100%;background:#da3633;border:none;color:#fff;font-weight:800;padding:12px;border-radius:10px;cursor:pointer;font-size:14px;margin-bottom:8px;pointer-events:auto;">
        🔥 Burn Another $2 to Collect All 6 (${collectedList.length}/6)
      </button>
      <button id="close-burn-win-btn" style="background:#21262d;border:1px solid #30363d;color:#c9d1d9;padding:8px 16px;border-radius:8px;cursor:pointer;pointer-events:auto;">
        Done
      </button>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById("burn-again-btn").onclick = () => {
    modal.remove();
    openBurnCollectorModal();
  };
  document.getElementById("close-burn-win-btn").onclick = () => modal.remove();
}

async function sendSignedTx(tx, conn, ownerPk) {
  const { blockhash } = await fetchFastBlockhash(conn);
  tx.recentBlockhash = blockhash;
  tx.feePayer = ownerPk;

  let signature = null;
  if (connectedProviderType === "injected") {
    const injected = window.phantom?.solana || window.solana;
    const sent = await injected.signAndSendTransaction(tx);
    signature = sent.signature || sent;
  } else {
    const mwaUrl = "https://" + "esm.sh/@solana-mobile/mobile-wallet-adapter-protocol-web3js@2.1.3";
    const mwa = await import(mwaUrl);
    await mwa.transact(async (wallet) => {
      await wallet.reauthorize({
        auth_token: mwaAuthToken,
        identity: { name: "$LiuSal World", uri: window.location.origin, icon: "/favicon.ico" }
      });
      const signedTxs = await wallet.signTransactions({ transactions: [tx] });
      const rawTx = signedTxs[0].serialize();
      signature = await conn.sendRawTransaction(rawTx, { skipPreflight: false });
    });
  }

  await waitForSignatureHttp(signature, conn);
  return signature;
}

async function payUsdInLiusal(usdAmount, itemLabel, onSuccessCallback) {
  if (isTxBusy) return;
  try {
    isTxBusy = true;
    const ownerStr = connectedWalletPubkey || (await connectLiusalWallet());
    if (!ownerStr) {
      isTxBusy = false;
      return;
    }

    const web3 = await ensureWeb3Loaded();
    const conn = await getWorkingConnection();
    const ownerPk = new web3.PublicKey(ownerStr);

    const solBal = await checkSolGasBalance(conn, ownerPk);
    if (solBal < 0.0005) {
      isTxBusy = false;
      alert("You need at least 0.0005 SOL (~$0.08) in your wallet for Solana network gas before confirming.");
      return;
    }

    const usdPrice = await getLiusalUsdPrice();
    const requiredTokens = usdAmount / usdPrice;
    const balInfo = await getUserLiusalBalance(conn, ownerStr);

    if (balInfo.totalUiAmount > 0 && balInfo.totalUiAmount < requiredTokens) {
      isTxBusy = false;
      showSwapTopUpModal(requiredTokens, balInfo.totalUiAmount, itemLabel, () =>
        payUsdInLiusal(usdAmount, itemLabel, onSuccessCallback)
      );
      return;
    }

    const treasuryPk = new web3.PublicKey(ALPHA_TREASURY);
    const mintPk = new web3.PublicKey(LIUSAL_MINT);
    const tokenProgPk = new web3.PublicKey(balInfo.programIdStr);
    const ataProgPk = new web3.PublicKey(ASSOCIATED_TOKEN_PROGRAM_ID);

    const [destAta] = web3.PublicKey.findProgramAddressSync(
      [treasuryPk.toBuffer(), tokenProgPk.toBuffer(), mintPk.toBuffer()],
      ataProgPk
    );

    const tx = new web3.Transaction();
    const destInfo = await conn.getAccountInfo(destAta);
    if (!destInfo) {
      tx.add(
        new web3.TransactionInstruction({
          programId: ataProgPk,
          keys: [
            { pubkey: ownerPk, isSigner: true, isWritable: true },
            { pubkey: destAta, isSigner: false, isWritable: true },
            { pubkey: treasuryPk, isSigner: false, isWritable: false },
            { pubkey: mintPk, isSigner: false, isWritable: false },
            { pubkey: web3.SystemProgram.programId, isSigner: false, isWritable: false },
            { pubkey: tokenProgPk, isSigner: false, isWritable: false }
          ],
          data: new Uint8Array([1])
        })
      );
    }

    const rawAmount = BigInt(Math.ceil(requiredTokens * Math.pow(10, balInfo.decimals)));
    const transferData = new Uint8Array(10);
    transferData[0] = 12;
    let temp = rawAmount;
    for (let i = 0; i < 8; i++) {
      transferData[1 + i] = Number(temp & 0xffn);
      temp >>= 8n;
    }
    transferData[9] = balInfo.decimals;

    tx.add(
      new web3.TransactionInstruction({
        programId: tokenProgPk,
        keys: [
          { pubkey: balInfo.sourceTokenAccount, isSigner: false, isWritable: true },
          { pubkey: mintPk, isSigner: false, isWritable: false },
          { pubkey: destAta, isSigner: false, isWritable: true },
          { pubkey: ownerPk, isSigner: true, isWritable: false }
        ],
        data: transferData
      })
    );

    const signature = await sendSignedTx(tx, conn, ownerPk);
    updateWalletHudButton(ownerStr);

    const rewardResult = await triggerBackendReward({
      mode: "alpha",
      wallet: ownerStr,
      signature,
      usdAmount,
      tokensAmount: Math.ceil(requiredTokens)
    });

    isTxBusy = false;
    if (typeof onSuccessCallback === "function") onSuccessCallback(signature, rewardResult);
  } catch (err) {
    isTxBusy = false;
    alert(`${itemLabel} notice: ` + (err?.message || err));
  }
}

async function burnTwoDollarsLiusal() {
  if (isTxBusy) return;
  const actionBtn = document.getElementById("execute-burn-btn");
  const origText = actionBtn ? actionBtn.textContent : "🔥 Burn $2 in $LiuSal Now";

  try {
    isTxBusy = true;
    if (actionBtn) {
      actionBtn.disabled = true;
      actionBtn.textContent = "⏳ Confirming $2 Burn...";
    }

    const ownerStr = connectedWalletPubkey || (await connectLiusalWallet());
    if (!ownerStr) {
      isTxBusy = false;
      if (actionBtn) {
        actionBtn.disabled = false;
        actionBtn.textContent = origText;
      }
      return;
    }

    const web3 = await ensureWeb3Loaded();
    const conn = await getWorkingConnection();
    const ownerPk = new web3.PublicKey(ownerStr);

    const solBal = await checkSolGasBalance(conn, ownerPk);
    if (solBal < 0.0005) {
      isTxBusy = false;
      if (actionBtn) {
        actionBtn.disabled = false;
        actionBtn.textContent = origText;
      }
      alert("You need at least 0.0005 SOL (~$0.08) in your wallet for Solana network gas.");
      return;
    }

    const usdPrice = await getLiusalUsdPrice();
    const burnTokens = 2 / usdPrice;
    const balInfo = await getUserLiusalBalance(conn, ownerStr);

    if (balInfo.totalUiAmount > 0 && balInfo.totalUiAmount < burnTokens) {
      isTxBusy = false;
      if (actionBtn) {
        actionBtn.disabled = false;
        actionBtn.textContent = origText;
      }
      showSwapTopUpModal(burnTokens, balInfo.totalUiAmount, "$2 Burn", () => burnTwoDollarsLiusal());
      return;
    }

    const mintPk = new web3.PublicKey(LIUSAL_MINT);
    const tokenProgPk = new web3.PublicKey(balInfo.programIdStr);

    const rawBurnAmount = BigInt(Math.ceil(burnTokens * Math.pow(10, balInfo.decimals)));
    const burnData = new Uint8Array(10);
    burnData[0] = 15;
    let temp = rawBurnAmount;
    for (let i = 0; i < 8; i++) {
      burnData[1 + i] = Number(temp & 0xffn);
      temp >>= 8n;
    }
    burnData[9] = balInfo.decimals;

    const tx = new web3.Transaction();
    tx.add(
      new web3.TransactionInstruction({
        programId: tokenProgPk,
        keys: [
          { pubkey: balInfo.sourceTokenAccount, isSigner: false, isWritable: true },
          { pubkey: mintPk, isSigner: false, isWritable: true },
          { pubkey: ownerPk, isSigner: true, isWritable: false }
        ],
        data: burnData
      })
    );

    const signature = await sendSignedTx(tx, conn, ownerPk);
    updateWalletHudButton(ownerStr);

    const rewardResult = await triggerBackendReward({
      mode: "burn",
      wallet: ownerStr,
      signature,
      usdAmount: 2,
      tokensAmount: Math.ceil(burnTokens)
    });

    const wonId = Number(rewardResult?.passId || (Math.floor(Math.random() * 6) + 1));
    const passObj = ALPHA_PASS_ASSETS.find((p) => p.id === wonId) || ALPHA_PASS_ASSETS[0];
    const collected = saveCollectedPass(passObj.id);

    const collectorModal = document.getElementById("liusal-burn-collector-modal");
    if (collectorModal) collectorModal.remove();

    isTxBusy = false;
    showBurnWinModal(signature, passObj, collected);
  } catch (err) {
    isTxBusy = false;
    if (actionBtn) {
      actionBtn.disabled = false;
      actionBtn.textContent = origText;
    }
    alert("$2 Burn notice: " + (err?.message || err));
  }
}

function openBurnCollectorModal() {
  const existing = document.getElementById("liusal-burn-collector-modal");
  if (existing) existing.remove();

  const collected = getCollectedPasses();
  const cardsHtml = ALPHA_PASS_ASSETS.map((p) => {
    const owned = collected.includes(p.id);
    return `
      <div style="background:#161b22;border:1px solid ${owned ? "#3fb950" : "#30363d"};border-radius:10px;padding:6px;text-align:center;opacity:${owned ? "1" : "0.68"};">
        <img src="${p.file}" alt="${p.name}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:8px;margin-bottom:4px;" />
        <div style="font-size:10px;font-weight:700;color:${owned ? "#3fb950" : "#c9d1d9"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${p.id} ${owned ? "✓" : p.rarity}</div>
      </div>
    `;
  }).join("");

  const modal = document.createElement("div");
  modal.id = "liusal-burn-collector-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;pointer-events:auto;";
  modal.innerHTML = `
    <div style="background:#0d1117;border:1px solid #f78166;border-radius:16px;max-width:420px;width:100%;padding:18px;color:#e6edf3;pointer-events:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#f78166;font-size:15px;">🔥 $2 $LiuSal Burn — Collect All 6 Passes</strong>
        <button id="close-burn-collector-btn" style="background:none;border:none;color:#8b949e;font-size:22px;cursor:pointer;pointer-events:auto;">&times;</button>
      </div>
      <p style="font-size:12px;color:#c9d1d9;line-height:1.45;margin:0 0 12px;">
        Burn <b>$2 worth of $LiuSal</b> permanently on-chain to roll 1 of <b>6 Alpha Holder Passes</b> (${collected.length}/6 Collected). Passes #5 &amp; #6 are ultra rare!
      </p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;">
        ${cardsHtml}
      </div>
      <button id="execute-burn-btn" style="width:100%;background:linear-gradient(90deg,#da3633,#f78166);border:none;color:#fff;font-weight:800;padding:13px;border-radius:10px;cursor:pointer;font-size:14px;pointer-events:auto;">
        🔥 Burn $2 in $LiuSal Now
      </button>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById("close-burn-collector-btn").onclick = () => modal.remove();
  const execBtn = document.getElementById("execute-burn-btn");
  if (execBtn) {
    execBtn.onclick = () => burnTwoDollarsLiusal();
  }
}

function payAlphaChatMembership() {
  payUsdInLiusal(25, "Alpha Chat ($25)", (sig, rewardResult) => {
    localStorage.setItem("liusal_alpha_member", "true");
    showAlphaUnlockModal(sig, rewardResult);
  });
}

function openFitCheck() {
  window.location.href = FITCHECK_PATH;
}

function openLiusalChartModal() {
  window.open(PUMPFUN_COIN_URL, "_blank", "noopener");
}

function ensureBurnHudButton() {
  if (document.getElementById("hud-burn-btn")) return;

  const btn = document.createElement("button");
  btn.id = "hud-burn-btn";
  btn.type = "button";
  btn.textContent = "🔥 Burn $2 (6 Passes)";
  btn.style.cssText = "background:linear-gradient(90deg,#da3633,#f78166);color:#fff;border:none;border-radius:8px;padding:7px 11px;font-weight:800;font-size:12px;cursor:pointer;pointer-events:auto !important;touch-action:manipulation;position:relative;z-index:999999;box-shadow:0 2px 8px rgba(218,54,51,0.45);";

  const triggerOpen = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    openBurnCollectorModal();
  };

  btn.addEventListener("touchstart", triggerOpen, { passive: false });
  btn.addEventListener("click", triggerOpen);

  const hud = document.getElementById("web3-hud");
  if (hud) {
    hud.appendChild(btn);
    return;
  }

  const anchorBtn =
    document.getElementById("hud-chart-btn") ||
    document.getElementById("hud-alpha-btn") ||
    document.getElementById("hud-wallet-btn");

  if (anchorBtn && anchorBtn.parentElement) {
    anchorBtn.parentElement.style.pointerEvents = "auto";
    anchorBtn.parentElement.appendChild(btn);
    return;
  }

  btn.style.position = "fixed";
  btn.style.top = "56px";
  btn.style.left = "50%";
  btn.style.transform = "translateX(-50%)";
  document.body.appendChild(btn);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", ensureBurnHudButton);
} else {
  ensureBurnHudButton();
}
setTimeout(ensureBurnHudButton, 800);
setTimeout(ensureBurnHudButton, 2200);

window.connectLiusalWallet = connectLiusalWallet;
window.payUsdInLiusal = payUsdInLiusal;
window.payAlphaChatMembership = payAlphaChatMembership;
window.burnTwoDollarsLiusal = burnTwoDollarsLiusal;
window.openBurnCollectorModal = openBurnCollectorModal;
window.openFitCheck = openFitCheck;
window.openLiusalChartModal = openLiusalChartModal;
