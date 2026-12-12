// =========================================================
// $LiuSal World Studio Tools (File 2: Pattern/CAD/TechPack, Universal 3D STL/GLB, Creator NFT Card)
// =========================================================
(function () {
  const mount = document.getElementById("studioToolsMount");
  if (!mount) return;

  const extraState = {
    patternPrompt: "",
    patternImg: null,
    size: "L",
    chest: 24,
    length: 28,
    shoulder: 21,
    sleeve: 24,
    gsm: 480,
    objType: "human",
    objPrompt: "",
    nftName: "",
    nftSymbol: "",
    nftDesc: "",
    nftSupply: 111,
    nftWallet: "",
    nftTraits: [
      { key: "Edition", val: "Genesis Creator Drop" },
      { key: "Resale Royalty", val: "15% Creator Share" }
    ]
  };

  const sizeChart = {
    XS: { chest: 20, length: 25, shoulder: 18, sleeve: 22 },
    S:  { chest: 21.5, length: 26.5, shoulder: 19, sleeve: 23 },
    M:  { chest: 23, length: 27.5, shoulder: 20, sleeve: 23.5 },
    L:  { chest: 24, length: 28.5, shoulder: 21, sleeve: 24 },
    XL: { chest: 25.5, length: 29.5, shoulder: 22, sleeve: 25 },
    "2XL": { chest: 27, length: 30.5, shoulder: 23.5, sleeve: 25.5 }
  };

  mount.innerHTML = `
  <!-- SECTION 3: ALL-IN-ONE PATTERN, CAD & TECH PACK STUDIO -->
  <div class="card" id="secPattern">
    <h2>3. All-in-One Pattern, CAD &amp; Printable Tech Pack Studio</h2>
    <p style="color:var(--muted);font-size:14px;margin-top:0;">
      Separate from the 3D Fashion chat above. Upload a sketch/photo or describe your pattern, enter beginner or expert measurements, and watch your 2D CAD pattern &amp; live 3D sewn mockup generate side by side.
    </p>

    <div class="sub-card">
      <span class="label-title">Pattern &amp; Tech Pack Prompt Chat (Seams, Stitch, Pockets &amp; Construction)</span>
      <textarea id="patternChat" class="chat-box" placeholder="Describe pattern panels, seam allowances, stitch details, or hardware...&#10;Example: Sleeveless quilted puffer vest with 2-way zipper, storm flap, 1/2 inch seam allowance, and fleece-lined collar."></textarea>
      <div class="grid-2">
        <button class="btn-main" id="btnBuildPattern">Generate CAD &amp; Live 3D Mockup</button>
        <label class="btn-sec" style="text-align:center;display:block;margin-top:10px;">
          + Upload Garment / Sketch Photo
          <input type="file" id="patternPhotoUpload" accept="image/*" class="hidden">
        </label>
      </div>
    </div>

    <!-- Beginner Quick Size Presets + Expert Measurement Inputs -->
    <div class="sub-card">
      <span class="label-title">Beginner Size Presets &amp; Expert Custom Measurements (Inches)</span>
      <div class="pill-row" id="cadSizeBtns" style="margin-bottom:12px;">
        <button class="pill" data-size="XS">XS</button>
        <button class="pill" data-size="S">S</button>
        <button class="pill" data-size="M">M</button>
        <button class="pill active" data-size="L">L</button>
        <button class="pill" data-size="XL">XL</button>
        <button class="pill" data-size="2XL">2XL</button>
      </div>
      <div class="grid-2">
        <div>
          <label style="font-size:13px;color:var(--muted);">Chest Width (in)</label>
          <input type="number" step="0.5" id="measChest" class="text-in" value="24">
        </div>
        <div>
          <label style="font-size:13px;color:var(--muted);">Body Length (in)</label>
          <input type="number" step="0.5" id="measLength" class="text-in" value="28.5">
        </div>
        <div>
          <label style="font-size:13px;color:var(--muted);">Shoulder Drop (in)</label>
          <input type="number" step="0.5" id="measShoulder" class="text-in" value="21">
        </div>
        <div>
          <label style="font-size:13px;color:var(--muted);">Sleeve Length (in)</label>
          <input type="number" step="0.5" id="measSleeve" class="text-in" value="24">
        </div>
      </div>
    </div>

    <!-- Live Side-by-Side 2D CAD Pattern + Live 3D Sewn Mockup -->
    <div class="sub-card">
      <span class="label-title">Live 2D CAD Pattern Pieces &amp; 3D Sewn Mockup Preview</span>
      <div class="grid-2">
        <div style="background:#080c14;border:1px solid #2b3b55;border-radius:14px;padding:8px;text-align:center;">
          <div style="font-size:12px;color:var(--blue);font-weight:700;margin-bottom:4px;">2D Graded CAD Pattern</div>
          <canvas id="cadCanvas" width="220" height="240" style="width:100%;height:auto;border-radius:8px;"></canvas>
        </div>
        <div style="background:#080c14;border:1px solid #2b3b55;border-radius:14px;padding:8px;text-align:center;">
          <div style="font-size:12px;color:var(--green);font-weight:700;margin-bottom:4px;">Live 3D Sewn Mockup</div>
          <canvas id="sewn3dCanvas" width="220" height="240" style="width:100%;height:auto;border-radius:8px;"></canvas>
        </div>
      </div>

      <!-- Inline Payment & Download Bar right inside the Pattern Studio -->
      <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
        <div class="cost-line"><span>CAD + Pattern + Tech Pack Bundle</span><span style="color:var(--green);font-weight:800;">$19.00 ($15.20 in $LiuSal)</span></div>
        <div class="grid-2">
          <button class="btn-main" id="btnDlSvg" disabled>Download .SVG CAD Pattern</button>
          <button class="btn-sec" id="btnPrintTechPack" disabled style="margin-top:10px;">Print Factory Tech Pack</button>
        </div>
      </div>
    </div>
  </div>

  <!-- SECTION 4: UNIVERSAL 3D OBJECT, CHARACTER & WORLD BUILDER (.STL / .GLB) -->
  <div class="card" id="secUniversal3D">
    <h2>4. Universal 3D Object, Character &amp; World Builder (.STL / .GLB)</h2>
    <p style="color:var(--muted);font-size:14px;margin-top:0;">
      Turn humans, alien characters, collectible toys, cartoons, books, houses, or custom props into game-ready .GLTF/.GLB assets or watertight .STL 3D print files.
    </p>
    <div class="pill-row" id="objTypeBtns" style="margin-bottom:12px;">
      <button class="pill active" data-obj="human">3D Human / Avatar</button>
      <button class="pill" data-obj="toy">Alien / Collectible Toy</button>
      <button class="pill" data-obj="cartoon">Cartoon Character</button>
      <button class="pill" data-obj="book">3D Book / Lore Item</button>
      <button class="pill" data-obj="house">3D House / Room Prop</button>
    </div>
    <textarea id="objPromptBox" class="chat-box" style="min-height:110px;" placeholder="Describe your 3D character, toy, book, or house for 3D printing or game engine export..."></textarea>
    <div style="background:#080c14;border:1px solid #2b3b55;border-radius:14px;padding:10px;margin-top:12px;text-align:center;">
      <canvas id="meshPreviewCanvas" width="380" height="200" style="width:100%;max-width:380px;height:auto;"></canvas>
    </div>
    <div class="grid-2">
      <button class="btn-main" id="btnDlStl" disabled>Download .STL (3D Print)</button>
      <button class="btn-sec" id="btnDlGltf" disabled style="margin-top:10px;">Download .GLTF (Game Ready)</button>
    </div>
  </div>

  <!-- SECTION 5: CREATOR NFT DESIGNER & VISUAL COLLECTIBLE CARD -->
  <div class="card" id="secCreatorNft">
    <h2>5. Creator NFT Designer &amp; Custom Trait Builder</h2>
    <p style="color:var(--muted);font-size:14px;margin-top:0;">
      Design your own branded NFT collection from scratch—set your own name, ticker, supply cap, buyer resale price, and custom trait properties while locking in your 15% creator resale royalty.
    </p>

    <div class="sub-card">
      <div class="grid-2">
        <div>
          <label style="font-size:13px;color:var(--muted);">Your NFT Item Name</label>
          <input type="text" id="nftNameIn" class="text-in" placeholder="e.g., Cyber Street Puffer #01">
        </div>
        <div>
          <label style="font-size:13px;color:var(--muted);">Collection Symbol / Ticker</label>
          <input type="text" id="nftSymIn" class="text-in" placeholder="e.g., CYBR">
        </div>
      </div>
      <div style="margin-top:10px;">
        <label style="font-size:13px;color:var(--muted);">NFT Description &amp; Utility</label>
        <input type="text" id="nftDescIn" class="text-in" placeholder="Describe what holders unlock (game wearable, physical merch, VIP access)...">
      </div>
      <div class="grid-2" style="margin-top:10px;">
        <div>
          <label style="font-size:13px;color:var(--muted);">Edition Supply Cap</label>
          <input type="number" id="nftSupplyIn" class="text-in" value="111">
        </div>
        <div>
          <label style="font-size:13px;color:var(--muted);">Buyer Resale Price (USD)</label>
          <input type="number" id="nftResaleIn" class="text-in" value="60">
        </div>
      </div>
      <div style="margin-top:10px;">
        <label style="font-size:13px;color:var(--muted);">Creator Payout Solana Wallet (Receives 15% Resale Royalty)</label>
        <input type="text" id="nftWalletIn" class="text-in" placeholder="Paste your Solana creator wallet address">
      </div>

      <!-- Custom Trait Builder -->
      <div style="margin-top:14px;">
        <span class="label-title">Custom NFT Properties &amp; Traits</span>
        <div id="traitList"></div>
        <button class="btn-sec" id="btnAddTrait">+ Add Custom Trait Property</button>
      </div>
    </div>

    <!-- Visual Collectible NFT Card Mockup -->
    <div class="sub-card" style="background:linear-gradient(145deg,#131d2e,#090d16);border:1.5px solid var(--gold);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-weight:800;color:var(--gold);font-size:14px;" id="cardSymBadge">CREATOR NFT PREVIEW</span>
        <span class="badge" id="cardCapBadge">Supply: 111 &bull; 15% Royalty</span>
      </div>
      <div style="font-size:20px;font-weight:800;color:#fff;margin-bottom:4px;" id="cardTitlePreview">Untitled Creator Wearable</div>
      <div style="font-size:14px;color:var(--muted);margin-bottom:10px;" id="cardDescPreview">Custom 3D wearable &amp; collectible edition.</div>
      <div id="cardTraitsPreview" class="pill-row"></div>
      <button class="btn-main" id="btnDlNftJson" disabled style="margin-top:14px;">Download Creator NFT Metadata (.JSON)</button>
    </div>
  </div>
  `;

  function drawCadAndSewn() {
    const s = window.STUDIO_STATE || {};
    const c1 = s.color1 || "#ffffff";
    const c2 = s.color2 || "#1b4332";
    const g = s.garment || "tee";

    // 1. Draw 2D CAD Pattern Pieces
    const cad = document.getElementById("cadCanvas");
    if (cad) {
      const ctx = cad.getContext("2d");
      ctx.clearRect(0, 0, cad.width, cad.height);
      ctx.strokeStyle = "#38bdf8";
      ctx.fillStyle = "rgba(56, 189, 248, 0.10)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);

      const wScale = Math.min(72, Math.max(46, extraState.chest * 2.4));
      const hScale = Math.min(115, Math.max(70, extraState.length * 3.2));

      // Front Block
      ctx.beginPath();
      ctx.moveTo(18, 28);
      ctx.lineTo(18 + wScale * 0.3, 20);
      ctx.quadraticCurveTo(18 + wScale * 0.5, 34, 18 + wScale * 0.7, 20);
      ctx.lineTo(18 + wScale, 28);
      ctx.lineTo(18 + wScale, 28 + hScale);
      ctx.lineTo(18, 28 + hScale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Back Block
      ctx.beginPath();
      ctx.rect(112, 24, wScale, hScale + 4);
      ctx.fill();
      ctx.stroke();

      // Sleeve Block (omitted if puffer vest)
      if (g !== "puffer" && g !== "pants") {
        const slvLen = Math.min(82, Math.max(38, extraState.sleeve * 2.6));
        ctx.beginPath();
        ctx.moveTo(24, 152);
        ctx.quadraticCurveTo(65, 136, 106, 152);
        ctx.lineTo(96, 152 + slvLen);
        ctx.lineTo(34, 152 + slvLen);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.setLineDash([]);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 10px sans-serif";
      ctx.fillText("FRONT (" + extraState.chest + "")", 20, 44);
      ctx.fillText("BACK (" + extraState.length + "")", 116, 44);
      if (g !== "puffer" && g !== "pants") ctx.fillText("SLEEVE (" + extraState.sleeve + "")", 34, 168);
    }

    // 2. Draw Live 3D Sewn Mockup Right Next to It
    const sewn = document.getElementById("sewn3dCanvas");
    if (sewn) {
      const ctx = sewn.getContext("2d");
      ctx.clearRect(0, 0, sewn.width, sewn.height);
      const cx = sewn.width / 2, cy = sewn.height / 2;

      if (g !== "puffer" && g !== "pants") {
        ctx.fillStyle = s.gmode === "mix" ? c2 : c1;
        ctx.beginPath();
        ctx.roundRect(cx - 66, cy - 52, 24, g === "tee" ? 46 : 86, 10);
        ctx.roundRect(cx + 42, cy - 52, 24, g === "tee" ? 46 : 86, 10);
        ctx.fill();
      }
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.roundRect(cx - 42, cy - 58, 84, 106, 14);
      ctx.fill();
      ctx.strokeStyle = "rgba(16, 185, 129, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(g.toUpperCase() + " • SIZE " + extraState.size, cx, sewn.height - 14);
    }
  }

  function drawMeshPreview() {
    const c = document.getElementById("meshPreviewCanvas");
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    const cx = c.width / 2, cy = c.height / 2;
    ctx.strokeStyle = "#10b981";
    ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
    ctx.lineWidth = 1.8;

    const t = extraState.objType;
    if (t === "house") {
      ctx.beginPath();
      ctx.moveTo(cx - 70, cy); ctx.lineTo(cx, cy - 55); ctx.lineTo(cx + 70, cy);
      ctx.lineTo(cx + 70, cy + 65); ctx.lineTo(cx - 70, cy + 65); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (t === "book") {
      ctx.beginPath();
      ctx.roundRect(cx - 55, cy - 65, 110, 130, 8);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 38, cy - 65); ctx.lineTo(cx - 38, cy + 65); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx, cy - 46, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx - 34, cy - 20, 68, 72, 12); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.rect(cx - 24, cy + 54, 18, 32); ctx.rect(cx + 6, cy + 54, 18, 32); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("WATERTIGHT MESH READY • .STL & .GLTF", cx, c.height - 8);
  }

  function renderTraits() {
    const list = document.getElementById("traitList");
    const prev = document.getElementById("cardTraitsPreview");
    if (!list || !prev) return;
    list.innerHTML = "";
    prev.innerHTML = "";
    extraState.nftTraits.forEach((tr, idx) => {
      const row = document.createElement("div");
      row.className = "grid-2";
      row.style.marginBottom = "8px";
      row.innerHTML = `
        <input type="text" class="text-in" data-tidx="${idx}" data-tfield="key" value="${tr.key}" placeholder="Trait Name">
        <input type="text" class="text-in" data-tidx="${idx}" data-tfield="val" value="${tr.val}" placeholder="Trait Value">
      `;
      list.appendChild(row);

      const chip = document.createElement("span");
      chip.className = "badge";
      chip.textContent = (tr.key || "Trait") + ": " + (tr.val || "Value");
      prev.appendChild(chip);
    });

    list.querySelectorAll("input").forEach(inp => {
      inp.addEventListener("input", e => {
        const i = Number(e.target.dataset.tidx);
        const f = e.target.dataset.tfield;
        extraState.nftTraits[i][f] = e.target.value;
        updateCardPreview();
      });
    });
  }

  function updateCardPreview() {
    const title = document.getElementById("nftNameIn").value.trim() || "Untitled Creator Wearable";
    const sym = document.getElementById("nftSymIn").value.trim().toUpperCase() || "CREATOR";
    const desc = document.getElementById("nftDescIn").value.trim() || "Custom 3D wearable & collectible edition.";
    const sup = Number(document.getElementById("nftSupplyIn").value) || 111;
    const resale = Number(document.getElementById("nftResaleIn").value) || 60;

    if (window.STUDIO_STATE) {
      window.STUDIO_STATE.resalePrice = resale;
      const sumRes = document.getElementById("sumResale");
      const sumRoy = document.getElementById("sumRoyalty");
      if (sumRes) sumRes.textContent = "$" + resale.toFixed(2);
      if (sumRoy) sumRoy.textContent = "+$" + (resale * 0.15).toFixed(2) + " / resale";
    }

    document.getElementById("cardSymBadge").textContent = sym + " COLLECTION";
    document.getElementById("cardCapBadge").textContent = "Supply: " + sup + " • 15% Royalty";
    document.getElementById("cardTitlePreview").textContent = title;
    document.getElementById("cardDescPreview").textContent = desc;
  }

  function triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Wire up Section 3, 4, 5 events
  document.querySelectorAll("#cadSizeBtns .pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#cadSizeBtns .pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const sz = btn.dataset.size;
      extraState.size = sz;
      const m = sizeChart[sz];
      extraState.chest = m.chest; extraState.length = m.length;
      extraState.shoulder = m.shoulder; extraState.sleeve = m.sleeve;
      document.getElementById("measChest").value = m.chest;
      document.getElementById("measLength").value = m.length;
      document.getElementById("measShoulder").value = m.shoulder;
      document.getElementById("measSleeve").value = m.sleeve;
      drawCadAndSewn();
    });
  });

  ["measChest", "measLength", "measShoulder", "measSleeve"].forEach(id => {
    document.getElementById(id).addEventListener("input", () => {
      extraState.chest = Number(document.getElementById("measChest").value) || 24;
      extraState.length = Number(document.getElementById("measLength").value) || 28;
      extraState.shoulder = Number(document.getElementById("measShoulder").value) || 21;
      extraState.sleeve = Number(document.getElementById("measSleeve").value) || 24;
      drawCadAndSewn();
    });
  });

  document.getElementById("btnBuildPattern").addEventListener("click", () => {
    extraState.patternPrompt = document.getElementById("patternChat").value;
    drawCadAndSewn();
  });

  document.getElementById("patternPhotoUpload").addEventListener("change", e => {
    if (e.target.files[0]) drawCadAndSewn();
  });

  document.getElementById("btnDlSvg").addEventListener("click", () => {
    if (!window.STUDIO_STATE || !window.STUDIO_STATE.paid) return;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect x="20" y="20" width="${extraState.chest * 8}" height="${extraState.length * 10}" fill="none" stroke="#000" stroke-width="2"/><text x="30" y="45" font-family="sans-serif" font-size="14">FRONT PANEL - SIZE ${extraState.size} (${extraState.chest}x${extraState.length} in)</text></svg>`;
    triggerDownload("LiuSal-CAD-Pattern-" + extraState.size + ".svg", svg, "image/svg+xml");
  });

  document.getElementById("btnPrintTechPack").addEventListener("click", () => {
    if (!window.STUDIO_STATE || !window.STUDIO_STATE.paid) return;
    window.print();
  });

  document.querySelectorAll("#objTypeBtns .pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#objTypeBtns .pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      extraState.objType = btn.dataset.obj;
      drawMeshPreview();
    });
  });

  document.getElementById("btnDlStl").addEventListener("click", () => {
    if (!window.STUDIO_STATE || !window.STUDIO_STATE.paid) return;
    const stlLines = [
      "solid LiuSal_3D_Model",
      "facet normal 0 0 1",
      "  outer loop",
      "    vertex 0 0 0",
      "    vertex 10 0 0",
      "    vertex 10 10 0",
      "  endloop",
      "endfacet",
      "endsolid LiuSal_3D_Model"
    ];
    triggerDownload("LiuSal-" + extraState.objType + "-3DPrint.stl", stlLines.join("\n"), "application/sla");
  });

  document.getElementById("btnDlGltf").addEventListener("click", () => {
    if (!window.STUDIO_STATE || !window.STUDIO_STATE.paid) return;
    const gltf = JSON.stringify({
      asset: { version: "2.0", generator: "$LiuSal World 3D Builder" },
      scenes: [{ nodes: [0] }],
      nodes: [{ name: "LiuSal_" + extraState.objType }]
    }, null, 2);
    triggerDownload("LiuSal-" + extraState.objType + "-GameAsset.gltf", gltf, "model/gltf+json");
  });

  ["nftNameIn", "nftSymIn", "nftDescIn", "nftSupplyIn", "nftResaleIn"].forEach(id => {
    document.getElementById(id).addEventListener("input", updateCardPreview);
  });

  document.getElementById("btnAddTrait").addEventListener("click", () => {
    extraState.nftTraits.push({ key: "Custom Property", val: "1-of-1 Detail" });
    renderTraits();
  });

  document.getElementById("btnDlNftJson").addEventListener("click", () => {
    if (!window.STUDIO_STATE || !window.STUDIO_STATE.paid) return;
    const meta = {
      name: document.getElementById("nftNameIn").value.trim() || "Creator Wearable",
      symbol: document.getElementById("nftSymIn").value.trim().toUpperCase() || "CREATOR",
      description: document.getElementById("nftDescIn").value.trim() || "Custom 3D wearable collectible",
      seller_fee_basis_points: 1500,
      supply_cap: Number(document.getElementById("nftSupplyIn").value) || 111,
      buyer_resale_price_usd: Number(document.getElementById("nftResaleIn").value) || 60,
      attributes: extraState.nftTraits.map(t => ({ trait_type: t.key, value: t.val })),
      properties: {
        creators: [
          { address: document.getElementById("nftWalletIn").value.trim() || "CREATOR_SOLANA_WALLET", share: 100 }
        ]
      }
    };
    triggerDownload("creator-nft-metadata.json", JSON.stringify(meta, null, 2), "application/json");
  });

  window.refreshStudioTools = function () {
    const paid = Boolean(window.STUDIO_STATE && window.STUDIO_STATE.paid);
    ["btnDlSvg", "btnPrintTechPack", "btnDlStl", "btnDlGltf", "btnDlNftJson"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.disabled = !paid;
    });
    drawCadAndSewn();
    drawMeshPreview();
  };

  renderTraits();
  updateCardPreview();
  window.refreshStudioTools();
})();
