window.ReviveUpcycle = (function () {
  let selectedCategory = "all";
  let scannedHighlightName = "";
  let activeProject = null;
  let activeStepIdx = 0;
  let uploadedCreations = [];
  let isSpeaking = false;

  function init() {
    render();
  }

  function openWithWasteItem(categoryKey, itemName) {
    selectedCategory = categoryKey || "all";
    scannedHighlightName = itemName || "";
    activeProject = null;
    stopVoice();
    render();
  }

  function speakText(text) {
    stopVoice();
    if (!("speechSynthesis" in window)) {
      window.ReviveApp.showToast("Voice-over audio is not supported in this browser, follow the highlighted step text.");
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    utter.pitch = 1.05;
    utter.lang = "en-IN";
    isSpeaking = true;
    utter.onend = () => {
      isSpeaking = false;
      updateVoiceStatus("Ready");
    };
    utter.onerror = () => {
      isSpeaking = false;
      updateVoiceStatus("Ready");
    };
    window.speechSynthesis.speak(utter);
    updateVoiceStatus("Speaking step aloud...");
  }

  function stopVoice() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    isSpeaking = false;
  }

  function updateVoiceStatus(msg) {
    const el = document.getElementById("voiceStatusLabel");
    if (el) el.textContent = msg;
  }

  function render() {
    const root = document.getElementById("view-upcycle");
    if (!root) return;

    if (activeProject) {
      renderTutorialPage(root);
      return;
    }

    const catalog = window.ReviveData.UPCYCLE_CATALOG;
    const filteredCats = selectedCategory === "all"
      ? catalog
      : catalog.filter((c) => c.categoryKey === selectedCategory);

    root.innerHTML = `
      <div class="container">
        <div class="upcycle-hero">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;">
            <div>
              <div class="eyebrow-badge" style="background:rgba(255,255,255,0.18);color:#fff;border-color:rgba(255,255,255,0.35);">🛠️ UPCYCLE STUDIO • BLUE CREATIVE ZONE</div>
              <h1 id="upcycleHeading" class="section-title" style="color:#fff;">Turn Waste Into Something Useful</h1>
              <p style="margin:0;color:#dbeafe;max-width:650px;">
                Every project includes an equipment &amp; tools list, labelled step-by-step diagrams, hands-free voice guidance, and bonus reward points when you share your creation!
              </p>
            </div>
            <div style="background:rgba(15,23,42,0.35);padding:12px 16px;border-radius:14px;text-align:right;">
              <div style="font-size:0.76rem;color:#bfdbfe;">YOUR UPCYCLE BONUS</div>
              <div style="font-size:1.35rem;font-weight:800;">⭐ ${window.ReviveApp.state.upcycleBonusPoints} Eco Points</div>
            </div>
          </div>
          ${scannedHighlightName ? `
            <div style="margin-top:14px;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.3);padding:10px 14px;border-radius:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span>✨ Showing creative projects for your scanned item: <strong>${scannedHighlightName}</strong></span>
              <button class="voice-btn" id="clearUpcycleFilterBtn">Show All Waste Materials</button>
            </div>
          ` : ""}
        </div>

        <div class="upcycle-filter-bar" role="tablist" aria-label="Filter by waste material">
          <button class="filter-pill ${selectedCategory === "all" ? "active" : ""}" data-upcat="all">All Materials</button>
          ${catalog.map((c) => `
            <button class="filter-pill ${selectedCategory === c.categoryKey ? "active" : ""}" data-upcat="${c.categoryKey}">${c.categoryLabel}</button>
          `).join("")}
        </div>

        ${filteredCats.map((cat) => `
          <div style="margin-bottom:24px;">
            <h2 style="font-size:1.2rem;margin-bottom:12px;color:#1e3a8a;">📦 ${cat.categoryLabel}</h2>
            <div class="projects-grid">
              ${cat.projects.map((proj) => `
                <article class="project-card">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                      <span class="diff-badge diff-${proj.difficulty}">${proj.difficulty}</span>
                      <span class="tag-chip" style="background:#eff6ff;color:#1d4ed8;">⏱️ ${proj.time}</span>
                    </div>
                    <h3 style="margin-bottom:6px;font-size:1.1rem;">${proj.title}</h3>
                    <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:8px;">
                      <strong>Materials &amp; Tools Needed:</strong>
                      <ul style="margin:4px 0 0 18px;padding:0;">
                        ${proj.materials.map((m) => `<li>${m}</li>`).join("")}
                      </ul>
                    </div>
                  </div>
                  <button class="btn-primary" data-open-project="${proj.id}">
                    📖 Open Step-by-Step Tutorial (${proj.steps.length} Steps)
                  </button>
                </article>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;

    root.querySelectorAll("[data-upcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedCategory = btn.getAttribute("data-upcat");
        scannedHighlightName = "";
        render();
      });
    });

    const clr = document.getElementById("clearUpcycleFilterBtn");
    if (clr) clr.addEventListener("click", () => openWithWasteItem("all", ""));

    root.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-open-project");
        for (const cat of catalog) {
          const found = cat.projects.find((p) => p.id === pid);
          if (found) {
            activeProject = found;
            activeStepIdx = 0;
            render();
            break;
          }
        }
      });
    });
  }

  function renderTutorialPage(root) {
    const proj = activeProject;
    const step = proj.steps[activeStepIdx];

    root.innerHTML = `
      <div class="container">
        <div style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <button class="btn-outline-sm" id="backToUpcycleListBtn">← Back to Upcycle Projects</button>
          <span class="tag-chip" style="background:#dbeafe;color:#1e40af;">${proj.difficulty} • ⏱️ ${proj.time}</span>
        </div>

        <div class="voice-guide-bar">
          <div>
            <div style="font-size:0.74rem;font-weight:800;letter-spacing:0.06em;opacity:0.9;">🔊 HANDS-FREE VOICE-OVER GUIDE</div>
            <div style="font-weight:700;" id="voiceStatusLabel">Step ${activeStepIdx + 1} of ${proj.steps.length} — Tap Play to listen while crafting</div>
          </div>
          <div class="voice-controls">
            <button class="voice-btn" id="voicePrevBtn">⏮ Previous</button>
            <button class="voice-btn" id="voicePlayBtn">▶️ Play Step</button>
            <button class="voice-btn" id="voiceReplayBtn">🔁 Replay</button>
            <button class="voice-btn" id="voiceNextBtn">Next ⏭</button>
          </div>
        </div>

        <div class="tutorial-layout">
          <!-- Left column: Tools, Safety & Show Us Your Creation -->
          <div style="display:flex;flex-direction:column;gap:16px;">
            <div class="card">
              <h1 style="font-size:1.4rem;margin-bottom:8px;color:#1e3a8a;">${proj.title}</h1>
              <h3 style="font-size:0.95rem;margin-bottom:6px;">🧰 Equipment, Materials &amp; Tools</h3>
              <ul style="margin:0 0 12px 18px;padding:0;font-size:0.88rem;">
                ${proj.materials.map((m) => `<li>${m}</li>`).join("")}
              </ul>
              <div class="safety-box">
                <strong>⚠️ Safety Tip:</strong> ${proj.safety}
              </div>
            </div>

            <div class="card" style="border-color:#93c5fd;background:linear-gradient(180deg,#eff6ff 0%,#ffffff 100%);">
              <h3 style="font-size:1rem;color:#1e3a8a;">📸 Show Us Your Creation (+50 Bonus Points!)</h3>
              <p class="card-desc" style="margin-bottom:10px;">Finished crafting? Upload a photo of your upcycled creation to earn bonus eco-points!</p>
              <label class="btn-primary-sm" for="creationUploadInput" style="cursor:pointer;">
                📤 Upload Finished Photo
                <input type="file" id="creationUploadInput" accept="image/*" class="sr-only" />
              </label>
              <div id="creationsPreviewList" style="margin-top:12px;display:grid;gap:8px;">
                ${uploadedCreations.map((c) => `
                  <div style="display:flex;align-items:center;gap:10px;background:#fff;padding:8px;border-radius:10px;border:1px solid #bfdbfe;">
                    <img src="${c.url}" alt="Upcycled creation" style="width:52px;height:52px;object-fit:cover;border-radius:8px;" />
                    <div>
                      <strong style="font-size:0.84rem;">${c.title}</strong>
                      <div style="font-size:0.75rem;color:#16a34a;font-weight:700;">✓ +50 Eco Points Awarded!</div>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>

          <!-- Right column: Active Step Card + Labelled Diagram -->
          <div class="card" style="border-color:#93c5fd;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span class="eyebrow-badge" style="margin:0;">STEP ${activeStepIdx + 1} OF ${proj.steps.length}</span>
              <div style="display:flex;gap:5px;">
                ${proj.steps.map((_, idx) => `
                  <button class="chip-btn" style="${idx === activeStepIdx ? "background:#2563eb;color:#fff;border-color:#2563eb;" : ""}" data-jump-step="${idx}">${idx + 1}</button>
                `).join("")}
              </div>
            </div>

            <h2 style="font-size:1.25rem;margin-bottom:10px;">${step.title}</h2>
            <div class="step-diagram-box">
              ${window.ReviveSVG.renderStepDiagram(step.diagram, activeStepIdx, step.a, step.b)}
            </div>
            <p style="font-size:1rem;line-height:1.6;background:var(--surface-alt);padding:14px;border-radius:12px;margin-bottom:14px;">
              ${step.text}
            </p>

            <div style="display:flex;justify-content:space-between;gap:10px;">
              <button class="btn-outline" id="stepPrevBtn" ${activeStepIdx === 0 ? "disabled" : ""}>← Previous Step</button>
              <button class="btn-primary" id="stepNextBtn">
                ${activeStepIdx === proj.steps.length - 1 ? "🎉 Finish & Replay Step 1" : "Next Step →"}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("backToUpcycleListBtn").addEventListener("click", () => {
      stopVoice();
      activeProject = null;
      render();
    });

    const goPrev = () => {
      if (activeStepIdx > 0) {
        activeStepIdx -= 1;
        render();
        speakText(activeProject.steps[activeStepIdx].voice);
      }
    };
    const goNext = () => {
      if (activeStepIdx < proj.steps.length - 1) {
        activeStepIdx += 1;
      } else {
        activeStepIdx = 0;
      }
      render();
      speakText(activeProject.steps[activeStepIdx].voice);
    };

    document.getElementById("voicePlayBtn").addEventListener("click", () => speakText(step.voice));
    document.getElementById("voiceReplayBtn").addEventListener("click", () => speakText(step.voice));
    document.getElementById("voicePrevBtn").addEventListener("click", goPrev);
    document.getElementById("voiceNextBtn").addEventListener("click", goNext);
    document.getElementById("stepPrevBtn").addEventListener("click", goPrev);
    document.getElementById("stepNextBtn").addEventListener("click", goNext);

    root.querySelectorAll("[data-jump-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeStepIdx = Number(btn.getAttribute("data-jump-step"));
        render();
      });
    });

    document.getElementById("creationUploadInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedCreations.unshift({ url: reader.result, title: proj.title });
        window.ReviveApp.state.upcycleBonusPoints += 50;
        window.ReviveApp.showToast("🎉 Creation uploaded! +50 Bonus Eco Points added!");
        render();
      };
      reader.readAsDataURL(file);
    });
  }

  return {
    init,
    openWithWasteItem,
    stopVoice
  };
})();
