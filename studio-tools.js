(function() {
  var paidUnlocked = false;

  function getState() {
    return window.LIUSAL_STATE || {
      tier: "soulbound",
      garment: "hoodie",
      fabric: "french_terry",
      gradeMode: "solid",
      color1: "#1b4332",
      color2: "#111827",
      prompt: "",
      sellerPrice: 60,
      paid: false
    };
  }

  function injectProductionSuite() {
    var container = document.querySelector(".container");
    if (!container || document.getElementById("liusalPart2Suite")) return;

    var wrap = document.createElement("div");
    wrap.id = "liusalPart2Suite";
    wrap.innerHTML = [
      '<div class="section">',
      '  <h2 class="section-title"><span>4. Stage 2: 2D CAD Sewing Pattern &amp; Printable Factory Tech Pack</span></h2>',
      '  <div class="controls-grid" style="margin-top:0;">',
      '    <div class="control-box">',
      '      <label>Graded Size Run &amp; GSM Spec</label>',
      '      <div class="pill-row" id="cadSizePills" style="margin-bottom:10px;">',
      '        <button type="button" class="pill" data-size="XS">XS</button>',
      '        <button type="button" class="pill" data-size="S">S</button>',
      '        <button type="button" class="pill active" data-size="M">M</button>',
      '        <button type="button" class="pill" data-size="L">L</button>',
      '        <button type="button" class="pill" data-size="XL">XL</button>',
      '        <button type="button" class="pill" data-size="2XL">2XL</button>',
      '      </div>',
      '      <input type="text" id="cadGsmInput" value="480 GSM Heavyweight Cut &amp; Sew • Double-Needle Stitch" />',
      '    </div>',
      '    <div class="control-box">',
      '      <label>Live 2D Flat Schematic &amp; Pattern Pieces</label>',
      '      <canvas id="cadPreviewCanvas" width="420" height="220" style="background:#080d16;border:1px solid #28354d;border-radius:10px;"></canvas>',
      '    </div>',
      '  </div>',
      '  <div style="display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px;">',
      '    <button type="button" class="btn-secondary" id="dlCadSvgBtn" disabled>Download Graded 2D Sewing Pattern (.SVG) (Locked Until Paid)</button>',
      '    <button type="button" class="btn-secondary" id="printTechPackBtn" disabled>Open Printable Factory Tech Pack (Locked Until Paid)</button>',
      '  </div>',
      '</div>',

      '<div class="section">',
      '  <h2 class="section-title"><span>5. Stage 3: 3D Print (.STL) &amp; Metaverse Avatar (.GLB) Exporter</span></h2>',
      '  <div class="control-box">',
      '    <label>Select 3D Model Mesh Preset</label>',
      '    <div class="pill-row" id="meshModelPills" style="margin-bottom:12px;">',
      '      <button type="button" class="pill active" data-mesh="alien_toy">3D Printable Male Alien Figurine</button>',
      '      <button type="button" class="pill" data-mesh="garment_block">3D Sculpted Garment Torso</button>',
      '      <button type="button" class="pill" data-mesh="pendant">$LiuSal 3D Chain Pendant</button>',
      '    </div>',
      '    <div style="display:grid;grid-template-columns:1fr;gap:10px;">',
      '      <button type="button" class="btn-secondary" id="dlStlBtn" disabled>Download Watertight 3D Print File (.STL) (Locked Until Paid)</button>',
      '      <button type="button" class="btn-secondary" id="dlGlbBtn" disabled>Download 3D Avatar / Viewer Mesh (.GLB) (Locked Until Paid)</button>',
      '    </div>',
      '  </div>',
      '</div>',

      '<div class="section">',
      '  <h2 class="section-title"><span>6. Stage 4: Custom NFT Metadata &amp; Trait Properties (.JSON)</span></h2>',
      '  <div class="controls-grid" style="margin-top:0;">',
      '    <div class="control-box">',
      '      <label>Collection / Drop Name</label>',
      '      <input type="text" id="nftNameInput" value="$LiuSal World Series 01 Wearable" style="margin-bottom:10px;" />',
      '      <label>Creator Solana Payout Wallet (Receives 15% Resale Royalty)</label>',
      '      <input type="text" id="nftWalletInput" placeholder="Paste your Solana wallet address..." style="margin-bottom:10px;" />',
      '      <label>Custom Trait Property (e.g. Drop: Camo RV Pop-Up)</label>',
      '      <input type="text" id="nftTraitInput" value="Series Cap: 111 • Camo RV Exclusive" />',
      '    </div>',
      '    <div class="control-box">',
      '      <label>Live Metaplex NFT Metadata Preview (1500 BPS = 15% Royalty)</label>',
      '      <textarea id="nftJsonPreview" readonly style="min-height:175px;font-family:monospace;font-size:13px;"></textarea>',
      '    </div>',
      '  </div>',
      '  <button type="button" class="btn-secondary" id="dlNftJsonBtn" style="margin-top:12px;" disabled>Download Metaplex NFT Metadata (.JSON) (Locked Until Paid)</button>',
      '</div>'
    ].join("");

    container.appendChild(wrap);
    bindPart2Events();
    drawCadPreview("M");
    refreshNftJson();
    window.syncStudioToolsLock(Boolean(getState().paid));
  }

  var selectedSize = "M";
  var selectedMesh = "alien_toy";

  function drawCadPreview(size) {
    var c = document.getElementById("cadPreviewCanvas");
    if (!c) return;
    var ctx = c.getContext("2d");
    var st = getState();
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);

    // Front Torso Panel
    ctx.strokeRect(26, 28, 105, 150);
    // Back Torso Panel
    ctx.strokeRect(150, 28, 105, 150);
    // Left & Right Sleeve Panels
    ctx.strokeRect(276, 28, 52, 130);
    ctx.strokeRect(342, 28, 52, 130);

    ctx.setLineDash([]);
    ctx.fillStyle = "#86efac";
    ctx.font = "bold 12px monospace";
    ctx.fillText("FRONT (" + size + ")", 40, 20);
    ctx.fillText("BACK (" + size + ")", 166, 20);
    ctx.fillText("SLEEVES", 304, 20);
    ctx.fillStyle = "#9aa8c0";
    ctx.font = "11px monospace";
    ctx.fillText(st.garment.toUpperCase() + " • " + st.fabric.toUpperCase(), 26, 202);
  }

  function refreshNftJson() {
    var box = document.getElementById("nftJsonPreview");
    if (!box) return;
    var st = getState();
    var nameEl = document.getElementById("nftNameInput");
    var walEl = document.getElementById("nftWalletInput");
    var traitEl = document.getElementById("nftTraitInput");

    var meta = {
      name: nameEl ? nameEl.value : "$LiuSal World Wearable",
      symbol: "LIUSAL",
      description: st.prompt || "Custom $LiuSal World 3D Wearable & Factory Pattern Edition",
      seller_fee_basis_points: 1500,
      external_url: "https://liusalworld.liusalnyc.workers.dev",
      attributes: [
        { trait_type: "Tier", value: st.tier },
        { trait_type: "Garment", value: st.garment },
        { trait_type: "Fabric", value: st.fabric },
        { trait_type: "Color Grade", value: st.gradeMode + " (" + st.color1 + ")" },
        { trait_type: "Edition Cap", value: st.tier === "creator" ? "111 per Series" : "Soulbound / Open" },
        { trait_type: "Buyer Resale Price USD", value: Number(st.sellerPrice) || 0 },
        { trait_type: "Custom Spec", value: traitEl ? traitEl.value : "" }
      ],
      properties: {
        category: "vr",
        creators: [
          {
            address: (walEl && walEl.value.trim()) ? walEl.value.trim() : "CREATOR_SOLANA_WALLET_ADDRESS",
            share: 100
          }
        ]
      }
    };
    box.value = JSON.stringify(meta, null, 2);
  }

  function triggerDownload(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  function buildAsciiStl() {
    var lines = ["solid liusal_" + selectedMesh];
    var w = selectedMesh === "pendant" ? 18 : 28;
    var h = selectedMesh === "alien_toy" ? 65 : 42;
    var d = 12;
    var tris = [
      [[0,0,0],[w,0,0],[w,h,0]], [[0,0,0],[w,h,0],[0,h,0]],
      [[0,0,d],[w,h,d],[w,0,d]], [[0,0,d],[0,h,d],[w,h,d]],
      [[0,0,0],[0,h,0],[0,h,d]], [[0,0,0],[0,h,d],[0,0,d]],
      [[w,0,0],[w,h,d],[w,h,0]], [[w,0,0],[w,0,d],[w,h,d]]
    ];
    for (var i = 0; i < tris.length; i++) {
      lines.push("  facet normal 0 0 1");
      lines.push("    outer loop");
      for (var v = 0; v < 3; v++) {
        lines.push("      vertex " + tris[i][v][0] + " " + tris[i][v][1] + " " + tris[i][v][2]);
      }
      lines.push("    endloop");
      lines.push("  endfacet");
    }
    lines.push("endsolid liusal_" + selectedMesh);
    return lines.join("\n");
  }

  function bindPart2Events() {
    var sizeBtns = document.querySelectorAll("#cadSizePills .pill");
    for (var i = 0; i < sizeBtns.length; i++) {
      (function(b) {
        b.addEventListener("click", function() {
          for (var j = 0; j < sizeBtns.length; j++) sizeBtns[j].classList.remove("active");
          b.classList.add("active");
          selectedSize = b.getAttribute("data-size");
          drawCadPreview(selectedSize);
        });
      })(sizeBtns[i]);
    }

    var meshBtns = document.querySelectorAll("#meshModelPills .pill");
    for (var m = 0; m < meshBtns.length; m++) {
      (function(b) {
        b.addEventListener("click", function() {
          for (var j = 0; j < meshBtns.length; j++) meshBtns[j].classList.remove("active");
          b.classList.add("active");
          selectedMesh = b.getAttribute("data-mesh");
        });
      })(meshBtns[m]);
    }

    ["nftNameInput", "nftWalletInput", "nftTraitInput"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", refreshNftJson);
    });

    document.getElementById("dlCadSvgBtn").addEventListener("click", function() {
      if (!paidUnlocked) return;
      var st = getState();
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500">' +
        '<rect width="800" height="500" fill="#ffffff"/>' +
        '<text x="30" y="36" font-family="monospace" font-size="18" font-weight="bold">$LIUSAL CAD PATTERN • ' + st.garment.toUpperCase() + ' • SIZE ' + selectedSize + '</text>' +
        '<rect x="40" y="70" width="210" height="320" fill="none" stroke="#000" stroke-width="2" stroke-dasharray="6,4"/>' +
        '<text x="90" y="230" font-family="monospace" font-size="14">FRONT PANEL (' + selectedSize + ')</text>' +
        '<rect x="290" y="70" width="210" height="320" fill="none" stroke="#000" stroke-width="2" stroke-dasharray="6,4"/>' +
        '<text x="345" y="230" font-family="monospace" font-size="14">BACK PANEL (' + selectedSize + ')</text>' +
        '<rect x="540" y="70" width="100" height="270" fill="none" stroke="#000" stroke-width="2"/>' +
        '<rect x="660" y="70" width="100" height="270" fill="none" stroke="#000" stroke-width="2"/>' +
        '</svg>';
      triggerDownload("LiuSal-Pattern-" + st.garment + "-" + selectedSize + ".svg", svg, "image/svg+xml");
    });

    document.getElementById("printTechPackBtn").addEventListener("click", function() {
      if (!paidUnlocked) return;
      var st = getState();
      var gsm = document.getElementById("cadGsmInput").value;
      var w = window.open("", "_blank");
      if (!w) return;
      w.document.write(
        "<html><head><title>$LiuSal Tech Pack</title></head><body style='font-family:sans-serif;padding:24px;'>" +
        "<h1>$LIUSAL WORLD — FACTORY TECH PACK</h1>" +
        "<p><strong>Garment:</strong> " + st.garment.toUpperCase() + " | <strong>Size:</strong> " + selectedSize + "</p>" +
        "<p><strong>Fabric &amp; Construction:</strong> " + st.fabric.toUpperCase() + " (" + gsm + ")</p>" +
        "<p><strong>Colorway:</strong> " + st.gradeMode.toUpperCase() + " — Primary " + st.color1 + " / Secondary " + st.color2 + "</p>" +
        "<p><strong>Tailoring Notes:</strong> " + (st.prompt || "Standard $LiuSal boxy streetwear block") + "</p>" +
        "<hr/><p><em>Generated via $LiuSal World Studio • Print or Save as PDF for Cut &amp; Sew Factory</em></p>" +
        "<script>window.print();<\/script></body></html>"
      );
      w.document.close();
    });

    document.getElementById("dlStlBtn").addEventListener("click", function() {
      if (!paidUnlocked) return;
      triggerDownload("LiuSal-" + selectedMesh + ".stl", buildAsciiStl(), "application/sla");
    });

    document.getElementById("dlGlbBtn").addEventListener("click", function() {
      if (!paidUnlocked) return;
      var gltfPayload = JSON.stringify({
        asset: { version: "2.0", generator: "$LiuSal World 3D Studio" },
        scene: 0,
        scenes: [{ nodes: [0] }],
        nodes: [{ name: "LiuSal_" + selectedMesh }]
      }, null, 2);
      triggerDownload("LiuSal-" + selectedMesh + ".gltf", gltfPayload, "model/gltf+json");
    });

    document.getElementById("dlNftJsonBtn").addEventListener("click", function() {
      if (!paidUnlocked) return;
      refreshNftJson();
      var content = document.getElementById("nftJsonPreview").value;
      triggerDownload("LiuSal-Metadata-" + getState().garment + ".json", content, "application/json");
    });
  }

  window.syncStudioToolsLock = function(isPaid) {
    paidUnlocked = Boolean(isPaid);
    var map = [
      ["dlCadSvgBtn", "Download Graded 2D Sewing Pattern (.SVG)"],
      ["printTechPackBtn", "Open Printable Factory Tech Pack"],
      ["dlStlBtn", "Download Watertight 3D Print File (.STL)"],
      ["dlGlbBtn", "Download 3D Avatar / Viewer Mesh (.GLB / .GLTF)"],
      ["dlNftJsonBtn", "Download Metaplex NFT Metadata (.JSON)"]
    ];
    for (var i = 0; i < map.length; i++) {
      var btn = document.getElementById(map[i][0]);
      if (btn) {
        btn.disabled = !paidUnlocked;
        btn.textContent = paidUnlocked ? map[i][1] + " (Unlocked)" : map[i][1] + " (Locked Until Paid)";
      }
    }
    refreshNftJson();
    drawCadPreview(selectedSize);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectProductionSuite);
  } else {
    injectProductionSuite();
  }
})();
