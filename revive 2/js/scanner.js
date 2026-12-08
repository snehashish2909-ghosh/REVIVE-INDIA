window.ReviveScanner = (function () {
  let cameraStream = null;
  let lastResult = null;
  let trickyState = { idx: 0, score: 0, answered: false, selectedBin: null, finished: false };

  function init() {
    renderSampleItems();
    renderActiveRuleChips();
    renderTrickyQuiz();
    renderWasteDex();
    bindEvents();
  }

  function bindEvents() {
    const locSelect = document.getElementById("locationRuleSelect");
    const customWrap = document.getElementById("customRuleInputWrap");
    const customText = document.getElementById("customRuleText");

    locSelect.addEventListener("change", () => {
      window.ReviveApp.state.ruleProfile = locSelect.value;
      customWrap.classList.toggle("hidden", locSelect.value !== "custom");
      renderActiveRuleChips();
      window.ReviveApp.showToast(`Switched rules to ${window.ReviveData.RULE_PROFILES[locSelect.value].shortName}`);
    });

    document.getElementById("applyCustomRuleBtn").addEventListener("click", () => {
      window.ReviveApp.state.customRuleText = customText.value.trim();
      renderActiveRuleChips();
      window.ReviveApp.showToast("Custom local rules applied to AI classifier!");
    });

    document.getElementById("openActiveRulesBtn").addEventListener("click", openActiveRulesDrawer);

    document.getElementById("openAiSettingsBtn").addEventListener("click", () => {
      document.getElementById("geminiApiKeyInput").value = localStorage.getItem("revive_gemini_api_key") || "";
      window.ReviveApp.openModal("aiSettingsModal");
    });

    document.getElementById("saveAiKeyBtn").addEventListener("click", () => {
      const val = document.getElementById("geminiApiKeyInput").value.trim();
      if (val) {
        localStorage.setItem("revive_gemini_api_key", val);
        window.ReviveApp.showToast("Gemini Vision API Key saved locally!");
      }
      window.ReviveApp.closeModal("aiSettingsModal");
    });

    document.getElementById("clearAiKeyBtn").addEventListener("click", () => {
      localStorage.removeItem("revive_gemini_api_key");
      document.getElementById("geminiApiKeyInput").value = "";
      window.ReviveApp.showToast("Switched to built-in instant Vision Analyzer.");
      window.ReviveApp.closeModal("aiSettingsModal");
    });

    // Subtabs
    document.querySelectorAll("[data-scanner-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-scanner-tab");
        document.querySelectorAll("[data-scanner-tab]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        document.querySelectorAll(".scanner-tab-panel").forEach((p) => {
          p.classList.toggle("active", p.id === `scannerTab-${tab}`);
        });
      });
    });

    // Search Lookup
    document.getElementById("snapSearchBtn").addEventListener("click", runSearchLookup);
    document.getElementById("snapSearchInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runSearchLookup();
      }
    });

    // File Upload & Drag-and-Drop
    const fileInput = document.getElementById("photoUploadInput");
    const dropZone = document.getElementById("uploadDropZone");
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) handleUploadedFile(file);
    });
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("drag-over");
    });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("drag-over");
      const file = e.dataTransfer?.files?.[0];
      if (file) handleUploadedFile(file);
    });

    // Camera Controls
    document.getElementById("startCameraBtn").addEventListener("click", startCamera);
    document.getElementById("stopCameraBtn").addEventListener("click", stopCamera);
    document.getElementById("captureFrameBtn").addEventListener("click", captureCameraFrame);

    // Go to Upcycle Studio from Result
    document.getElementById("goUpcycleFromResultBtn").addEventListener("click", () => {
      if (lastResult && window.ReviveUpcycle) {
        window.ReviveUpcycle.openWithWasteItem(lastResult.upcycle_key || "plastic_bottle", lastResult.item_name);
      }
      window.ReviveApp.navigate("upcycle");
    });
  }

  function renderSampleItems() {
    const grid = document.getElementById("sampleItemsGrid");
    grid.innerHTML = window.ReviveData.SAMPLE_ITEMS.map((item) => {
      const uri = window.ReviveSVG.getSampleImageUri(item.key);
      return `
        <button class="sample-thumb-btn" data-sample-key="${item.key}">
          <img src="${uri}" alt="${item.title}" style="width:100%;height:70px;object-fit:cover;border-radius:8px;" />
          <span>${item.title}</span>
        </button>
      `;
    }).join("");

    grid.querySelectorAll("[data-sample-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-sample-key");
        const sample = window.ReviveData.SAMPLE_ITEMS.find((s) => s.key === key);
        const uri = window.ReviveSVG.getSampleImageUri(key);
        runScan({ imageDataUrl: uri, hintText: sample.title, previewLabel: `Sample: ${sample.title}` });
      });
    });
  }

  function renderActiveRuleChips() {
    const chipsEl = document.getElementById("activeRuleQuickChips");
    const ruleId = window.ReviveApp.state.ruleProfile;
    const profile = window.ReviveData.RULE_PROFILES[ruleId] || window.ReviveData.RULE_PROFILES.general;
    chipsEl.innerHTML = `
      <span class="tag-chip">📍 ${profile.shortName}</span>
      <span class="tag-chip" style="background:#dcfce7;color:#166534;">🟢 Compost</span>
      <span class="tag-chip" style="background:#dbeafe;color:#1e40af;">🔵 Recycle</span>
      <span class="tag-chip" style="background:#ffedd5;color:#9a3412;">🟠 Special Drop-off</span>
    `;
  }

  function openActiveRulesDrawer() {
    const ruleId = window.ReviveApp.state.ruleProfile;
    const custom = window.ReviveApp.state.customRuleText;
    const profile = window.ReviveData.RULE_PROFILES[ruleId] || window.ReviveData.RULE_PROFILES.general;
    const body = document.getElementById("activeRulesDrawerBody");
    const binColors = {
      Compost: "#16a34a",
      Recycle: "#2563eb",
      Landfill: "#475569",
      "Special Drop-off": "#ea580c"
    };

    body.innerHTML = `
      <div class="card" style="background:var(--accent-soft);border-color:var(--accent-border);">
        <div class="input-label-sm">Active Profile</div>
        <strong>${profile.name}</strong>
        ${custom ? `<p style="margin:6px 0 0;font-size:0.84rem;"><strong>Custom Rule Override:</strong> ${escapeHtml(custom)}</p>` : ""}
      </div>
      ${Object.entries(profile.bins).map(([bin, items]) => `
        <div class="card" style="border-left:4px solid ${binColors[bin]};padding:12px 14px;">
          <strong style="color:${binColors[bin]};">${bin}</strong>
          <ul style="margin:6px 0 0 18px;padding:0;font-size:0.85rem;">
            ${items.map((i) => `<li>${i}</li>`).join("")}
          </ul>
        </div>
      `).join("")}
    `;
    window.ReviveApp.openModal("activeRulesDrawer");
  }

  function runSearchLookup() {
    const input = document.getElementById("snapSearchInput");
    const q = input.value.trim();
    if (!q) {
      window.ReviveApp.showToast("Type an item or brand name (e.g., Tetra Pak, Bisleri, Maggi packet)");
      return;
    }
    const uri = window.ReviveSVG.getSampleImageUri("plastic_bottle");
    runScan({ imageDataUrl: uri, hintText: q, previewLabel: `Lookup: "${q}"` });
  }

  function handleUploadedFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      runScan({
        imageDataUrl: reader.result,
        hintText: file.name,
        previewLabel: `Uploaded: ${file.name}`
      });
    };
    reader.readAsDataURL(file);
  }

  async function startCamera() {
    const errBanner = document.getElementById("cameraErrorBanner");
    const camBox = document.getElementById("cameraBox");
    const video = document.getElementById("cameraVideo");
    errBanner.classList.add("hidden");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      errBanner.textContent = "Camera API is unavailable in this browser or context. Please use 'Upload Photo' or click one of the 4 Sample Items below.";
      errBanner.classList.remove("hidden");
      return;
    }

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      video.srcObject = cameraStream;
      camBox.classList.remove("hidden");
    } catch (err) {
      errBanner.innerHTML = `<strong>Camera access blocked or unavailable:</strong> ${escapeHtml(err.message || "Permission denied.")} Allow camera permissions in your browser settings, or use <strong>Upload Photo</strong> / <strong>Sample Items</strong>.`;
      errBanner.classList.remove("hidden");
    }
  }

  function stopCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    document.getElementById("cameraBox").classList.add("hidden");
  }

  function captureCameraFrame() {
    const video = document.getElementById("cameraVideo");
    const canvas = document.getElementById("cameraCanvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    stopCamera();
    runScan({ imageDataUrl: dataUrl, hintText: "camera capture item", previewLabel: "Live Camera Capture" });
  }

  async function runScan({ imageDataUrl, hintText, previewLabel }) {
    const previewBox = document.getElementById("scanPreviewBox");
    const previewImg = document.getElementById("scanPreviewImg");
    const previewLbl = document.getElementById("scanPreviewLabel");
    const loader = document.getElementById("scanLoader");
    const simulateFraud = document.getElementById("simulateScreenPhotoCheck").checked;

    previewImg.src = imageDataUrl;
    previewLbl.textContent = previewLabel;
    previewBox.classList.remove("hidden");
    loader.classList.remove("hidden");

    const result = await window.ReviveAI.classifyWaste({
      imageDataUrl,
      hintText,
      ruleId: window.ReviveApp.state.ruleProfile,
      customRuleText: window.ReviveApp.state.customRuleText,
      simulateScreenPhoto: simulateFraud
    });

    loader.classList.add("hidden");
    lastResult = result;
    renderResultCard(result);
    recordSessionAndDex(result);
  }

  function renderResultCard(res) {
    document.getElementById("resultPlaceholder").classList.add("hidden");
    const card = document.getElementById("scanResultCard");
    card.classList.remove("hidden");

    const banner = document.getElementById("verdictBanner");
    banner.className = "verdict-banner";
    const meta = {
      Compost: { cls: "verdict-compost", emoji: "🥬", label: "Compost / Wet Bin (Green)" },
      Recycle: { cls: "verdict-recycle", emoji: "♻️", label: "Recycle / Dry Bin (Blue)" },
      Landfill: { cls: "verdict-landfill", emoji: "🗑️", label: "Landfill / Reject (Gray)" },
      "Special Drop-off": { cls: "verdict-special", emoji: "⚡", label: "E-Waste / Special Drop-off (Orange)" }
    }[res.bin_category] || { cls: "verdict-landfill", emoji: "🗑️", label: res.bin_category };

    banner.classList.add(meta.cls);
    document.getElementById("verdictEmoji").textContent = meta.emoji;
    document.getElementById("verdictBinName").textContent = meta.label;
    document.getElementById("confidenceBadge").textContent = `${res.confidence}% Confidence`;
    document.getElementById("resultItemName").textContent = res.item_name;
    document.getElementById("resultConditionTag").textContent = `Condition: ${res.condition_detected}`;

    const physTag = document.getElementById("resultPhysicalTag");
    if (res.is_physical_object) {
      physTag.textContent = "✓ Real Physical Object";
      physTag.className = "tag-chip tag-physical";
    } else {
      physTag.textContent = "✕ Screen Photo Detected (No Reward)";
      physTag.className = "tag-chip tag-fraud";
    }

    // Ambiguous (<70%)
    const ambBox = document.getElementById("ambiguousBox");
    if (res.confidence < 70 && res.ambiguous_prompt) {
      ambBox.classList.remove("hidden");
      document.getElementById("ambiguousQuestion").textContent = res.ambiguous_prompt.question;
      const optEl = document.getElementById("ambiguousOptions");
      optEl.innerHTML = res.ambiguous_prompt.options.map((o, i) => `
        <button class="btn-primary-xs" data-amb-opt="${i}">${o.label}</button>
      `).join("");
      optEl.querySelectorAll("[data-amb-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = res.ambiguous_prompt.options[Number(btn.getAttribute("data-amb-opt"))];
          lastResult = {
            ...res,
            bin_category: chosen.bin,
            condition_detected: chosen.condition,
            prep_steps: chosen.prep,
            confidence: chosen.confidence
          };
          renderResultCard(lastResult);
          window.ReviveApp.showToast(`Verdict updated to ${chosen.bin}!`);
        });
      });
    } else {
      ambBox.classList.add("hidden");
    }

    // Prep Steps
    const prepList = document.getElementById("prepChecklist");
    prepList.innerHTML = res.prep_steps.map((step) => `
      <li><input type="checkbox" /> <span>${escapeHtml(step)}</span></li>
    `).join("");

    document.getElementById("whyReasonText").textContent = res.why_reason;

    const warnBox = document.getElementById("contaminationWarningBox");
    if (res.contamination_warning) {
      warnBox.classList.remove("hidden");
      document.getElementById("contaminationWarningText").textContent = res.contamination_warning;
    } else {
      warnBox.classList.add("hidden");
    }
  }

  function recordSessionAndDex(res) {
    const st = window.ReviveApp.state;
    st.session.scanned += 1;
    if (res.bin_category !== "Landfill") st.session.contaminationPrevented += 1;
    const dexItem = window.ReviveData.WASTE_DEX_50.find((d) => d.id === res.dex_id) || window.ReviveData.WASTE_DEX_50[0];
    st.session.co2Saved = Number((st.session.co2Saved + dexItem.co2).toFixed(2));

    const dexBadge = document.getElementById("dexUnlockBadge");
    dexBadge.classList.add("hidden");

    if (res.is_physical_object) {
      if (st.currentPhone) {
        const unlocked = window.ReviveApp.unlockDexItem(res.dex_id);
        if (unlocked) {
          dexBadge.textContent = `🌟 +1 Waste Dex: ${dexItem.name}!`;
          dexBadge.classList.remove("hidden");
          window.ReviveApp.showToast(`Unlocked "${dexItem.name}" in Waste Dex!`);
        }
      } else {
        window.ReviveApp.showToast("Tip: Login with Phone + OTP to save Waste Dex progress & unlock vouchers!");
      }
    } else {
      window.ReviveApp.showToast("Anti-Fraud: Screen photo detected — Waste Dex progress not incremented.");
    }

    updateImpactStrip();
    renderWasteDex();
  }

  function updateImpactStrip() {
    const st = window.ReviveApp.state;
    document.getElementById("impactScanned").textContent = st.session.scanned;
    document.getElementById("impactContam").textContent = st.session.contaminationPrevented;
    document.getElementById("impactCo2").textContent = `${st.session.co2Saved.toFixed(2)} kg`;
    const dexCount = window.ReviveApp.getUserDex().length;
    document.getElementById("impactDexProgress").textContent = `${dexCount} / 50`;
    document.getElementById("dexCountPill").textContent = dexCount;
  }

  // ==================== TRICKY ITEMS CHALLENGE ====================
  function renderTrickyQuiz() {
    const container = document.getElementById("scannerTab-tricky");
    const quiz = window.ReviveData.TRICKY_QUIZ;

    if (trickyState.finished) {
      container.innerHTML = `
        <div class="card" style="max-width:640px;margin:0 auto;text-align:center;">
          <div style="font-size:3rem;">🏆</div>
          <h2>Sorting Accuracy Score: ${trickyState.score} / ${quiz.length}</h2>
          <p class="card-desc" style="margin-bottom:16px;">
            ${trickyState.score >= 4 ? "Eco-Champion! You spotted the hidden liners and contamination traps." : "Great practice! Those tricky everyday wrappers fool almost everyone."}
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn-primary" id="jumpBackScannerBtn">📷 Jump Back to Live Scanner</button>
            <button class="btn-outline" id="retryTrickyBtn">🔄 Play Again</button>
          </div>
        </div>
      `;
      document.getElementById("jumpBackScannerBtn").addEventListener("click", () => {
        document.querySelector('[data-scanner-tab="live"]').click();
      });
      document.getElementById("retryTrickyBtn").addEventListener("click", () => {
        trickyState = { idx: 0, score: 0, answered: false, selectedBin: null, finished: false };
        renderTrickyQuiz();
      });
      return;
    }

    const q = quiz[trickyState.idx];
    const bins = ["Compost", "Recycle", "Landfill", "Special Drop-off"];

    container.innerHTML = `
      <div class="card" style="max-width:700px;margin:0 auto;">
        <div class="card-top-row">
          <div>
            <span class="eyebrow-badge">TRICKY ITEM ${trickyState.idx + 1} OF ${quiz.length}</span>
            <h2 class="card-title" style="font-size:1.35rem;">${q.emoji} ${q.item}</h2>
          </div>
          <span class="tag-chip">Score: ${trickyState.score}/${quiz.length}</span>
        </div>
        <p class="card-desc" style="margin-bottom:14px;">Tap the bin you think this belongs in before revealing the AI verdict:</p>

        <div class="input-action-grid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));">
          ${bins.map((b) => {
            let style = "";
            if (trickyState.answered) {
              if (b === q.correctBin) style = "border-color:#16a34a;background:#dcfce7;color:#14532d;";
              else if (b === trickyState.selectedBin) style = "border-color:#dc2626;background:#fee2e2;color:#991b1b;";
            }
            return `<button class="action-tile" style="${style}" data-quiz-bin="${b}" ${trickyState.answered ? "disabled" : ""}>
              <span class="tile-title">${b}</span>
            </button>`;
          }).join("")}
        </div>

        ${trickyState.answered ? `
          <div class="prep-section" style="margin-top:12px;">
            <strong>${trickyState.selectedBin === q.correctBin ? "✅ Spot on!" : `❌ Tricky! Correct Bin: ${q.correctBin}`}</strong>
            <p style="margin:6px 0;"><strong>⏱️ Prep-Before-Toss:</strong> ${q.prep}</p>
            <p style="margin:0;color:var(--text-muted);font-size:0.88rem;"><strong>Why most people get it wrong:</strong> ${q.whyWrong}</p>
          </div>
          <div style="margin-top:12px;text-align:right;">
            <button class="btn-primary" id="nextTrickyBtn">${trickyState.idx === quiz.length - 1 ? "See Final Score →" : "Next Tricky Item →"}</button>
          </div>
        ` : ""}
      </div>
    `;

    container.querySelectorAll("[data-quiz-bin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (trickyState.answered) return;
        trickyState.selectedBin = btn.getAttribute("data-quiz-bin");
        trickyState.answered = true;
        if (trickyState.selectedBin === q.correctBin) trickyState.score += 1;
        renderTrickyQuiz();
      });
    });

    const nextBtn = document.getElementById("nextTrickyBtn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (trickyState.idx >= quiz.length - 1) {
          trickyState.finished = true;
        } else {
          trickyState.idx += 1;
          trickyState.answered = false;
          trickyState.selectedBin = null;
        }
        renderTrickyQuiz();
      });
    }
  }

  // ==================== 50-CATEGORY WASTE DEX ====================
  function renderWasteDex() {
    const container = document.getElementById("scannerTab-wastedex");
    const unlockedIds = window.ReviveApp.getUserDex();
    const phone = window.ReviveApp.state.currentPhone;
    const count = unlockedIds.length;

    container.innerHTML = `
      <div class="card">
        <div class="card-top-row">
          <div>
            <h2 class="card-title">50-Item Eco-Collection "Waste Dex"</h2>
            <p class="card-desc">
              Scan unique physical waste items to unlock categories (${count} / 50 Unique Items). Tiered QR Vouchers unlock at <strong>10</strong>, <strong>25</strong>, and <strong>50</strong> items!
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${phone
              ? `<button class="btn-primary-sm" id="dexOpenVouchersBtn">🎟️ My Vouchers (${window.ReviveApp.getUnlockedVouchersCount()}/3)</button>`
              : `<button class="btn-primary-sm" id="dexLoginBtn">🔐 Verify Phone OTP to Save Progress</button>`}
          </div>
        </div>
        <div style="background:var(--surface-alt);height:12px;border-radius:999px;overflow:hidden;margin:10px 0 4px;">
          <div style="width:${(count / 50) * 100}%;height:100%;background:linear-gradient(90deg,#10b981,#059669);transition:width 0.3s;"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted);">
          <span>0</span><span>Tier 1: 10 Items 🎟️</span><span>Tier 2: 25 Items 🎁</span><span>Tier 3: 50 Items 🏆</span>
        </div>

        <div class="dex-grid">
          ${window.ReviveData.WASTE_DEX_50.map((item, idx) => {
            const isUnlocked = unlockedIds.includes(item.id);
            return `
              <div class="dex-card ${isUnlocked ? "unlocked" : ""}">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="dex-icon">${item.icon}</span>
                  <span style="font-size:0.7rem;color:var(--text-muted);">#${idx + 1}</span>
                </div>
                <div class="dex-name">${item.name}</div>
                <div class="dex-status">${isUnlocked ? "✓ Unlocked" : `Locked • ${item.bin}`}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    const loginBtn = document.getElementById("dexLoginBtn");
    if (loginBtn) loginBtn.addEventListener("click", () => window.ReviveApp.openOtpModal());
    const vBtn = document.getElementById("dexOpenVouchersBtn");
    if (vBtn) vBtn.addEventListener("click", () => window.ReviveApp.openVouchersDrawer());
    updateImpactStrip();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  return {
    init,
    renderWasteDex,
    updateImpactStrip
  };
})();
