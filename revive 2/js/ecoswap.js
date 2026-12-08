window.ReviveEcoSwap = (function () {
  let role = "buyer"; // "buyer" | "seller"
  let activeSubTab = "marketplace"; // "marketplace" | "deals"
  let selectedCluster = "Delhi NCR";
  let filters = { category: "All", city: "All", purity90: false, maxMoq: 5000, search: "" };
  let listings = [];
  let deals = [];
  let cart = [];
  let sellerAiGrade = null;
  let sellerPreviewUrl = "";

  function init() {
    listings = [...window.ReviveData.INITIAL_B2B_LISTINGS];
    deals = [...window.ReviveData.INITIAL_B2B_DEALS];
    render();
  }

  function ensureOtpOrRun(actionLabel, callback) {
    if (window.ReviveApp.state.currentPhone) {
      callback();
    } else {
      window.ReviveApp.showToast(`Verify Phone OTP (Demo: 123456) to ${actionLabel}`);
      window.ReviveApp.openOtpModal(callback);
    }
  }

  function getImpactStats() {
    const totalKg = deals.reduce((sum, d) => sum + d.qtyKg, 0) + 14200;
    const totalInr = deals.reduce((sum, d) => sum + d.totalInr, 0) + 645000;
    const avgPurity = listings.length
      ? (listings.reduce((s, l) => s + l.purity, 0) / listings.length).toFixed(1)
      : "95.0";
    return {
      tonnes: (totalKg / 1000).toFixed(1),
      avgPurity,
      valueLakhs: (totalInr / 100000).toFixed(2),
      co2Tonnes: ((totalKg / 1000) * 1.85).toFixed(1)
    };
  }

  function render() {
    const root = document.getElementById("view-ecoswap");
    if (!root) return;

    const cluster = window.ReviveData.MANDI_CLUSTERS[selectedCluster] || window.ReviveData.MANDI_CLUSTERS["Delhi NCR"];
    const stats = getImpactStats();

    root.innerHTML = `
      <div class="container">
        <!-- B2B Brand & Role Toggle Header -->
        <div class="b2b-header-banner">
          <div>
            <div style="font-size:0.74rem;font-weight:800;letter-spacing:0.08em;color:#ffedd5;">REVIVE INDIA | SORTSMART B2B • ECO SWAP</div>
            <h1 id="ecoswapHeading" style="font-size:clamp(1.4rem,3vw,1.95rem);margin:4px 0;color:#fff;">
              Bulk Segregation. Verified Purity. Circular Trade.
            </h1>
            <p style="margin:0;font-size:0.88rem;color:#ffedd5;">
              ${window.ReviveApp.state.currentPhone
                ? `Verified B2B Account: +91 ${window.ReviveApp.state.currentPhone} ✓`
                : "OTP-verified B2B marketplace for Factories, Aggregators & EPR Recyclers"}
            </p>
          </div>

          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
            <div class="role-toggle-pill" role="group" aria-label="Switch B2B Role">
              <button class="role-btn ${role === "buyer" ? "active" : ""}" id="switchBuyerRoleBtn">🛒 Buyer / Recycler</button>
              <button class="role-btn ${role === "seller" ? "active" : ""}" id="switchSellerRoleBtn">🏭 Seller / Generator</button>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="voice-btn" id="openB2bCartBtn">🛒 Cart (${cart.length})</button>
              <button class="voice-btn" id="toggleDealsTabBtn">
                ${activeSubTab === "deals" ? "← Back to Marketplace" : `📦 My Deals & Escrow (${deals.length})`}
              </button>
            </div>
          </div>
        </div>

        <!-- Mandi Rate Ticker -->
        <div class="mandi-ticker">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:0.78rem;font-weight:800;color:#fb923c;">📈 LIVE MANDI RATES:</span>
            <select id="b2bClusterSelect" class="select-control" style="width:auto;padding:5px 10px;font-size:0.82rem;background:#1e293b;color:#fff;border-color:#334155;">
              ${Object.keys(window.ReviveData.MANDI_CLUSTERS).map((c) => `
                <option value="${c}" ${c === selectedCluster ? "selected" : ""}>${c}</option>
              `).join("")}
            </select>
          </div>
          <div class="mandi-rates-row">
            ${cluster.rates.map((r) => `
              <span class="mandi-chip"><strong>${r.material}:</strong> ${r.price} <span style="color:#34d399;">${r.trend}</span></span>
            `).join("")}
          </div>
        </div>

        <!-- Body -->
        <div id="b2bBodyArea"></div>

        <!-- Bottom Sustainability & Business Impact Strip -->
        <div class="impact-strip" style="background:linear-gradient(90deg,#0f172a,#431407);">
          <div class="impact-item">
            <span class="impact-num" style="color:#fb923c;">${stats.tonnes} MT</span>
            <span class="impact-lbl">Total Tonnage Diverted</span>
          </div>
          <div class="impact-item">
            <span class="impact-num" style="color:#34d399;">${stats.avgPurity}%</span>
            <span class="impact-lbl">Average AI Purity Rate</span>
          </div>
          <div class="impact-item">
            <span class="impact-num" style="color:#60a5fa;">₹${stats.valueLakhs} L</span>
            <span class="impact-lbl">Total Trade Value</span>
          </div>
          <div class="impact-item">
            <span class="impact-num" style="color:#34d399;">${stats.co2Tonnes} t</span>
            <span class="impact-lbl">Est. CO₂ Emissions Offset</span>
          </div>
        </div>
      </div>
    `;

    document.getElementById("switchBuyerRoleBtn").addEventListener("click", () => {
      role = "buyer";
      activeSubTab = "marketplace";
      render();
    });
    document.getElementById("switchSellerRoleBtn").addEventListener("click", () => {
      role = "seller";
      activeSubTab = "marketplace";
      render();
    });
    document.getElementById("b2bClusterSelect").addEventListener("change", (e) => {
      selectedCluster = e.target.value;
      render();
    });
    document.getElementById("toggleDealsTabBtn").addEventListener("click", () => {
      activeSubTab = activeSubTab === "deals" ? "marketplace" : "deals";
      render();
    });
    document.getElementById("openB2bCartBtn").addEventListener("click", openCartDrawer);

    const bodyArea = document.getElementById("b2bBodyArea");
    if (activeSubTab === "deals") {
      renderDealsTracker(bodyArea);
    } else if (role === "seller") {
      renderSellerView(bodyArea);
    } else {
      renderBuyerView(bodyArea);
    }
  }

  // ==================== SELLER FLOW ====================
  function renderSellerView(container) {
    container.innerHTML = `
      <div class="two-col-grid">
        <!-- Left: AI Bulk Quality Grader & Image Upload -->
        <div class="card" style="border-color:#fed7aa;">
          <span class="eyebrow-badge">STEP 1 • AI BULK QUALITY GRADER</span>
          <h2 class="card-title">Upload Baled / Bulk Lot Photo or Video</h2>
          <p class="card-desc" style="margin-bottom:12px;">Upload lot media so SortSmart AI grades material purity, contamination %, and suggests fair mandi pricing.</p>

          <label class="action-tile" for="b2bSellerMediaInput" style="margin-bottom:12px;">
            <span class="tile-icon">📸🏭</span>
            <span class="tile-title">Add Lot Image / Video for AI Grading</span>
            <span class="tile-sub">Supports PET bales, OCC cardboard, E-Waste, Metal scrap</span>
            <input type="file" id="b2bSellerMediaInput" accept="image/*,video/*" class="sr-only" />
          </label>

          ${sellerPreviewUrl ? `
            <div class="preview-box">
              <img src="${sellerPreviewUrl}" alt="Bulk lot preview" />
            </div>
          ` : ""}

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button class="btn-outline-sm" id="simPetGradeBtn">⚡ Simulate PET Bale AI Scan</button>
            <button class="btn-outline-sm" id="simOccGradeBtn">📦 Simulate OCC Cardboard Scan</button>
          </div>

          ${sellerAiGrade ? `
            <div class="card" style="background:#ecfdf5;border-color:#86efac;padding:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="color:#065f46;">✓ AI Quality Grade Report</strong>
                <span class="purity-badge">${sellerAiGrade.purityScore}% Pure</span>
              </div>
              <p style="margin:4px 0;font-size:0.86rem;"><strong>Detected Grade:</strong> ${sellerAiGrade.grade}</p>
              <p style="margin:4px 0;font-size:0.86rem;"><strong>Est. Contamination:</strong> ${sellerAiGrade.contaminationPct}% (${sellerAiGrade.notes})</p>
              <p style="margin:4px 0 0;font-size:0.88rem;color:#c2410c;"><strong>AI Fair Price Range (${selectedCluster}):</strong> ${sellerAiGrade.fairPriceRange}</p>
            </div>
          ` : ""}
        </div>

        <!-- Right: Flipkart-style Seller Lot Creation Form -->
        <form class="card" id="b2bSellerForm" style="border-color:#fed7aa;display:flex;flex-direction:column;gap:10px;">
          <span class="eyebrow-badge">STEP 2 • LIST BULK WASTE LOT</span>
          <h2 class="card-title">Lot Specifications &amp; Compliance</h2>

          <div>
            <label class="input-label-sm" for="lotTitleInput">Lot Title</label>
            <input id="lotTitleInput" class="input-control" required placeholder="e.g., Grade-A Clear PET Bottle Bales" value="${sellerAiGrade ? sellerAiGrade.grade : ""}" />
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <label class="input-label-sm" for="lotCatSelect">Material Category</label>
              <select id="lotCatSelect" class="select-control">
                <option>Plastics</option>
                <option>Paper & Cardboard</option>
                <option>Metal Scrap</option>
                <option>E-Waste</option>
                <option>Organic/Agri-Waste</option>
              </select>
            </div>
            <div>
              <label class="input-label-sm" for="lotPackSelect">Packaging Type</label>
              <select id="lotPackSelect" class="select-control">
                <option>Baled (180 kg/bale)</option>
                <option>Loose</option>
                <option>Shredded</option>
                <option>Palletized</option>
              </select>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
            <div>
              <label class="input-label-sm" for="lotQtyInput">Quantity (kg)</label>
              <input id="lotQtyInput" type="number" min="50" class="input-control" value="2500" required />
            </div>
            <div>
              <label class="input-label-sm" for="lotMoqInput">MOQ (kg)</label>
              <input id="lotMoqInput" type="number" min="50" class="input-control" value="500" required />
            </div>
            <div>
              <label class="input-label-sm" for="lotPriceInput">Ask Price (₹/kg)</label>
              <input id="lotPriceInput" type="number" min="1" class="input-control" value="${sellerAiGrade ? sellerAiGrade.suggestedAsk : 44}" required />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div>
              <label class="input-label-sm" for="lotCitySelect">Pickup Cluster</label>
              <select id="lotCitySelect" class="select-control">
                ${Object.keys(window.ReviveData.MANDI_CLUSTERS).map((c) => `<option ${c === selectedCluster ? "selected" : ""}>${c}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="input-label-sm" for="lotPricingMode">Pricing Mode</label>
              <select id="lotPricingMode" class="select-control">
                <option>Instant Fixed Price</option>
                <option>Open Live Auction (24h)</option>
                <option>Open Live Auction (48h)</option>
              </select>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:0.82rem;padding:6px 0;">
            <label class="checkbox-inline"><input type="checkbox" id="docGst" checked /> GST Invoice</label>
            <label class="checkbox-inline"><input type="checkbox" id="docEway" checked /> E-Way Bill</label>
            <label class="checkbox-inline"><input type="checkbox" id="docEpr" checked /> CPCB EPR Ready</label>
            <label class="checkbox-inline"><input type="checkbox" id="docDock" checked /> Loading Dock Available</label>
          </div>

          <button type="submit" class="btn-primary">🚀 Publish Bulk Lot to Eco Swap (OTP Verified)</button>
        </form>
      </div>
    `;

    document.getElementById("b2bSellerMediaInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const cat = document.getElementById("lotCatSelect")?.value || "Plastics";
      sellerAiGrade = window.ReviveAI.analyzeBulkLot(cat, file.name, selectedCluster);
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => {
          sellerPreviewUrl = reader.result;
          render();
        };
        reader.readAsDataURL(file);
      } else {
        sellerPreviewUrl = window.ReviveSVG.getSampleImageUri("plastic_bottle");
        render();
      }
    });

    document.getElementById("simPetGradeBtn").addEventListener("click", () => {
      sellerPreviewUrl = window.ReviveSVG.getSampleImageUri("plastic_bottle");
      sellerAiGrade = window.ReviveAI.analyzeBulkLot("Plastics", "pet_bales.jpg", selectedCluster);
      render();
    });

    document.getElementById("simOccGradeBtn").addEventListener("click", () => {
      sellerPreviewUrl = window.ReviveSVG.getSampleImageUri("pizza_box");
      sellerAiGrade = window.ReviveAI.analyzeBulkLot("Paper & Cardboard", "occ_cardboard.jpg", selectedCluster);
      render();
    });

    document.getElementById("b2bSellerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      ensureOtpOrRun("publish a B2B bulk waste lot", () => {
        const newLot = {
          id: "LOT-IN-" + Math.floor(200 + Math.random() * 799),
          title: document.getElementById("lotTitleInput").value.trim(),
          category: document.getElementById("lotCatSelect").value,
          sellerName: `Verified Seller (+91 ${window.ReviveApp.state.currentPhone})`,
          sellerTier: "Verified Industrial Generator",
          city: document.getElementById("lotCitySelect").value,
          distanceKm: Math.floor(8 + Math.random() * 25),
          qtyKg: Number(document.getElementById("lotQtyInput").value),
          moqKg: Number(document.getElementById("lotMoqInput").value),
          askPrice: Number(document.getElementById("lotPriceInput").value),
          purity: sellerAiGrade ? sellerAiGrade.purityScore : 94,
          contaminationNotes: sellerAiGrade ? sellerAiGrade.notes : "AI pre-verified dry segregated lot",
          packaging: document.getElementById("lotPackSelect").value,
          pricingMode: document.getElementById("lotPricingMode").value,
          eprEligible: document.getElementById("docEpr").checked,
          gstReady: document.getElementById("docGst").checked,
          ewayReady: document.getElementById("docEway").checked,
          loadingDock: document.getElementById("docDock").checked,
          customThumb: sellerPreviewUrl || ""
        };
        listings.unshift(newLot);
        role = "buyer";
        window.ReviveApp.showToast(`Published ${newLot.id} live to Eco Swap Marketplace!`);
        render();
      });
    });
  }

  // ==================== BUYER FLOW ====================
  function renderBuyerView(container) {
    container.innerHTML = `
      <div class="card" style="margin-bottom:16px;padding:14px;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;align-items:end;">
          <div>
            <label class="input-label-sm" for="b2bSearchInput">Search Material</label>
            <input id="b2bSearchInput" class="input-control" placeholder="PET, OCC, Aluminum..." value="${filters.search}" />
          </div>
          <div>
            <label class="input-label-sm" for="b2bCatFilter">Category</label>
            <select id="b2bCatFilter" class="select-control">
              <option>All</option>
              <option>Plastics</option>
              <option>Paper & Cardboard</option>
              <option>Metal Scrap</option>
              <option>E-Waste</option>
              <option>Organic/Agri-Waste</option>
            </select>
          </div>
          <div>
            <label class="input-label-sm" for="b2bCityFilter">Cluster / City</label>
            <select id="b2bCityFilter" class="select-control">
              <option>All</option>
              ${Object.keys(window.ReviveData.MANDI_CLUSTERS).map((c) => `<option>${c}</option>`).join("")}
            </select>
          </div>
          <div>
            <label class="input-label-sm" for="b2bMoqFilter">Max MOQ (kg): <span id="b2bMoqVal">${filters.maxMoq}</span></label>
            <input id="b2bMoqFilter" type="range" min="250" max="5000" step="250" value="${filters.maxMoq}" style="width:100%;" />
          </div>
          <label class="checkbox-inline" style="padding-bottom:8px;">
            <input type="checkbox" id="b2bPurityFilter" ${filters.purity90 ? "checked" : ""} />
            <span>AI Purity &gt; 90% Only</span>
          </label>
        </div>
      </div>

      <div id="b2bListingsFeed"></div>
    `;

    document.getElementById("b2bCatFilter").value = filters.category;
    document.getElementById("b2bCityFilter").value = filters.city;

    const renderFeedOnly = () => {
      const feedEl = document.getElementById("b2bListingsFeed");
      if (!feedEl) return;
      const filtered = listings.filter((l) => {
        if (filters.category !== "All" && l.category !== filters.category) return false;
        if (filters.city !== "All" && l.city !== filters.city) return false;
        if (filters.purity90 && l.purity < 90) return false;
        if (l.moqKg > filters.maxMoq) return false;
        if (filters.search && !l.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
        return true;
      });

      if (filtered.length === 0) {
        feedEl.innerHTML = `
          <div class="card" style="text-align:center;padding:32px;">
            <h3>No matching waste lots</h3>
            <p class="card-desc">Try lowering your MOQ filter or clearing category filters.</p>
          </div>
        `;
        return;
      }

      feedEl.innerHTML = `
        <div class="b2b-listings-grid">
          ${filtered.map((lot) => `
            <article class="listing-card">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
                  <span class="purity-badge">${lot.purity}% Pure • AI Verified</span>
                  ${lot.eprEligible ? `<span class="epr-badge">CPCB EPR Ready</span>` : ""}
                </div>
                <h3 style="font-size:1.02rem;margin-bottom:4px;">${lot.title}</h3>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:8px;">
                  ${lot.sellerName} • <strong>${lot.city}</strong> (${lot.distanceKm} km)
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--surface-alt);padding:10px;border-radius:10px;font-size:0.8rem;">
                  <div><span class="text-muted">Available:</span><br/><strong>${(lot.qtyKg / 1000).toFixed(1)} MT</strong> (${lot.qtyKg} kg)</div>
                  <div><span class="text-muted">Ask Price:</span><br/><strong style="color:#c2410c;font-size:1rem;">₹${lot.askPrice}/kg</strong></div>
                  <div><span class="text-muted">MOQ:</span> ${lot.moqKg} kg</div>
                  <div><span class="text-muted">Mode:</span> ${lot.pricingMode.includes("Auction") ? "🔨 Auction" : "⚡ Fixed"}</div>
                </div>
              </div>
              <div style="display:flex;gap:8px;">
                <button class="btn-outline-sm" style="flex:1;" data-add-cart="${lot.id}">🛒 Add to Cart</button>
                <button class="btn-primary-sm" style="flex:1;" data-inspect-lot="${lot.id}">Inspect / Bid</button>
              </div>
            </article>
          `).join("")}
        </div>
      `;

      feedEl.querySelectorAll("[data-inspect-lot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const lot = listings.find((l) => l.id === btn.getAttribute("data-inspect-lot"));
          if (lot) openLotDetailDrawer(lot);
        });
      });

      feedEl.querySelectorAll("[data-add-cart]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const lot = listings.find((l) => l.id === btn.getAttribute("data-add-cart"));
          if (!lot) return;
          if (!cart.find((c) => c.id === lot.id)) {
            cart.push({ ...lot, orderQtyKg: lot.moqKg });
            window.ReviveApp.showToast(`Added ${lot.id} (${lot.moqKg} kg) to Procurement Cart!`);
            render();
          } else {
            openCartDrawer();
          }
        });
      });
    };

    renderFeedOnly();

    document.getElementById("b2bSearchInput").addEventListener("input", (e) => {
      filters.search = e.target.value;
      renderFeedOnly();
    });
    document.getElementById("b2bCatFilter").addEventListener("change", (e) => {
      filters.category = e.target.value;
      renderFeedOnly();
    });
    document.getElementById("b2bCityFilter").addEventListener("change", (e) => {
      filters.city = e.target.value;
      renderFeedOnly();
    });
    document.getElementById("b2bMoqFilter").addEventListener("input", (e) => {
      filters.maxMoq = Number(e.target.value);
      document.getElementById("b2bMoqVal").textContent = filters.maxMoq;
      renderFeedOnly();
    });
    document.getElementById("b2bPurityFilter").addEventListener("change", (e) => {
      filters.purity90 = e.target.checked;
      renderFeedOnly();
    });
  }

  function openLotDetailDrawer(lot) {
    const freightEst = lot.distanceKm * 42 + 1800;
    document.getElementById("b2bDrawerTitle").textContent = `${lot.id} • Lot Inspection & Bid`;
    const body = document.getElementById("b2bSideDrawerBody");
    body.innerHTML = `
      <div class="card" style="background:var(--accent-soft);border-color:var(--accent-border);">
        <span class="purity-badge">${lot.purity}% Pure • AI Verified</span>
        <h3 style="margin:8px 0 4px;">${lot.title}</h3>
        <p class="card-desc">${lot.sellerName} • ${lot.sellerTier}</p>
      </div>

      <div class="card">
        <h4 style="margin-bottom:6px;">🔬 AI Lab &amp; Quality Breakdown</h4>
        <p style="margin:4px 0;font-size:0.86rem;"><strong>Contamination Check:</strong> ${lot.contaminationNotes}</p>
        <p style="margin:4px 0;font-size:0.86rem;"><strong>Packaging:</strong> ${lot.packaging} • Loading Dock: ${lot.loadingDock ? "Yes ✓" : "Manual"}</p>
        <p style="margin:4px 0;font-size:0.86rem;"><strong>Compliance Ready:</strong> ${lot.gstReady ? "GST ✓" : ""} • ${lot.ewayReady ? "E-Way Bill ✓" : ""} • ${lot.eprEligible ? "CPCB EPR ✓" : "Non-EPR"}</p>
      </div>

      <div class="card">
        <h4 style="margin-bottom:8px;">🚚 Freight &amp; Order Estimator</h4>
        <label class="input-label-sm" for="orderQtyKgInput">Order Quantity (kg, min ${lot.moqKg})</label>
        <input id="orderQtyKgInput" type="number" class="input-control" min="${lot.moqKg}" max="${lot.qtyKg}" value="${lot.moqKg}" />
        <p style="margin:8px 0 0;font-size:0.84rem;">
          Estimated Truck Freight (${lot.distanceKm} km): <strong>₹${freightEst.toLocaleString("en-IN")}</strong>
        </p>
      </div>

      <div class="card">
        <h4 style="margin-bottom:8px;">💰 Instant Buy or Counter-Bid</h4>
        <button class="btn-primary" style="width:100%;margin-bottom:10px;" id="buyNowLotBtn">
          ⚡ Buy Now at Ask Price (₹${lot.askPrice}/kg)
        </button>
        <div style="display:flex;gap:8px;">
          <input id="counterBidPriceInput" type="number" class="input-control" value="${Math.max(1, lot.askPrice - 2)}" placeholder="Counter ₹/kg" />
          <button class="btn-outline" id="placeCounterBidBtn">Place Counter-Bid</button>
        </div>
      </div>
    `;

    document.getElementById("buyNowLotBtn").addEventListener("click", () => {
      const qty = Number(document.getElementById("orderQtyKgInput").value) || lot.moqKg;
      ensureOtpOrRun("confirm a B2B purchase order", () => {
        createDeal(lot, qty, lot.askPrice, "Escrow Funded");
      });
    });

    document.getElementById("placeCounterBidBtn").addEventListener("click", () => {
      const qty = Number(document.getElementById("orderQtyKgInput").value) || lot.moqKg;
      const bidPrice = Number(document.getElementById("counterBidPriceInput").value) || lot.askPrice;
      ensureOtpOrRun("place a B2B counter-bid", () => {
        createDeal(lot, qty, bidPrice, "Counter-Bid Accepted");
      });
    });

    window.ReviveApp.openModal("b2bSideDrawer");
  }

  function createDeal(lot, qtyKg, pricePerKg, statusNote) {
    const newDeal = {
      id: "DEAL-" + Math.floor(1000 + Math.random() * 8999),
      lotTitle: lot.title,
      qtyKg,
      agreedPrice: pricePerKg,
      totalInr: qtyKg * pricePerKg,
      buyerName: window.ReviveApp.state.currentPhone ? `Recycler (+91 ${window.ReviveApp.state.currentPhone})` : "Verified Recycler",
      sellerName: lot.sellerName,
      stage: 1,
      eprTonnes: Number((qtyKg / 1000).toFixed(2)),
      gstNo: "27AABCR4521K1Z9"
    };
    deals.unshift(newDeal);
    activeSubTab = "deals";
    window.ReviveApp.closeModal("b2bSideDrawer");
    window.ReviveApp.showToast(`${newDeal.id}: ${statusNote} (₹${newDeal.totalInr.toLocaleString("en-IN")})!`);
    render();
  }

  function openCartDrawer() {
    document.getElementById("b2bDrawerTitle").textContent = `🛒 Procurement Cart (${cart.length})`;
    const body = document.getElementById("b2bSideDrawerBody");
    if (cart.length === 0) {
      body.innerHTML = `<p class="card-desc">Your procurement cart is empty. Add bulk lots from the marketplace to checkout.</p>`;
    } else {
      const subtotal = cart.reduce((s, c) => s + c.orderQtyKg * c.askPrice, 0);
      body.innerHTML = `
        ${cart.map((c, idx) => `
          <div class="card" style="padding:12px;">
            <strong>${c.title}</strong>
            <div style="font-size:0.82rem;color:var(--text-muted);margin:4px 0;">${c.orderQtyKg} kg × ₹${c.askPrice}/kg = <strong>₹${(c.orderQtyKg * c.askPrice).toLocaleString("en-IN")}</strong></div>
            <button class="btn-outline-sm" data-rm-cart="${idx}">Remove</button>
          </div>
        `).join("")}
        <div class="card" style="background:var(--accent-soft);">
          <strong>Total Cart Escrow: ₹${subtotal.toLocaleString("en-IN")}</strong>
          <button class="btn-primary" style="width:100%;margin-top:10px;" id="checkoutCartBtn">✓ Checkout &amp; Fund Escrow</button>
        </div>
      `;
      body.querySelectorAll("[data-rm-cart]").forEach((b) => {
        b.addEventListener("click", () => {
          cart.splice(Number(b.getAttribute("data-rm-cart")), 1);
          openCartDrawer();
          render();
        });
      });
      document.getElementById("checkoutCartBtn").addEventListener("click", () => {
        ensureOtpOrRun("complete B2B cart checkout", () => {
          cart.forEach((c) => createDeal(c, c.orderQtyKg, c.askPrice, "Cart Order Escrow Funded"));
          cart = [];
        });
      });
    }
    window.ReviveApp.openModal("b2bSideDrawer");
  }

  // ==================== MY DEALS & COMPLIANCE GENERATOR ====================
  function renderDealsTracker(container) {
    const stages = [
      "1. Bid Accepted & Escrow Funded",
      "2. Weighbridge & Quality Check",
      "3. E-Way Bill & Dispatch",
      "4. Delivery & Funds Released"
    ];

    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${deals.map((d) => `
          <div class="card" style="border-color:#fed7aa;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <span class="eyebrow-badge" style="margin-bottom:4px;">${d.id}</span>
                <h3 style="margin:0;">${d.lotTitle}</h3>
                <div style="font-size:0.82rem;color:var(--text-muted);">${d.qtyKg} kg @ ₹${d.agreedPrice}/kg • Total: <strong>₹${d.totalInr.toLocaleString("en-IN")}</strong></div>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${d.stage < 4 ? `<button class="btn-outline-sm" data-advance-deal="${d.id}">Advance Stage →</button>` : `<span class="purity-badge">✓ Completed</span>`}
                <button class="btn-primary-sm" data-gen-compliance="${d.id}">📄 Compliance / EPR Docs</button>
              </div>
            </div>

            <div class="tracker-steps">
              ${stages.map((label, i) => `
                <div class="tracker-step ${d.stage >= i + 1 ? "done" : ""}">
                  ${d.stage >= i + 1 ? "✓" : "○"} ${label}
                </div>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;

    container.querySelectorAll("[data-advance-deal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = deals.find((x) => x.id === btn.getAttribute("data-advance-deal"));
        if (d && d.stage < 4) {
          d.stage += 1;
          window.ReviveApp.showToast(`${d.id} moved to stage ${d.stage}/4!`);
          render();
        }
      });
    });

    container.querySelectorAll("[data-gen-compliance]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = deals.find((x) => x.id === btn.getAttribute("data-gen-compliance"));
        if (d) openComplianceModal(d);
      });
    });
  }

  function openComplianceModal(deal) {
    const gstTax = (deal.totalInr * 0.05).toFixed(2);
    document.getElementById("b2bDrawerTitle").textContent = `📄 Compliance & EPR Certificate (${deal.id})`;
    document.getElementById("b2bSideDrawerBody").innerHTML = `
      <div class="card" style="border:2px solid #0f172a;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);padding-bottom:8px;margin-bottom:10px;">
          <strong>REVIVE INDIA DIGITAL MANIFEST</strong>
          <span class="purity-badge">CPCB EPR VERIFIED</span>
        </div>
        <p style="font-size:0.84rem;margin:4px 0;"><strong>Deal ID:</strong> ${deal.id}</p>
        <p style="font-size:0.84rem;margin:4px 0;"><strong>Seller (Generator):</strong> ${deal.sellerName}</p>
        <p style="font-size:0.84rem;margin:4px 0;"><strong>Buyer (Recycler):</strong> ${deal.buyerName}</p>
        <p style="font-size:0.84rem;margin:4px 0;"><strong>Material &amp; Weight:</strong> ${deal.lotTitle} — ${deal.qtyKg} kg (${deal.eprTonnes} MT)</p>
        <hr style="border:none;border-top:1px dashed var(--border);margin:10px 0;" />
        <p style="font-size:0.84rem;margin:4px 0;"><strong>Taxable Value:</strong> ₹${deal.totalInr.toLocaleString("en-IN")}</p>
        <p style="font-size:0.84rem;margin:4px 0;"><strong>GST (5% Recyclables):</strong> ₹${Number(gstTax).toLocaleString("en-IN")} (GSTIN: ${deal.gstNo})</p>
        <p style="font-size:0.84rem;margin:4px 0;"><strong>EPR Credit Transfer:</strong> ${deal.eprTonnes} MT Plastic/Packaging Offset</p>
        <button class="btn-primary" style="width:100%;margin-top:12px;" onclick="window.print()">🖨️ Print / Save Manifest PDF</button>
      </div>
    `;
    window.ReviveApp.openModal("b2bSideDrawer");
  }

  return {
    init,
    render
  };
})();
