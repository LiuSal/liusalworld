const LIUSAL_MINT = "E3CTdzMGCAtR2MnL6NzQxR96gmGZiakqVz83QJZepump";
const ALPHA_TREASURY = "9r58DckD4BEJYumdhyhGdSyyFeoYqUa3do5qQwz8c6jM";
const LP_VAULT = "Gef1Ksf9TeBENeFKEYLioBGof27PdFEN4dNz56q8Pr8B";
const ALPHA_INVITE_URL = "https://t.me/+DdudZf4w4vFkMzgx";
const PUMPFUN_COIN_URL = "https://pump.fun/coin/" + LIUSAL_MINT;
const SITE_ORIGIN = "https://liusalworld.liusalnyc.workers.dev";
const FITCHECK_PATH = "/fitcheck.html";
const REWARDS_ENDPOINT = "/mint-rewards";
const BALANCE_ENDPOINT = "/check-balance";

const TOKEN_PROGRAM_ID = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const TOKEN_2022_PROGRAM_ID = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
const ASSOCIATED_TOKEN_PROGRAM_ID = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";

const RPC_ENDPOINTS = [
  "https://solana-rpc.publicnode.com",
  "https://api.mainnet-beta.solana.com",
  "https://rpc.ankr.com/solana"
];

const ALPHA_PASS_ASSETS = [
  { id: 1, name: "Alpha Holder Pass #1 — Emerald Camo", symbol: "LIUSAL", file: "/assets/alpha-holder-pass-1.png", rarity: "Common" },
  { id: 2, name: "Alpha Holder Pass #2 — Crimson Puffer", symbol: "LIUSAL", file: "/assets/alpha-holder-pass-2.png", rarity: "Common" },
  { id: 3, name: "Alpha Holder Pass #3 — Arctic Chrome", symbol: "LIUSAL", file: "/assets/alpha-holder-pass-3.png", rarity: "Uncommon" },
  { id: 4, name: "Alpha Holder Pass #4 — Solar Flame", symbol: "LIUSAL", file: "/assets/alpha-holder-pass-4.png", rarity: "Uncommon" },
  { id: 5, name: "Alpha Holder Pass #5 — Cyber Violet", symbol: "LIUSAL", file: "/assets/alpha-holder-pass-5.png", rarity: "Rare" },
  { id: 6, name: "Alpha Holder Pass #6 — Cosmic Obsidian", symbol: "LIUSAL", file: "/assets/alpha-holder-pass-6.png", rarity: "Ultra Rare" }
];

let connectedWalletPubkey = null;
let connectedProviderType = null;
let mwaAuthToken = null;
let isTxBusy = false;

