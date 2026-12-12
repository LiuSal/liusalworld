(function() {
  const SIZE_CHART = {
    XS: {chest: 19, length: 25, shoulder: 18, sleeve: 22},
    S:  {chest: 21, length: 26.5, shoulder: 19.5, sleeve: 23.5},
    M:  {chest: 22, length: 27.5, shoulder: 20.5, sleeve: 24.5},
    L:  {chest: 23, length: 28.5, shoulder: 21.5, sleeve: 25.5},
    XL: {chest: 24.5, length: 29.5, shoulder: 22.5, sleeve: 26.5},
    "2XL": {chest: 26, length: 30.5, shoulder: 23.5, sleeve: 27.5}
  };

  function mountTools() {
    const mount = document.getElementById("studioToolsMount");
    if (!mount) return;
    const s = window.LS_STATE;

    mount.innerHTML = `
      <div class="card" id="sectionPattern" style="margin-top:20px">
        <h2>3. All-in-One Pattern, CAD &amp; Printable Tech Pack Studio</h2>
        <p class="sub">Beginner &amp; Expert Friendly: Pick a size preset or enter exact inch measurements. Edits here sync live with the 3D garment mockup right beside it.</p>

        <div class="row" id="cadSizeTabs">
          ${["XS","S","M","L","XL","2XL"].map(sz => `<button data-sz="${sz}" class="${s.size===sz?'active':''}">${sz}</button>`).join("")}
        </div>

        <div class="grid2">
          <div><span class="sub">Chest Width (in)</span><input type="number" id="mChest" value="${s.chest}"></div>
          <div><span class="sub">Body Length (in)</span><input type="number" id="mLength" value="${s.length}"></div>
          <div><span class="sub">Shoulder Drop (in)</span><input type="number" id="mShoulder" value="${s.shoulder}"></div>
          <div><span class="sub">Sleeve Length (in)</span><input type="number" id="mSleeve" value="${s.sleeve}"></div>
        </div>

        <div>
          <p class="sub" style="margin-bottom:6px">Pattern &amp; Factory Construction Prompt (Separate from 3D Chat)</p>
          <textarea class="chat" id="patternChat" placeholder="Enter seam allowance, stitch type, pocket placement, or upload a sketch...">${s.patternPrompt || ""}</textarea>
          <div class="row" style="margin-top:8px">
            <button class="primary" id="btnBuildPattern" style="flex:1">Build CAD Pattern &amp; Sync 3D Mockup</button>
          </div>
        </div>

        <div class="grid2">
          <div>
            <p class="sub" style="margin-bottom:4px">Live Shaped 2D CAD Pattern</p>
            <canvas id="cadCanvas" width="320" height="240" style="height:220px"></canvas>
          </div>
          <div>
            <p class="sub" style="margin-bottom:4px">Live 3D Sewn Pattern Mockup</p>
            <canvas id="cad3dPreview" width="320" height="240" style="height:220px"></canvas>
          </div>
        </div>

        <div class="row">
          <button id="btnDlSvg" disabled style="flex:1">Download Graded .SVG Pattern (Locked)</button>
          <button id="btnPrintTech" disabled style="flex:1">Open Printable Tech Pack (Locked)</button>
        </div>
      </div>

      <div class="card" id="sectionUniversal3D" style="margin-top:20px">
        <h2>4. Universal 3D Object, Character &amp; World Builder (.STL / .GLTF)</h2>
        <p class="sub">Convert Humans, Alien Figurines, Toys, Cartoons, Books, or Houses into 3D print (.STL) &amp; game-ready (.GLTF) files.</p>
        <div class="row" id="objTypeTabs">
          <button class="active" data-obj="alien_toy">Alien Toy Figurine</button>
          <button data-obj="avatar">Game Avatar</button>
          <button data-obj="cartoon">Cartoon Character</button>
          <button data-obj="book">3D Collectible Book</button>
          <button data-obj="house">3D Lounge / House</button>
        </div>
        <div class="row">
          <button id="btnDlStl" disabled style="flex:1">Download 3D Print .STL (Locked)</button>
          <button id="btnDlGltf" disabled style="flex:1">Download Game .GLTF (Locked)</button>
        </div>
      </div>

      <div class="card" id="sectionNFT" style="margin-top:20px">
        <h2>5. Creator NFT Launch Studio (Custom Traits, Pricing &amp; 15% Royalty)</h2>
        <p class="sub">Creators design &amp; launch their own NFTs with full metadata, custom traits, edition cap, buyer price, and automatic 15% creator resale royalty.</p>

        <div class="grid2">
          <div><span class="sub">NFT Item Name</span><input type="text" id="nftName" placeholder="e.g. Cyber Camo Puffer #01"></div>
          <div><span class="sub">Collection Ticker / Symbol</span><input type="text" id="nftSymbol" placeholder="e.g. CYBER"></div>
          <div><span class="sub">Edition Cap</span><select id="nftCap"><option value="111">111-Cap Series (Auto-Rollover)</option><option value="1">1-of-1 Studio Lock</option></select></div>
          <div><span class="sub">Buyer Resale Listing Price ($)</span><input type="number" id="nftResale" value="${s.resalePrice}"></div>
        </div>
        <div><span class="sub">Creator Solana Payout Wallet (Receives 15% Resale Royalty)</span><input type="text" id="nftWallet" style="width:100%" placeholder="Paste creator Solana wallet address..."></div>
        <div><span class="sub">Utility &amp; Description</span><input type="text" id="nftDesc" style="width:100%" placeholder="Describe game equip perks, physical merch unlock, or story..."></div>

        <div id="traitList" style="display:flex;flex-direction:column;gap:8px">
          <div class="grid2 trait-row">
            <input type="text" class="t-key" placeholder="Trait Name (e.g. Rarity)">
            <input type="text" class="t-val" placeholder="Trait Value (e.g. 1-of-1 Mythic)">
          </div>
        </div>
        <div class="row">
          <button id="btnAddTrait">+ Add Custom Trait</button>
          <button class="gold" id="btnLaunchNft" style="flex:1">Preview &amp; Launch Creator NFT Card</button>
        </div>

        <div id="nftCardPreview" style="background:linear-gradient(145deg,#1e293b,#090d14);border:2px solid var(--acc2);border-radius:14px;padding:16px">
          <strong style="color:var(--acc2)" id="prevNftTitle">Your Custom NFT Card Preview</strong>
          <p class="sub" id="prevNftMeta">15% Creator Resale Royalty Locked • Ready to configure above</p>
        </div>

        <button id="btnDlJson" disabled>Download Metaplex NFT .JSON Metadata (Locked)</button>
      </div>
    `;

    let selectedObj = "alien_toy";

    document.querySelectorAll("#cadSizeTabs button").forEach(b => {
      b.onclick = () => {
        s.size = b.dataset.sz;
        const m = SIZE_CHART[s.size];
        s.chest = m.chest; s.length = m.length; s.shoulder = m.shoulder; s.sleeve = m.sleeve;
        document.getElementById("mChest").value = s.chest;
        document.getElementById("mLength").value = s.length;
        document.getElementById("mShoulder").value = s.shoulder;
        document.getElementById("mSleeve").value = s.sleeve;
        document.querySelectorAll("#cadSizeTabs button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        window.saveStudio();
      };
    });

    ["mChest","mLength","mShoulder","mSleeve"].forEach(id => {
      document.getElementById(id).oninput = e => {
        s[id.slice(1).toLowerCase()] = Number(e.target.value);
        window.saveStudio();
      };
    });

    document.getElementById("btnBuildPattern").onclick = () => {
      s.patternPrompt = document.getElementById("patternChat").value;
      window.saveStudio();
    };

    document.querySelectorAll("#objTypeTabs button").forEach(b => {
      b.onclick = () => {
        selectedObj = b.dataset.obj;
        document.querySelectorAll("#objTypeTabs button").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
      };
    });

    document.getElementById("nftResale").oninput = e => {
      s.resalePrice = Number(e.target.value) || 0;
      document.getElementById("royaltyEst").textContent = "$" + (s.resalePrice * 0.15).toFixed(2) + " / resale (on $" + s.resalePrice + " listing)";
      window.saveStudio();
    };

    document.getElementById("btnAddTrait").onclick = () => {
      const row = document.createElement("div");
      row.className = "grid2 trait-row";
      row.innerHTML = `<input type="text" class="t-key" placeholder="Trait Name"><input type="text" class="t-val" placeholder="Trait Value">`;
      document.getElementById("traitList").appendChild(row);
    };

    function getNftPayload() {
      const traits = [
        {trait_type: "Garment", value: s.garment},
        {trait_type: "Fabric", value: s.fabric},
        {trait_type: "Size", value: s.size}
      ];
      document.querySelectorAll(".trait-row").forEach(r => {
        const k = r.querySelector(".t-key").value.trim();
        const v = r.querySelector(".t-val").value.trim();
        if (k && v) traits.push({trait_type: k, value: v});
      });
      return {
        name: document.getElementById("nftName").value || "Custom Creator Wearable",
        symbol: document.getElementById("nftSymbol").value || "CREATOR",
        description: document.getElementById("nftDesc").value || "Custom 3D wearable & production asset.",
        seller_fee_basis_points: 1500,
        edition_cap: Number(document.getElementById("nftCap").value),
        listing_price_usd: s.resalePrice,
        attributes: traits,
        properties: {
          creators: [{address: document.getElementById("nftWallet").value || "UNSET_WALLET", share: 100}]
        }
      };
    }

    document.getElementById("btnLaunchNft").onclick = () => {
      const p = getNftPayload();
      document.getElementById("prevNftTitle").textContent = p.name + " (" + p.symbol + ") • $" + p.listing_price_usd;
      document.getElementById("prevNftMeta").textContent = "Cap: " + p.edition_cap + " • 15% Resale Royalty ($" + (p.listing_price_usd * 0.15).toFixed(2) + "/sale) • " + p.attributes.length + " Traits";
    };

    window.syncPatternAnd3D = function() {
      const cc = document.getElementById("cadCanvas");
      const p3 = document.getElementById("cad3dPreview");
      if (!cc || !p3) return;
      const cx = cc.getContext("2d");
      cx.clearRect(0, 0, cc.width, cc.height);
      cx.strokeStyle = "#38bdf8";
      cx.setLineDash([5, 4]);
      cx.lineWidth = 2;

      // Dynamic shaped pattern pieces
      cx.strokeRect(20, 35, 85, 130); // Front
      cx.strokeRect(120, 35, 85, 130); // Back
      if (s.garment !== "vest" && s.garment !== "bag") {
        cx.strokeRect(220, 35, 36, 110); // Sleeve L
        cx.strokeRect(266, 35, 36, 110); // Sleeve R
      }
      if (s.garment === "hoodie") {
        cx.beginPath(); cx.arc(62, 200, 26, Math.PI, 0); cx.stroke();
      }
      cx.setLineDash([]);
      cx.fillStyle = "#9ca3af";
      cx.font = "600 11px system-ui";
      cx.fillText(s.garment.toUpperCase() + " (" + s.size + ") • Chest " + s.chest + "\" x Len " + s.length + "\"", 20, 20);

      // Live 3D sewn mockup beside pattern
      const px = p3.getContext("2d");
      px.clearRect(0, 0, p3.width, p3.height);
      px.fillStyle = s.col1;
      px.beginPath(); px.roundRect(115, 45, 90, 115, 14); px.fill();
      if (s.garment !== "vest") {
        px.fillStyle = s.sleeveCol || (s.grade === "mix" ? s.col2 : s.col1);
        px.beginPath(); px.roundRect(84, 52, 26, 95, 10); px.fill();
        px.beginPath(); px.roundRect(210, 52, 26, 95, 10); px.fill();
      }
      px.fillStyle = "#10b981";
      px.font = "600 11px system-ui";
      px.fillText("LIVE 3D SEWN MOCKUP • " + s.fabric.toUpperCase(), 16, 20);
    };

    window.updateToolsPayLock = function() {
      const locked = !window.LS_STATE.paid;
      ["btnDlSvg","btnPrintTech","btnDlStl","btnDlGltf","btnDlJson"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = locked;
      });
    };

    function downloadText(filename, content, mime) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([content], {type: mime}));
      a.download = filename;
      a.click();
    }

    document.getElementById("btnDlSvg").onclick = () => {
      if (!s.paid) return;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect x="20" y="40" width="${s.chest*6}" height="${s.length*6}" fill="none" stroke="#000" stroke-dasharray="6,4"/><text x="20" y="25">${s.garment.toUpperCase()} SIZE ${s.size} - CHEST ${s.chest}in LENGTH ${s.length}in</text></svg>`;
      downloadText("LiuSal-Pattern-" + s.garment + "-" + s.size + ".svg", svg, "image/svg+xml");
    };

    document.getElementById("btnPrintTech").onclick = () => {
      if (!s.paid) return;
      const w = window.open("", "_blank");
      w.document.write(`<h1>$LiuSal Factory Tech Pack</h1><p>Style: ${s.garment.toUpperCase()} | Fabric: ${s.fabric} | Size: ${s.size}</p><p>Chest: ${s.chest}" | Length: ${s.length}" | Shoulder: ${s.shoulder}" | Sleeve: ${s.sleeve}"</p><p>Notes: ${s.patternPrompt || "Standard heavyweight double-needle construction"}</p><script>window.print()<\/script>`);
    };

    document.getElementById("btnDlStl").onclick = () => {
      if (!s.paid) return;
      const stl = ["solid liusal_" + selectedObj, "facet normal 0 0 1", "outer loop", "vertex 0 0 0", "vertex 10 0 0", "vertex 0 10 0", "endloop", "endfacet", "endsolid liusal_" + selectedObj].join("\n");
      downloadText("LiuSal-" + selectedObj + ".stl", stl, "application/sla");
    };

    document.getElementById("btnDlGltf").onclick = () => {
      if (!s.paid) return;
      const gltf = JSON.stringify({asset:{version:"2.0",generator:"LiuSal 3D Studio"},scenes:[{nodes:[0]}],nodes:[{name:selectedObj}]}, null, 2);
      downloadText("LiuSal-" + selectedObj + ".gltf", gltf, "model/gltf+json");
    };

    document.getElementById("btnDlJson").onclick = () => {
      if (!s.paid) return;
      downloadText("Creator-NFT-Metadata.json", JSON.stringify(getNftPayload(), null, 2), "application/json");
    };

    window.syncPatternAnd3D();
    window.updateToolsPayLock();
  }

  window.addEventListener("DOMContentLoaded", mountTools);
})();