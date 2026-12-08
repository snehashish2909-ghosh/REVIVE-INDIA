window.ReviveCommunity = (function () {
  let checkins = [];
  let complaints = [];
  let hubFilter = { query: "", type: "All" };
  let pendingCheckinPhoto = "";

  function init() {
    checkins = [...window.ReviveData.INITIAL_CHECKINS];
    renderHome();
    renderAbout();
    renderDropoff();
    renderBlog();
    renderContact();
    initHelpDesk();
  }

  function renderHome() {
    const el = document.getElementById("view-home");
    el.innerHTML = `
      <div class="container">
        <div class="hero-section">
          <div>
            <div class="hero-pill">🇮🇳 REVIVE INDIA • DILL SE DESH TAK</div>
            <h1 id="homeHeading" class="hero-title">Scan. Prep. Bin Right. Upcycle &amp; Trade Circularly.</h1>
            <p class="hero-sub">
              India's unified eco-tech platform connecting AI waste classification, 50-item Waste Dex vouchers, voice-guided Upcycle Studio, B2B Eco Swap trading, and local Municipality cleanup action.
            </p>
            <div class="hero-cta-row">
              <button class="hero-btn-green" data-go="scanner">📷 Launch SortSmart Scanner</button>
              <button class="hero-btn-blue" data-go="upcycle">🛠️ Open Upcycle Studio</button>
              <button class="hero-btn-orange" data-go="ecoswap">🏭 Eco Swap B2B</button>
            </div>
          </div>

          <div class="hero-stats-card">
            <div class="hero-stat-box">
              <div class="hero-stat-val">50</div>
              <div class="hero-stat-lbl">Waste Dex Categories &amp; Tiered QR Vouchers</div>
            </div>
            <div class="hero-stat-box">
              <div class="hero-stat-val" style="color:#60a5fa;">Voice AI</div>
              <div class="hero-stat-lbl">Hands-Free Step-by-Step Upcycle Diagrams</div>
            </div>
            <div class="hero-stat-box">
              <div class="hero-stat-val" style="color:#fb923c;">B2B Live</div>
              <div class="hero-stat-lbl">Mandi Rates, Escrow &amp; CPCB EPR Docs</div>
            </div>
            <div class="hero-stat-box">
              <div class="hero-stat-val">1969</div>
              <div class="hero-stat-lbl">Direct Municipality &amp; Panchayat Connect</div>
            </div>
          </div>
        </div>

        <div class="pillar-grid">
          <div class="pillar-card pillar-green">
            <div>
              <span class="eyebrow-badge">GREEN • CITIZEN AI</span>
              <h3>SortSmart &amp; Waste Dex</h3>
              <p class="card-desc">Snap or upload any item for instant bin verdict, 3-second prep checklist, local municipal rules, and 10/25/50 item QR vouchers.</p>
            </div>
            <button class="btn-primary-sm" data-go="scanner">Scan Waste Now →</button>
          </div>

          <div class="pillar-card pillar-blue">
            <div>
              <span class="eyebrow-badge" style="background:#dbeafe;color:#1d4ed8;border-color:#93c5fd;">BLUE • CREATIVE DIY</span>
              <h3>Upcycle Studio</h3>
              <p class="card-desc">Turn bottles, keyboards, cardboard &amp; glass jars into planters, wall art &amp; organizers with labelled diagrams and voice-over guidance.</p>
            </div>
            <button class="btn-primary-sm" style="background:#2563eb;" data-go="upcycle">Explore Projects →</button>
          </div>

          <div class="pillar-card pillar-orange">
            <div>
              <span class="eyebrow-badge" style="background:#ffedd5;color:#c2410c;border-color:#fdba74;">ORANGE • B2B TRADE</span>
              <h3>Eco Swap / SortSmart B2B</h3>
              <p class="card-desc">OTP-verified Seller &amp; Buyer portal with AI purity grading, live mandi rates, procurement cart, escrow tracking &amp; EPR certificates.</p>
            </div>
            <button class="btn-primary-sm" style="background:#ea580c;" data-go="ecoswap">Enter B2B Portal →</button>
          </div>

          <div class="pillar-card pillar-teal">
            <div>
              <span class="eyebrow-badge">CIVIC ACTION</span>
              <h3>Drop-Offs &amp; Civic Reporting</h3>
              <p class="card-desc">Locate recycling/e-waste hubs by pin code, log community cleanup check-ins, or submit complaints directly to your Municipality or Panchayat.</p>
            </div>
            <button class="btn-primary-sm" style="background:#0d9488;" data-go="dropoff">Find Nearby Hubs →</button>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => window.ReviveApp.navigate(btn.getAttribute("data-go")));
    });
  }

  function renderAbout() {
    const el = document.getElementById("view-about");
    el.innerHTML = `
      <div class="container">
        <div class="card" style="margin-bottom:20px;">
          <span class="eyebrow-badge">ABOUT REVIVE INDIA</span>
          <h1 id="aboutHeading" class="section-title">Dill Se Desh Tak — Building India's Zero-Contamination Circular Loop</h1>
          <p style="font-size:1rem;color:var(--text-muted);max-width:820px;">
            Waste contamination happens in the 3 seconds before someone drops an item in a bin. <strong>REVIVE INDIA</strong> combines hyper-local AI sorting intelligence, hands-on DIY upcycling, civic hotspot accountability, and transparent B2B bulk scrap trading so every citizen, RWA, Panchayat, and factory can participate in a clean circular economy.
          </p>
        </div>

        <div class="pillar-grid">
          <div class="card">
            <h3>🎯 Citizens &amp; Campuses</h3>
            <p class="card-desc">Instant AI waste verdicts tuned to local municipal rules, Tricky Items mini-games, and anti-fraud verified Waste Dex vouchers.</p>
          </div>
          <div class="card">
            <h3>🛠️ Makers &amp; Students</h3>
            <p class="card-desc">Voice-guided Upcycle Studio turns everyday bottles, old keyboards, and cardboard into functional products with safety-first tutorials.</p>
          </div>
          <div class="card">
            <h3>🏭 Factories &amp; Recyclers</h3>
            <p class="card-desc">SortSmart B2B connects verified waste generators with recyclers using AI purity grading, mandi tickers, escrow tracking, and CPCB EPR manifests.</p>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== DROP-OFF DIRECTORY & CLEANUP CHECK-INS ====================
  function renderDropoff() {
    const el = document.getElementById("view-dropoff");

    el.innerHTML = `
      <div class="container">
        <div style="margin-bottom:18px;">
          <span class="eyebrow-badge">LOCALITY DIRECTORY &amp; ACTION</span>
          <h1 id="dropoffHeading" class="section-title">Drop-Off Directory &amp; Community Cleanup Check-Ins</h1>
          <p class="section-subtitle">Find recycling hubs, e-waste points, composting spots, or log dumping hotspots for coordinated local action.</p>
        </div>

        <div class="two-col-grid">
          <!-- Left: Hub Directory & Map -->
          <div class="card">
            <h2 class="card-title">📍 Drop-Off &amp; Pickup Directory</h2>
            <div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin:10px 0;">
              <input id="hubSearchInput" class="input-control" placeholder="Search city or pin code (e.g., 110020, Bengaluru, 560001)..." value="${hubFilter.query}" />
              <select id="hubTypeSelect" class="select-control" style="width:auto;">
                <option>All</option>
                <option>Recycling Hub</option>
                <option>E-Waste Point</option>
                <option>Composting Spot</option>
                <option>Scrap Pickup</option>
                <option>Cleanup Drive</option>
              </select>
            </div>
            <div id="dropoffHubsArea"></div>
          </div>

          <!-- Right: Community Cleanup Check-Ins -->
          <div class="card">
            <h2 class="card-title">🤝 Community Cleanup Check-Ins</h2>
            <p class="card-desc" style="margin-bottom:12px;">RWAs, colleges &amp; residents can log dumping hotspots with photos and track when areas get cleaned.</p>

            <form id="checkinForm" style="background:var(--surface-alt);padding:12px;border-radius:12px;display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
              <input id="chkTitle" class="input-control" required placeholder="Spot title (e.g., Bus Stop Corner Litter)" />
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <input id="chkLoc" class="input-control" required placeholder="Locality & Pin Code" />
                <input id="chkGroup" class="input-control" placeholder="RWA / College / Resident" />
              </div>
              <textarea id="chkNotes" rows="2" class="textarea-control" placeholder="Describe hotspot or cleanup drive details..."></textarea>
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <label class="btn-outline-sm" for="chkPhotoInput" style="cursor:pointer;">
                  📷 Attach Photo
                  <input type="file" id="chkPhotoInput" accept="image/*" class="sr-only" />
                </label>
                <button type="submit" class="btn-primary-sm">+ Log Hotspot / Check-In</button>
              </div>
            </form>

            <div id="checkinsList">
              ${checkins.map((c) => {
                const stCls = c.status === "Cleaned & Verified" ? "status-cleaned" : c.status === "Drive Scheduled" ? "status-scheduled" : "status-reported";
                return `
                  <div class="hub-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <strong>${c.title}</strong>
                      <span class="status-pill ${stCls}">${c.status}</span>
                    </div>
                    <div style="font-size:0.8rem;color:var(--text-muted);margin:4px 0;">
                      📍 ${c.location} • By ${c.reporter} (${c.date})
                    </div>
                    <p style="margin:4px 0 8px;font-size:0.84rem;">${c.notes}</p>
                    ${c.photo ? `<img src="${c.photo}" alt="Hotspot photo" style="width:100%;max-height:120px;object-fit:cover;border-radius:8px;margin-bottom:8px;" />` : ""}
                    ${c.status !== "Cleaned & Verified" ? `
                      <button class="btn-outline-sm" data-advance-checkin="${c.id}">✓ Mark Next Cleanup Milestone</button>
                    ` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    const renderHubsArea = () => {
      const hubsArea = document.getElementById("dropoffHubsArea");
      if (!hubsArea) return;
      const hubs = window.ReviveData.DROPOFF_HUBS.filter((h) => {
        if (hubFilter.type !== "All" && h.type !== hubFilter.type) return false;
        if (hubFilter.query) {
          const q = hubFilter.query.toLowerCase();
          return h.city.toLowerCase().includes(q) || h.pin.includes(q) || h.name.toLowerCase().includes(q) || h.accepts.toLowerCase().includes(q);
        }
        return true;
      });

      hubsArea.innerHTML = `
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:12px;margin-bottom:12px;">
          <svg viewBox="0 0 420 130" width="100%" aria-label="Recycling Hub Pin Map">
            <rect width="420" height="130" rx="10" fill="#d1fae5"/>
            <path d="M20 90 Q120 20 210 65 T400 40" stroke="#10b981" stroke-width="3" fill="none" stroke-dasharray="6,4"/>
            ${hubs.slice(0, 5).map((h, i) => {
              const x = 45 + i * 82;
              const y = 35 + ((i * 29) % 55);
              return `
                <g>
                  <circle cx="${x}" cy="${y}" r="12" fill="#059669"/>
                  <text x="${x}" y="${y + 4}" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">${i + 1}</text>
                  <text x="${x}" y="${y + 24}" fill="#064e3b" font-size="9" font-weight="bold" text-anchor="middle">${h.city}</text>
                </g>
              `;
            }).join("")}
          </svg>
        </div>

        ${hubs.length === 0 ? `<p class="card-desc">No hubs matched that pin code or city.</p>` : hubs.map((h, idx) => `
          <div class="hub-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong>${idx + 1}. ${h.name}</strong>
              <span class="tag-chip" style="background:#ecfdf5;color:#065f46;">${h.type}</span>
            </div>
            <div style="font-size:0.82rem;color:var(--text-muted);margin:4px 0;">
              📍 ${h.city} • Pin: <strong>${h.pin}</strong> • 🕒 ${h.hours}
            </div>
            <div style="font-size:0.82rem;"><strong>Accepts:</strong> ${h.accepts}</div>
            <div style="margin-top:8px;">
              <a href="tel:${h.phone}" class="btn-outline-sm" style="text-decoration:none;">📞 Call ${h.phone}</a>
            </div>
          </div>
        `).join("")}
      `;
    };

    renderHubsArea();
    document.getElementById("hubTypeSelect").value = hubFilter.type;
    document.getElementById("hubSearchInput").addEventListener("input", (e) => {
      hubFilter.query = e.target.value;
      renderHubsArea();
    });
    document.getElementById("hubTypeSelect").addEventListener("change", (e) => {
      hubFilter.type = e.target.value;
      renderHubsArea();
    });

    document.getElementById("chkPhotoInput").addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { pendingCheckinPhoto = r.result; window.ReviveApp.showToast("Hotspot photo attached!"); };
      r.readAsDataURL(f);
    });

    document.getElementById("checkinForm").addEventListener("submit", (e) => {
      e.preventDefault();
      checkins.unshift({
        id: "CHK-" + Date.now(),
        title: document.getElementById("chkTitle").value.trim(),
        location: document.getElementById("chkLoc").value.trim(),
        reporter: document.getElementById("chkGroup").value.trim() || "Local Resident",
        status: "Reported Hotspot",
        date: "Just now",
        notes: document.getElementById("chkNotes").value.trim() || "Logged for community cleanup.",
        photo: pendingCheckinPhoto
      });
      pendingCheckinPhoto = "";
      window.ReviveApp.showToast("Cleanup check-in logged!");
      renderDropoff();
    });

    el.querySelectorAll("[data-advance-checkin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = checkins.find((c) => c.id === btn.getAttribute("data-advance-checkin"));
        if (!item) return;
        item.status = item.status === "Reported Hotspot" ? "Drive Scheduled" : "Cleaned & Verified";
        window.ReviveApp.showToast(`Updated spot status to "${item.status}"!`);
        renderDropoff();
      });
    });
  }

  // ==================== BLOG, TIPS & MYTHBUSTERS ====================
  function renderBlog() {
    const el = document.getElementById("view-blog");
    el.innerHTML = `
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
          <div>
            <span class="eyebrow-badge">BLOG, TIPS &amp; TRICKY-ITEM MYTHBUSTERS</span>
            <h1 id="blogHeading" class="section-title">Why Everyday Items Fool Most Sorters</h1>
            <p class="section-subtitle">Master the science behind clean cardboard, lined coffee cups, and shredded paper.</p>
          </div>
          <button class="btn-primary" id="blogTryChallengeBtn">🎯 Play Tricky Items Challenge</button>
        </div>

        <div class="pillar-grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));">
          ${window.ReviveData.BLOG_MYTHBUSTERS.map((b) => `
            <article class="card">
              <span class="eyebrow-badge">${b.tag}</span>
              <h2 style="font-size:1.12rem;margin-bottom:8px;">${b.title}</h2>
              <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:10px;">${b.summary}</p>
              <div class="prep-section" style="margin:0;">
                <strong>💡 Quick Tip:</strong> ${b.tip}
              </div>
            </article>
          `).join("")}
        </div>
      </div>
    `;

    document.getElementById("blogTryChallengeBtn").addEventListener("click", () => {
      window.ReviveApp.navigate("scanner");
      document.querySelector('[data-scanner-tab="tricky"]').click();
    });
  }

  // ==================== CONTACT US & MUNICIPALITY/PANCHAYAT COMPLAINT FORM ====================
  function renderContact() {
    const el = document.getElementById("view-contact");
    el.innerHTML = `
      <div class="container">
        <div style="margin-bottom:18px;">
          <span class="eyebrow-badge">CIVIC GRIEVANCE &amp; SUPPORT</span>
          <h1 id="contactHeading" class="section-title">Contact Us &amp; Municipality / Panchayat Complaint Form</h1>
          <p class="section-subtitle">Report overflowing bins, missed waste collection, or illegal dumping directly with a trackable ticket ID.</p>
        </div>

        <div class="two-col-grid">
          <form class="card" id="muniComplaintForm" style="display:flex;flex-direction:column;gap:10px;">
            <h2 class="card-title">📋 File Municipality / Gram Panchayat Complaint</h2>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label class="input-label-sm" for="compName">Your Name</label>
                <input id="compName" class="input-control" required placeholder="Full Name" />
              </div>
              <div>
                <label class="input-label-sm" for="compPhone">Phone Number</label>
                <input id="compPhone" class="input-control" required placeholder="10-digit mobile" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div>
                <label class="input-label-sm" for="compBodyType">Civic Authority</label>
                <select id="compBodyType" class="select-control">
                  <option>Municipality / Nagar Nigam</option>
                  <option>Gram Panchayat</option>
                  <option>Cantonment / RWA Sanitation</option>
                </select>
              </div>
              <div>
                <label class="input-label-sm" for="compPin">Ward / Village / Pin Code</label>
                <input id="compPin" class="input-control" required placeholder="e.g., Ward 14, 110020" />
              </div>
            </div>
            <div>
              <label class="input-label-sm" for="compIssue">Complaint Category</label>
              <select id="compIssue" class="select-control">
                <option>Overflowing Public Dustbin</option>
                <option>Missed Door-to-Door Segregated Pickup</option>
                <option>Illegal Open Dumping / Burning</option>
                <option>Blocked Drain / Waterlogging Waste</option>
              </select>
            </div>
            <div>
              <label class="input-label-sm" for="compDesc">Location Landmark &amp; Details</label>
              <textarea id="compDesc" rows="3" class="textarea-control" required placeholder="Describe exact street/landmark..."></textarea>
            </div>
            <button type="submit" class="btn-primary">📨 Submit Civic Complaint</button>
          </form>

          <div style="display:flex;flex-direction:column;gap:16px;">
            <div class="card" style="background:#fef2f2;border-color:#fecaca;">
              <h2 class="card-title" style="color:#991b1b;">📞 Immediate Municipal Helpline Action</h2>
              <p class="card-desc" style="color:#7f1d1d;margin-bottom:10px;">Need urgent waste clearance or burning alert? Call your nearest municipal sanitation desk directly.</p>
              <button class="btn-municipality" id="contactOpenMuniCallBtn">📞 Open Nearby Municipality Numbers</button>
            </div>

            <div class="card">
              <h3 class="card-title">🎟️ Submitted Complaint Tickets (${complaints.length})</h3>
              ${complaints.length === 0 ? `<p class="card-desc">No complaints filed in this session yet.</p>` : complaints.map((c) => `
                <div class="hub-card">
                  <div style="display:flex;justify-content:space-between;">
                    <strong>${c.ticketId}</strong>
                    <span class="status-pill status-scheduled">${c.status}</span>
                  </div>
                  <div style="font-size:0.82rem;margin-top:4px;"><strong>${c.issue}</strong> — ${c.bodyType} (${c.pin})</div>
                </div>
              `).join("")}
            </div>

            <div class="card">
              <h3 class="card-title">✉️ REVIVE INDIA Support Desk</h3>
              <p class="card-desc">Partner RWAs, Colleges &amp; B2B EPR inquiries: <strong>connect@reviveindia.org</strong> • Swachhata Line: <strong>1969</strong></p>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("contactOpenMuniCallBtn").addEventListener("click", openCallMunicipalityModal);
    document.getElementById("muniComplaintForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const ticket = {
        ticketId: "REV-CIV-" + Math.floor(10000 + Math.random() * 89999),
        bodyType: document.getElementById("compBodyType").value,
        pin: document.getElementById("compPin").value.trim(),
        issue: document.getElementById("compIssue").value,
        status: "Dispatched to Civic Desk"
      };
      complaints.unshift(ticket);
      window.ReviveApp.showToast(`Complaint ${ticket.ticketId} registered with ${ticket.bodyType}!`);
      renderContact();
    });
  }

  function openCallMunicipalityModal() {
    const body = document.getElementById("callMunicipalityBody");
    body.innerHTML = `
      <p class="card-desc">Select your city or dial the All-India Swachhata Helpline <strong>1969</strong> securely from mobile or desktop VoIP.</p>
      ${window.ReviveData.MUNICIPAL_HELPLINES.map((m) => `
        <div class="hub-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:0;">
          <div>
            <strong>${m.city}</strong>
            <div style="font-size:0.78rem;color:var(--text-muted);">${m.desc}</div>
          </div>
          <a href="tel:${m.code}" class="btn-municipality" style="text-decoration:none;">📞 Call ${m.code}</a>
        </div>
      `).join("")}
      <button class="btn-outline" id="muniGoComplaintBtn">📋 Prefer filing a written Municipality/Panchayat form?</button>
    `;
    document.getElementById("muniGoComplaintBtn").addEventListener("click", () => {
      window.ReviveApp.closeModal("callMunicipalityModal");
      window.ReviveApp.navigate("contact");
    });
    window.ReviveApp.openModal("callMunicipalityModal");
  }

  // ==================== FLEXIBLE AI HELP DESK ====================
  function initHelpDesk() {
    const fab = document.getElementById("aiHelpFab");
    const widget = document.getElementById("aiHelpWidget");
    const closeBtn = document.getElementById("closeAiHelpBtn");
    const msgs = document.getElementById("aiHelpMessages");
    const form = document.getElementById("aiHelpForm");
    const input = document.getElementById("aiHelpInput");

    const addMsg = (who, text, actionPage) => {
      const div = document.createElement("div");
      div.className = `help-msg ${who}`;
      div.innerHTML = text;
      if (actionPage) {
        const btn = document.createElement("button");
        btn.className = "btn-primary-xs";
        btn.style.marginTop = "6px";
        btn.textContent = "Open Section →";
        btn.addEventListener("click", () => window.ReviveApp.navigate(actionPage));
        div.appendChild(document.createElement("br"));
        div.appendChild(btn);
      }
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    };

    addMsg("bot", "Namaste! 🙏 I am the <strong>REVIVE INDIA AI Guide</strong>. Ask me how to scan waste, unlock 50-item vouchers, craft in Upcycle Studio, or trade bulk waste in Eco Swap B2B!");

    const answerQuery = (q) => {
      addMsg("user", q);
      const low = q.toLowerCase();
      if (low.includes("voucher") || low.includes("otp") || low.includes("dex")) {
        addMsg("bot", "Verify your phone with OTP (Demo: <strong>123456</strong>), then scan unique physical waste items. Vouchers unlock automatically at <strong>10, 25, and 50 items</strong>!", "scanner");
      } else if (low.includes("upcycle") || low.includes("craft") || low.includes("voice")) {
        addMsg("bot", "Open <strong>Upcycle Studio</strong> (Blue section) or click <em>'Don't throw it away, upcycle it!'</em> right after scanning an item. Every tutorial has labelled diagrams and a hands-free Voice-Over guide!", "upcycle");
      } else if (low.includes("b2b") || low.includes("sell") || low.includes("swap")) {
        addMsg("bot", "In <strong>Eco Swap B2B</strong> (Orange section), switch the top toggle to <strong>Seller</strong> to upload bulk photos for AI purity grading, or <strong>Buyer</strong> to bid/add lots to cart!", "ecoswap");
      } else if (low.includes("municip") || low.includes("dump") || low.includes("complaint")) {
        addMsg("bot", "Use the red <strong>📞 Call Municipality</strong> button in the header anytime, or file a tracked Municipality/Panchayat complaint form in Contact Us.", "contact");
      } else {
        addMsg("bot", "You can explore <strong>Waste Classification</strong> (Scanner + Tricky Quiz), <strong>Upcycle Studio</strong>, <strong>Eco Swap B2B</strong>, or <strong>Drop-Off Hubs</strong> from the top menu!", "scanner");
      }
    };

    fab.addEventListener("click", () => widget.classList.toggle("hidden"));
    closeBtn.addEventListener("click", () => widget.classList.add("hidden"));

    document.querySelectorAll("[data-help-q]").forEach((chip) => {
      chip.addEventListener("click", () => answerQuery(chip.getAttribute("data-help-q")));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      input.value = "";
      answerQuery(val);
    });
  }

  return {
    init,
    openCallMunicipalityModal
  };
})();