function ensureWeb3Loaded() {
  return new Promise((resolve, reject) => {
    if (window.solanaWeb3) return resolve(window.solanaWeb3);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/@solana/web3.js@1.95.3/lib/index.iife.min.js";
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

function writeU32LE(arr, offset, val) {
  arr[offset] = val & 0xff;
  arr[offset + 1] = (val >> 8) & 0xff;
  arr[offset + 2] = (val >> 16) & 0xff;
  arr[offset + 3] = (val >> 24) & 0xff;
}

function writeU64LE(arr, offset, bigVal) {
  let temp = BigInt(bigVal);
  for (let i = 0; i < 8; i++) {
    arr[offset + i] = Number(temp & 0xffn);
    temp >>= 8n;
  }
}

function encodeBorshString(str) {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(str);
  const out = new Uint8Array(4 + bytes.length);
  writeU32LE(out, 0, bytes.length);
  out.set(bytes, 4);
  return out;
}

function concatUint8Arrays(arrays) {
  let total = 0;
  for (let i = 0; i < arrays.length; i++) total += arrays[i].length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < arrays.length; i++) {
    out.set(arrays[i], offset);
    offset += arrays[i].length;
  }
  return out;
}

function buildToken2022NftInstructions(web3, ownerPk, mintKeypair, passObj) {
  const token2022Pk = new web3.PublicKey(TOKEN_2022_PROGRAM_ID);
  const ataProgPk = new web3.PublicKey(ASSOCIATED_TOKEN_PROGRAM_ID);
  const mintPk = mintKeypair.publicKey;

  const metaUri = `${SITE_ORIGIN}/mint-rewards?meta=${passObj.id}`;
  const nameBytes = new TextEncoder().encode(passObj.name);
  const symBytes = new TextEncoder().encode(passObj.symbol);
  const uriBytes = new TextEncoder().encode(metaUri);

  // Token-2022 Mint account with MetadataPointer extension:
  // Base Mint (82) + Padding to 165 (83) + AccountType (1) + MetadataPointer TLV header (4) + authority (32) + metadata_address (32) = 234 bytes
  const mintSpace = 234;
  // Extra space for embedded TokenMetadata TLV so single-tx realloc succeeds cleanly (~480 bytes total)
  const totalRentSpace = 520;
  const rentLamports = 4600000; // ~0.0046 SOL covers full rent-exempt balance for Mint + Metadata

  const createMintAcctIx = web3.SystemProgram.createAccount({
    fromPubkey: ownerPk,
    newAccountPubkey: mintPk,
    space: mintSpace,
    lamports: rentLamports,
    programId: token2022Pk
  });

  // InitializeMetadataPointer (Instruction 39, Sub-instruction 0): authority = ownerPk, metadataAddress = mintPk
  const metaPtrData = new Uint8Array(66);
  metaPtrData[0] = 39;
  metaPtrData[1] = 0;
  metaPtrData.set(ownerPk.toBytes(), 2);
  metaPtrData.set(mintPk.toBytes(), 34);

  const initMetaPtrIx = new web3.TransactionInstruction({
    programId: token2022Pk,
    keys: [{ pubkey: mintPk, isSigner: false, isWritable: true }],
    data: metaPtrData
  });

  // InitializeMint2 (Instruction 20): decimals = 0, mintAuthority = ownerPk, hasFreezeAuth = 0
  const initMintData = new Uint8Array(35);
  initMintData[0] = 20;
  initMintData[1] = 0;
  initMintData.set(ownerPk.toBytes(), 2);
  initMintData[34] = 0;

  const initMintIx = new web3.TransactionInstruction({
    programId: token2022Pk,
    keys: [{ pubkey: mintPk, isSigner: false, isWritable: true }],
    data: initMintData
  });

  // TokenMetadata Initialize discriminator (sha256("spl_token_metadata_interface:initialize_account")[0..8])
  const initTokenMetaDisc = new Uint8Array([210, 225, 30, 162, 88, 184, 77, 141]);
  const initTokenMetaData = concatUint8Arrays([
    initTokenMetaDisc,
    encodeBorshString(passObj.name),
    encodeBorshString(passObj.symbol),
    encodeBorshString(metaUri)
  ]);

  const initTokenMetaIx = new web3.TransactionInstruction({
    programId: token2022Pk,
    keys: [
      { pubkey: mintPk, isSigner: false, isWritable: true },
      { pubkey: ownerPk, isSigner: false, isWritable: false },
      { pubkey: mintPk, isSigner: false, isWritable: false },
      { pubkey: ownerPk, isSigner: true, isWritable: false }
    ],
    data: initTokenMetaData
  });

  // Create Associated Token Account (Idempotent = instruction 1) for ownerPk
  const [ownerAta] = web3.PublicKey.findProgramAddressSync(
    [ownerPk.toBuffer(), token2022Pk.toBuffer(), mintPk.toBuffer()],
    ataProgPk
  );

  const createAtaIx = new web3.TransactionInstruction({
    programId: ataProgPk,
    keys: [
      { pubkey: ownerPk, isSigner: true, isWritable: true },
      { pubkey: ownerAta, isSigner: false, isWritable: true },
      { pubkey: ownerPk, isSigner: false, isWritable: false },
      { pubkey: mintPk, isSigner: false, isWritable: false },
      { pubkey: web3.SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: token2022Pk, isSigner: false, isWritable: false }
    ],
    data: new Uint8Array([1])
  });

  // MintToChecked (Instruction 14): amount = 1, decimals = 0
  const mintToData = new Uint8Array(10);
  mintToData[0] = 14;
  writeU64LE(mintToData, 1, 1n);
  mintToData[9] = 0;

  const mintToIx = new web3.TransactionInstruction({
    programId: token2022Pk,
    keys: [
      { pubkey: mintPk, isSigner: false, isWritable: true },
      { pubkey: ownerAta, isSigner: false, isWritable: true },
      { pubkey: ownerPk, isSigner: true, isWritable: false }
    ],
    data: mintToData
  });

  // SetAuthority (Instruction 6): revoke MintTokens authority (type 0) so supply is permanently capped at 1/1 NFT
  const revokeAuthData = new Uint8Array([6, 0, 0]);
  const revokeAuthIx = new web3.TransactionInstruction({
    programId: token2022Pk,
    keys: [
      { pubkey: mintPk, isSigner: false, isWritable: true },
      { pubkey: ownerPk, isSigner: true, isWritable: false }
    ],
    data: revokeAuthData
  });

  return {
    instructions: [
      createMintAcctIx,
      initMetaPtrIx,
      initMintIx,
      initTokenMetaIx,
      createAtaIx,
      mintToIx,
      revokeAuthIx
    ],
    nftMintAddress: mintPk.toBase58(),
    rentSpace: totalRentSpace
  };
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
        window.location.href = "https://phantom.app/ul/browse/" + targetUrl + "?ref=" + encodeURIComponent(window.location.origin);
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

    const mwa = await import("https://esm.sh/@solana-mobile/mobile-wallet-adapter-protocol-web3js@2.1.3");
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
    const pRes = await fetch("https://frontend-api-v3.pump.fun/coins/" + LIUSAL_MINT);
    if (pRes.ok) {
      const coin = await pRes.json();
      const vSol = Number(coin?.virtual_sol_reserves || 0);
      const vTok = Number(coin?.virtual_token_reserves || 0);
      if (vSol > 0 && vTok > 0) {
        const solPriceRes = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd");
        const solJson = await solPriceRes.json();
        const solUsd = Number(solJson?.solana?.usd || 145);
        const priceInSol = (vSol / 1e9) / (vTok / 1e6);
        const usdPrice = priceInSol * solUsd;
        if (usdPrice >= 0.000001) return usdPrice;
      }
    }
  } catch (_) {}

  try {
    const res = await fetch("https://api.dexscreener.com/latest/dex/tokens/" + LIUSAL_MINT);
    const data = await res.json();
    const pairs = Array.isArray(data.pairs) ? data.pairs.filter((p) => p.chainId === "solana") : [];
    if (pairs.length > 0) {
      pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
      const price = parseFloat(pairs[0].priceUsd || "0");
      if (price >= 0.000001) return price;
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

  const solscanTxUrl = "https://solscan.io/tx/" + txSig;
  const cnftName = rewardResult?.passName || "$LiuSal Alpha VIP NFT Pass";
  const cnftImg = rewardResult?.imageUrl || "/assets/alpha-holder-pass-6.png";

  const modal = document.createElement("div");
  modal.id = "liusal-unlock-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;pointer-events:auto;";
  modal.innerHTML = `
    <div style="background:#0d1117;border:2px solid #3fb950;border-radius:16px;max-width:420px;width:100%;padding:22px;color:#e6edf3;text-align:center;pointer-events:auto;">
      <img src="${cnftImg}" alt="${cnftName}" style="width:96px;height:96px;object-fit:cover;border-radius:14px;border:2px solid #3fb950;margin-bottom:10px;" />
      <h3 style="margin:0 0 6px;color:#3fb950;">🔓 Alpha Chat Unlocked!</h3>
      <div style="font-size:12px;color:#8b949e;margin-bottom:10px;">Dropped to Wallet: <b style="color:#e6edf3;">${cnftName}</b></div>
      <p style="font-size:13px;color:#c9d1d9;line-height:1.5;margin:0 0 14px;">
        Your $25 $LiuSal transfer is confirmed on-chain and your VIP NFT pass + Telegram invite link are active.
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

function getOnChainMintedPasses() {
  try {
    return JSON.parse(localStorage.getItem("liusal_onchain_minted") || "[]");
  } catch (_) {
    return [];
  }
}

function saveCollectedPass(passId, mintedOnChain = false) {
  const list = getCollectedPasses();
  if (!list.includes(passId)) {
    list.push(passId);
    localStorage.setItem("liusal_collected_passes", JSON.stringify(list));
  }
  if (mintedOnChain) {
    const onChain = getOnChainMintedPasses();
    if (!onChain.includes(passId)) {
      onChain.push(passId);
      localStorage.setItem("liusal_onchain_minted", JSON.stringify(onChain));
    }
  }
  return list;
}

function showBurnWinModal(txSig, passObj, collectedList, nftMintAddress) {
  const existing = document.getElementById("liusal-burn-win-modal");
  if (existing) existing.remove();

  const solscanTxUrl = "https://solscan.io/tx/" + txSig;
  const solscanNftUrl = nftMintAddress ? "https://solscan.io/token/" + nftMintAddress : solscanTxUrl;
  const modal = document.createElement("div");
  modal.id = "liusal-burn-win-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.92);display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;pointer-events:auto;";
  modal.innerHTML = `
    <div style="background:#0d1117;border:2px solid #3fb950;border-radius:16px;max-width:420px;width:100%;padding:22px;color:#e6edf3;text-align:center;pointer-events:auto;">
      <div style="font-size:12px;font-weight:800;color:#3fb950;letter-spacing:1px;margin-bottom:8px;">✅ ON-CHAIN NFT MINTED TO WALLET</div>
      <img src="${passObj.file}" alt="${passObj.name}" style="width:128px;height:128px;object-fit:cover;border-radius:16px;border:2px solid #3fb950;margin-bottom:10px;" />
      <h3 style="margin:0 0 4px;color:#ffffff;">${passObj.name}</h3>
      <div style="font-size:12px;color:#3fb950;font-weight:700;margin-bottom:10px;">Rarity: ${passObj.rarity} • Set Progress: ${collectedList.length}/6</div>
      <p style="font-size:13px;color:#c9d1d9;line-height:1.45;margin:0 0 14px;">
        Your Token-2022 NFT is live in your wallet Collectibles tab! Collect all 6 passes to unlock FREE IRL Merch.
      </p>
      <a href="${solscanNftUrl}" target="_blank" rel="noopener" style="display:block;color:#58a6ff;font-size:12px;text-decoration:none;margin-bottom:12px;pointer-events:auto;">
        Inspect Minted NFT on Solscan (${(nftMintAddress || txSig).slice(0, 8)}...)
      </a>
      <button id="burn-again-btn" style="width:100%;background:#da3633;border:none;color:#fff;font-weight:800;padding:12px;border-radius:10px;cursor:pointer;font-size:14px;margin-bottom:8px;pointer-events:auto;">
        🔥 Burn $2 for Next NFT (${collectedList.length}/6)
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

async function sendSignedTx(tx, conn, ownerPk, extraSigners = []) {
  const { blockhash } = await fetchFastBlockhash(conn);
  tx.recentBlockhash = blockhash;
  tx.feePayer = ownerPk;

  if (extraSigners.length > 0) {
    tx.partialSign(...extraSigners);
  }

  let signature = null;
  if (connectedProviderType === "injected") {
    const injected = window.phantom?.solana || window.solana;
    if (typeof injected.signTransaction === "function") {
      const signed = await injected.signTransaction(tx);
      signature = await conn.sendRawTransaction(signed.serialize(), { skipPreflight: true });
    } else {
      const sent = await injected.signAndSendTransaction(tx);
      signature = sent.signature || sent;
    }
  } else {
    const mwa = await import("https://esm.sh/@solana-mobile/mobile-wallet-adapter-protocol-web3js@2.1.3");
    await mwa.transact(async (wallet) => {
      await wallet.reauthorize({
        auth_token: mwaAuthToken,
        identity: { name: "$LiuSal World", uri: window.location.origin, icon: "/favicon.ico" }
      });
      const signedTxs = await wallet.signTransactions({ transactions: [tx] });
      const rawTx = signedTxs[0].serialize();
      signature = await conn.sendRawTransaction(rawTx, { skipPreflight: true });
    });
  }

  await waitForSignatureHttp(signature, conn);
  return signature;
}

async function claimSingleStuckPassOnChain(passId) {
  if (isTxBusy) return;
  const claimBtn = document.getElementById("claim-stuck-passes-btn");
  const origText = claimBtn ? claimBtn.textContent : `⚡ Mint Pass #${passId} to Wallet Now`;

  try {
    isTxBusy = true;
    if (claimBtn) {
      claimBtn.disabled = true;
      claimBtn.textContent = `⏳ Preparing Pass #${passId} Mint...`;
    }

    const ownerStr = connectedWalletPubkey || (await connectLiusalWallet());
    if (!ownerStr) {
      isTxBusy = false;
      if (claimBtn) {
        claimBtn.disabled = false;
        claimBtn.textContent = origText;
      }
      return;
    }

    const web3 = await ensureWeb3Loaded();
    const conn = await getWorkingConnection();
    const ownerPk = new web3.PublicKey(ownerStr);

    const solBal = await checkSolGasBalance(conn, ownerPk);
    if (solBal < 0.0052) {
      isTxBusy = false;
      if (claimBtn) {
        claimBtn.disabled = false;
        claimBtn.textContent = origText;
      }
      alert(`Your wallet holds ${solBal.toFixed(4)} SOL. You need at least 0.0052 SOL (~$0.75) for Solana NFT account rent.`);
      return;
    }

    const passObj = ALPHA_PASS_ASSETS.find((p) => p.id === passId) || ALPHA_PASS_ASSETS[4];
    const mintKeypair = web3.Keypair.generate();
    const built = buildToken2022NftInstructions(web3, ownerPk, mintKeypair, passObj);

    const tx = new web3.Transaction();
    built.instructions.forEach((ix) => tx.add(ix));

    if (claimBtn) claimBtn.textContent = `⏳ Approve Pass #${passId} in Wallet...`;
    const signature = await sendSignedTx(tx, conn, ownerPk, [mintKeypair]);

    const collected = saveCollectedPass(passObj.id, true);

    await triggerBackendReward({
      mode: "burn",
      wallet: ownerStr,
      signature,
      usdAmount: 2,
      tokensAmount: 0,
      forcedPassId: passObj.id,
      nftMintAddress: built.nftMintAddress
    });

    const collectorModal = document.getElementById("liusal-burn-collector-modal");
    if (collectorModal) collectorModal.remove();

    isTxBusy = false;
    showBurnWinModal(signature, passObj, collected, built.nftMintAddress);
  } catch (err) {
    isTxBusy = false;
    if (claimBtn) {
      claimBtn.disabled = false;
      claimBtn.textContent = origText;
    }
    alert("Claim notice: " + (err?.message || err));
  }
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
    if (solBal < 0.0055) {
      isTxBusy = false;
      alert("You need at least 0.0055 SOL (~$0.80) in your wallet for Solana network gas & VIP NFT rent.");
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
    writeU64LE(transferData, 1, rawAmount);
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

    const vipMintKeypair = web3.Keypair.generate();
    const vipPass = ALPHA_PASS_ASSETS[5];
    const nftBuilt = buildToken2022NftInstructions(web3, ownerPk, vipMintKeypair, vipPass);
    nftBuilt.instructions.forEach((ix) => tx.add(ix));

    const signature = await sendSignedTx(tx, conn, ownerPk, [vipMintKeypair]);
    updateWalletHudButton(ownerStr);

    const rewardResult = await triggerBackendReward({
      mode: "alpha",
      wallet: ownerStr,
      signature,
      usdAmount,
      tokensAmount: Math.ceil(requiredTokens),
      nftMintAddress: nftBuilt.nftMintAddress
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
  const origText = actionBtn ? actionBtn.textContent : "🔥 Burn $2 in $LiuSal + Mint NFT Now";

  try {
    isTxBusy = true;
    if (actionBtn) {
      actionBtn.disabled = true;
      actionBtn.textContent = "⏳ Preparing Atomic Burn + NFT Mint...";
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
    if (solBal < 0.0052) {
      isTxBusy = false;
      if (actionBtn) {
        actionBtn.disabled = false;
        actionBtn.textContent = origText;
      }
      alert("You need at least 0.0052 SOL (~$0.75) in your wallet for Solana network gas & NFT mint rent.");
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
      showSwapTopUpModal(burnTokens, balInfo.totalUiAmount, "$2 Burn + NFT", () => burnTwoDollarsLiusal());
      return;
    }

    const collectedBefore = getCollectedPasses();
    const unowned = ALPHA_PASS_ASSETS.filter((p) => !collectedBefore.includes(p.id));
    const pool = unowned.length > 0 ? unowned : ALPHA_PASS_ASSETS;
    const passObj = pool[Math.floor(Math.random() * pool.length)];

    const mintPk = new web3.PublicKey(LIUSAL_MINT);
    const tokenProgPk = new web3.PublicKey(balInfo.programIdStr);

    const rawBurnAmount = BigInt(Math.ceil(burnTokens * Math.pow(10, balInfo.decimals)));
    const burnData = new Uint8Array(10);
    burnData[0] = 15;
    writeU64LE(burnData, 1, rawBurnAmount);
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

    const nftMintKeypair = web3.Keypair.generate();
    const nftBuilt = buildToken2022NftInstructions(web3, ownerPk, nftMintKeypair, passObj);
    nftBuilt.instructions.forEach((ix) => tx.add(ix));

    if (actionBtn) actionBtn.textContent = "⏳ Approve Burn + Mint in Wallet...";
    const signature = await sendSignedTx(tx, conn, ownerPk, [nftMintKeypair]);
    updateWalletHudButton(ownerStr);

    const collected = saveCollectedPass(passObj.id, true);

    const rewardResult = await triggerBackendReward({
      mode: "burn",
      wallet: ownerStr,
      signature,
      usdAmount: 2,
      tokensAmount: Math.ceil(burnTokens),
      forcedPassId: passObj.id,
      nftMintAddress: nftBuilt.nftMintAddress
    });

    const collectorModal = document.getElementById("liusal-burn-collector-modal");
    if (collectorModal) collectorModal.remove();

    isTxBusy = false;
    showBurnWinModal(signature, passObj, collected, nftBuilt.nftMintAddress);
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
  const onChain = getOnChainMintedPasses();
  const needsPass5 = !onChain.includes(5);
  const needsPass1 = !onChain.includes(1);
  const nextClaimId = needsPass5 ? 5 : (needsPass1 ? 1 : null);

  const cardsHtml = ALPHA_PASS_ASSETS.map((p) => {
    const owned = collected.includes(p.id);
    const minted = onChain.includes(p.id);
    return `
      <div style="background:#161b22;border:1px solid ${minted ? "#3fb950" : (owned ? "#d29922" : "#30363d")};border-radius:10px;padding:6px;text-align:center;opacity:${owned ? "1" : "0.72"};">
        <img src="${p.file}" alt="${p.name}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:8px;margin-bottom:4px;" />
        <div style="font-size:10px;font-weight:700;color:${minted ? "#3fb950" : (owned ? "#d29922" : "#c9d1d9")};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${p.id} ${minted ? "✓ Minted" : (owned ? "Ready" : p.rarity)}</div>
      </div>
    `;
  }).join("");

  const recoveryBannerHtml = nextClaimId ? `
    <div style="background:rgba(210,153,34,0.14);border:1px solid #d29922;border-radius:10px;padding:10px;margin-bottom:12px;">
      <div style="font-size:11px;color:#e3b341;font-weight:700;margin-bottom:6px;">⚡ UNMINTED PASSES READY TO DELIVER (${needsPass5 && needsPass1 ? "PASS #5 & PASS #1" : "PASS #" + nextClaimId})</div>
      <button id="claim-stuck-passes-btn" style="width:100%;background:#d29922;border:none;color:#0d1117;font-weight:800;padding:10px;border-radius:8px;cursor:pointer;font-size:13px;pointer-events:auto;">
        ⚡ Mint Pass #${nextClaimId} to Wallet Now
      </button>
    </div>
  ` : "";

  const modal = document.createElement("div");
  modal.id = "liusal-burn-collector-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:999999;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif;pointer-events:auto;";
  modal.innerHTML = `
    <div style="background:#0d1117;border:1px solid #f78166;border-radius:16px;max-width:420px;width:100%;padding:18px;color:#e6edf3;pointer-events:auto;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#f78166;font-size:15px;">🔥 $2 $LiuSal Burn — Collect 6 NFTs = FREE Merch</strong>
        <button id="close-burn-collector-btn" style="background:none;border:none;color:#8b949e;font-size:22px;cursor:pointer;pointer-events:auto;">&times;</button>
      </div>
      ${recoveryBannerHtml}
      <p style="font-size:12px;color:#c9d1d9;line-height:1.45;margin:0 0 12px;">
        Burn <b>$2 worth of $LiuSal</b> permanently on-chain to mint 1 of <b>6 Alpha Holder Passes</b> directly into your wallet (${collected.length}/6 Collected). Collect all 6 for <b>FREE IRL Merch</b>!
      </p>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;">
        ${cardsHtml}
      </div>
      <button id="execute-burn-btn" style="width:100%;background:linear-gradient(90deg,#da3633,#f78166);border:none;color:#fff;font-weight:800;padding:13px;border-radius:10px;cursor:pointer;font-size:14px;pointer-events:auto;">
        🔥 Burn $2 in $LiuSal + Mint NFT Now
      </button>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById("close-burn-collector-btn").onclick = () => modal.remove();
  const claimBtn = document.getElementById("claim-stuck-passes-btn");
  if (claimBtn && nextClaimId) {
    claimBtn.onclick = () => claimSingleStuckPassOnChain(nextClaimId);
  }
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
  btn.textContent = "🔥 Burn $2 (6 NFTs)";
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
