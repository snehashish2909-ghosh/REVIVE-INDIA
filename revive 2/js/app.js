window.ReviveApp = (function () {
  const STORAGE_ACCOUNTS_KEY = "revive_india_phone_accounts_v1";
  const STORAGE_SESSION_PHONE = "revive_india_active_phone_v1";

  const state = {
    currentPage: "home",
    ruleProfile: "general",
    customRuleText: "",
    currentPhone: localStorage.getItem(STORAGE_SESSION_PHONE) || null,
    upcycleBonusPoints: 0,
    session: {
      scanned: 0,
      contaminationPrevented: 0,
      co2Saved: 0
    }
  };

  function loadAccounts() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_ACCOUNTS_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveAccounts(accounts) {
    localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  function getUserDex() {
    if (!state.currentPhone) return [];
    const accounts = loadAccounts();
    return accounts[state.currentPhone]?.dex || [];
  }

  function unlockDexItem(dexId) {
    if (!state.currentPhone || !dexId) return false;
    const accounts = loadAccounts();
    if (!accounts[state.currentPhone]) {
      accounts[state.currentPhone] = { phone: state.currentPhone, dex: [], createdAt: Date.now() };
    }
    if (accounts[state.currentPhone].dex.includes(dexId)) {
      return false; // Already unlocked — unique-only progress!
    }
    accounts[state.currentPhone].dex.push(dexId);
    saveAccounts(accounts);
    return true;
  }

  function getUnlockedVouchersCount() {
    const count = getUserDex().length;
    return [10, 25, 50].filter((t) => count >= t).length;
  }

  function navigate(page) {
    state.currentPage = page;

    // Theme switching: Blue for Upcycle Studio, Orange for Eco Swap B2B, Green for everything else
    document.body.classList.remove("theme-green", "theme-blue", "theme-orange");
    if (page === "upcycle") {
      document.body.classList.add("theme-blue");
    } else if (page === "ecoswap") {
      document.body.classList.add("theme-orange");
    } else {
      document.body.classList.add("theme-green");
    }

    // Toggle Views
    document.querySelectorAll(".page-view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${page}`);
    });

    // Sync Nav States
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-nav") === page);
    });

    // Close mobile drawer if open
    const drawer = document.getElementById("mobileNavDrawer");
    if (drawer) drawer.classList.add("hidden");

    if (page !== "upcycle" && window.ReviveUpcycle) {
      window.ReviveUpcycle.stopVoice();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("hidden");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  }

  function showToast(msg) {
    const box = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = msg;
    box.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
  }

  function updateWalletHeader() {
    const lbl = document.getElementById("walletBtnLabel");
    const icon = document.getElementById("walletBtnIcon");
    if (state.currentPhone) {
      const cnt = getUserDex().length;
      icon.textContent = "🎟️";
      lbl.textContent = `Vouchers (${cnt}/50)`;
    } else {
      icon.textContent = "🔐";
      lbl.textContent = "Login / Vouchers";
    }
  }

  // ==================== OTP LOGIN & 1-ACCOUNT-PER-PHONE ====================
  function openOtpModal(onVerifiedCallback) {
    const body = document.getElementById("otpModalBody");
    let step = "phone";
    let pendingPhone = "";

    const renderOtpStep = () => {
      if (step === "phone") {
        body.innerHTML = `
          <div class="anti-fraud-pill">🛡️ 1 Verified Account Per Phone Number</div>
          <p class="card-desc">Verify your mobile number via 6-digit OTP to unlock your <strong>50-Item Waste Dex</strong>, tiered QR Vouchers, and <strong>Eco Swap B2B</strong> trades.</p>
          <label class="input-label-sm" for="otpPhoneInput">Indian Mobile Number (+91)</label>
          <input id="otpPhoneInput" type="tel" maxlength="10" class="input-control" placeholder="e.g., 9876543210" value="${pendingPhone}" />
          <div style="background:var(--surface-alt);padding:10px;border-radius:10px;font-size:0.8rem;color:var(--text-muted);">
            💡 <strong>Demo Mode:</strong> Enter any 10-digit number and use OTP <code>123456</code> for instant verification.
          </div>
          <button class="btn-primary" id="sendOtpBtn">Send 6-Digit OTP →</button>
        `;
        document.getElementById("sendOtpBtn").addEventListener("click", () => {
          const val = document.getElementById("otpPhoneInput").value.replace(/\D/g, "");
          if (val.length !== 10) {
            showToast("Please enter a valid 10-digit phone number.");
            return;
          }
          pendingPhone = val;
          step = "verify";
          showToast("Demo OTP sent: 123456");
          renderOtpStep();
        });
      } else {
        body.innerHTML = `
          <p class="card-desc">Enter the 6-digit OTP sent to <strong>+91 ${pendingPhone}</strong></p>
          <label class="input-label-sm" for="otpCodeInput">6-Digit OTP (Demo Mode: 123456)</label>
          <input id="otpCodeInput" type="text" maxlength="6" class="input-control" placeholder="123456" />
          <div style="display:flex;gap:8px;">
            <button class="btn-outline" id="backOtpPhoneBtn">← Change Number</button>
            <button class="btn-primary" style="flex:1;" id="verifyOtpBtn">✓ Verify &amp; Unlock Wallet</button>
          </div>
        `;
        document.getElementById("backOtpPhoneBtn").addEventListener("click", () => {
          step = "phone";
          renderOtpStep();
        });
        document.getElementById("verifyOtpBtn").addEventListener("click", () => {
          const code = document.getElementById("otpCodeInput").value.trim();
          if (code !== "123456") {
            showToast("Invalid OTP. For Demo Mode, please enter 123456.");
            return;
          }
          const accounts = loadAccounts();
          const existed = Boolean(accounts[pendingPhone]);
          if (!existed) {
            accounts[pendingPhone] = { phone: pendingPhone, dex: [], createdAt: Date.now() };
            saveAccounts(accounts);
          }
          state.currentPhone = pendingPhone;
          localStorage.setItem(STORAGE_SESSION_PHONE, pendingPhone);
          updateWalletHeader();
          if (window.ReviveScanner) window.ReviveScanner.renderWasteDex();
          if (window.ReviveEcoSwap) window.ReviveEcoSwap.render();
          closeModal("otpLoginModal");
          showToast(existed ? `Welcome back +91 ${pendingPhone}! Existing account restored.` : `Verified +91 ${pendingPhone}! Wallet unlocked.`);
          if (typeof onVerifiedCallback === "function") {
            onVerifiedCallback();
          } else {
            openVouchersDrawer();
          }
        });
      }
    };

    renderOtpStep();
    openModal("otpLoginModal");
  }

  // ==================== TIERED VOUCHERS DRAWER ====================
  function openVouchersDrawer() {
    if (!state.currentPhone) {
      openOtpModal();
      return;
    }
    const count = getUserDex().length;
    const tiers = [
      { target: 10, title: "Tier 1: ₹100 Green Grocer / Metro Voucher", partner: "Swachh Mart & Metro Partner", code: `REV10-${state.currentPhone.slice(-4)}` },
      { target: 25, title: "Tier 2: ₹300 Zero-Waste Kit / Cafe Voucher", partner: "EcoRoast & Khadi Gramodyog", code: `REV25-${state.currentPhone.slice(-4)}` },
      { target: 50, title: "Tier 3: ₹1,000 Circular Champion Mega Reward", partner: "REVIVE INDIA National Partner Network", code: `REV50-${state.currentPhone.slice(-4)}` }
    ];

    const body = document.getElementById("vouchersDrawerBody");
    body.innerHTML = `
      <div class="card" style="background:var(--accent-soft);border-color:var(--accent-border);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <strong>Account: +91 ${state.currentPhone}</strong>
            <div style="font-size:0.8rem;color:var(--text-muted);">Progress: <strong>${count} / 50 Unique Physical Items</strong></div>
          </div>
          <button class="btn-outline-sm" id="logoutPhoneBtn">Switch / Logout</button>
        </div>
        <div style="margin-top:8px;">
          <span class="anti-fraud-pill">🛡️ Anti-Fraud Verified: Physical Object Check Active</span>
        </div>
      </div>

      ${tiers.map((t) => {
        const unlocked = count >= t.target;
        return `
          <div class="voucher-card ${unlocked ? "" : "locked"}">
            ${unlocked ? window.ReviveSVG.renderQrSvg(t.code) : `<div style="width:76px;height:76px;border-radius:8px;background:#e2e8f0;display:grid;place-items:center;font-size:1.5rem;flex-shrink:0;">🔒</div>`}
            <div style="flex:1;">
              <div style="font-size:0.72rem;font-weight:800;color:${unlocked ? "#059669" : "#64748b"};">
                ${unlocked ? `✓ UNLOCKED AT ${t.target} ITEMS` : `LOCKED • ${t.target - count} MORE UNIQUE ITEMS`}
              </div>
              <strong style="font-size:0.94rem;">${t.title}</strong>
              <div style="font-size:0.78rem;color:var(--text-muted);">${t.partner}</div>
              ${unlocked ? `
                <div style="margin-top:6px;display:flex;align-items:center;gap:8px;">
                  <code style="background:#fff;padding:3px 8px;border-radius:6px;border:1px solid #cbd5e1;font-weight:800;">${t.code}</code>
                  <button class="btn-primary-xs" data-copy-code="${t.code}">Copy Code</button>
                </div>
              ` : ""}
            </div>
          </div>
        `;
      }).join("")}
    `;

    document.getElementById("logoutPhoneBtn").addEventListener("click", () => {
      state.currentPhone = null;
      localStorage.removeItem(STORAGE_SESSION_PHONE);
      updateWalletHeader();
      if (window.ReviveScanner) window.ReviveScanner.renderWasteDex();
      if (window.ReviveEcoSwap) window.ReviveEcoSwap.render();
      closeModal("vouchersDrawer");
      showToast("Logged out of phone wallet.");
    });

    body.querySelectorAll("[data-copy-code]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.getAttribute("data-copy-code");
        navigator.clipboard?.writeText(code).catch(() => {});
        showToast(`Voucher code ${code} copied!`);
      });
    });

    openModal("vouchersDrawer");
  }

  function bootstrap() {
    // Global nav listeners
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigate(btn.getAttribute("data-nav")));
    });

    document.getElementById("mobileMenuToggle").addEventListener("click", () => {
      const drawer = document.getElementById("mobileNavDrawer");
      const expanded = !drawer.classList.contains("hidden");
      drawer.classList.toggle("hidden");
      document.getElementById("mobileMenuToggle").setAttribute("aria-expanded", String(!expanded));
    });

    document.getElementById("openWalletBtn").addEventListener("click", openVouchersDrawer);
    document.getElementById("openCallMunicipalityBtn").addEventListener("click", () => {
      window.ReviveCommunity.openCallMunicipalityModal();
    });

    // Modal/Drawer close buttons & backdrop clicks
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.getAttribute("data-close-modal")));
    });
    document.querySelectorAll(".modal-backdrop, .drawer-backdrop").forEach((bg) => {
      bg.addEventListener("click", (e) => {
        if (e.target === bg) bg.classList.add("hidden");
      });
    });

    // Init Modules
    window.ReviveScanner.init();
    window.ReviveUpcycle.init();
    window.ReviveEcoSwap.init();
    window.ReviveCommunity.init();
    updateWalletHeader();
  }

  document.addEventListener("DOMContentLoaded", bootstrap);

  return {
    state,
    navigate,
    openModal,
    closeModal,
    showToast,
    openOtpModal,
    openVouchersDrawer,
    getUserDex,
    unlockDexItem,
    getUnlockedVouchersCount
  };
})();
