window.ReviveSVG = (function () {
  function toDataUri(svg) {
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg.trim());
  }

  function getSampleImageUri(key) {
    const map = {
      pizza_box: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" rx="14" fill="#fef3c7"/><polygon points="24,78 90,34 156,78 90,110" fill="#d97706"/><polygon points="32,74 90,38 148,74 90,102" fill="#f59e0b"/><circle cx="88" cy="70" r="18" fill="#b45309" opacity="0.45"/><circle cx="105" cy="76" r="11" fill="#92400e" opacity="0.4"/><text x="90" y="122" font-size="11" font-family="sans-serif" font-weight="bold" fill="#78350f" text-anchor="middle">GREASE-STAINED BOX</text></svg>`,
      plastic_bottle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" rx="14" fill="#dbeafe"/><rect x="78" y="14" width="24" height="10" rx="3" fill="#1d4ed8"/><path d="M74 26 L106 26 L112 45 L112 106 Q112 114 102 114 L78 114 Q68 114 68 106 L68 45 Z" fill="#93c5fd" stroke="#2563eb" stroke-width="2.5"/><rect x="68" y="58" width="44" height="24" fill="#3b82f6" opacity="0.8"/><text x="90" y="74" font-size="10" font-family="sans-serif" font-weight="bold" fill="#ffffff" text-anchor="middle">PET 1</text></svg>`,
      coffee_cup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" rx="14" fill="#f1f5f9"/><path d="M58 36 L122 36 L112 110 L68 110 Z" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/><rect x="54" y="26" width="72" height="11" rx="4" fill="#334155"/><rect x="61" y="58" width="58" height="24" fill="#b45309" opacity="0.85"/><text x="90" y="74" font-size="9" font-family="sans-serif" font-weight="bold" fill="#fff" text-anchor="middle">PLASTIC LINED</text></svg>`,
      aluminum_foil: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 130"><rect width="180" height="130" rx="14" fill="#e2e8f0"/><polygon points="48,48 78,28 118,38 134,74 106,104 64,98 42,74" fill="#cbd5e1" stroke="#475569" stroke-width="2.5"/><polyline points="48,48 88,66 118,38" fill="none" stroke="#64748b" stroke-width="2"/><polyline points="88,66 106,104" fill="none" stroke="#64748b" stroke-width="2"/><text x="90" y="120" font-size="10" font-family="sans-serif" font-weight="bold" fill="#334155" text-anchor="middle">CLEAN FOIL BALL</text></svg>`
    };
    return toDataUri(map[key] || map.plastic_bottle);
  }

  function renderStepDiagram(diagramType, stepIdx, labelA, labelB) {
    const labels = [
      labelA || "Waste Base",
      labelB || "Action Zone"
    ];
    const palettes = {
      cut: { bg: "#eff6ff", main: "#2563eb", accent: "#f59e0b" },
      sort: { bg: "#ecfeff", main: "#0284c7", accent: "#10b981" },
      glue: { bg: "#eef2ff", main: "#4f46e5", accent: "#f97316" },
      finish: { bg: "#f0fdf4", main: "#16a34a", accent: "#2563eb" }
    };
    const p = palettes[diagramType] || palettes.cut;

    return `
      <svg viewBox="0 0 360 175" width="100%" style="max-width:360px;height:auto;" role="img" aria-label="Step ${stepIdx + 1} labelled diagram: ${labels[0]} and ${labels[1]}">
        <defs>
          <marker id="arrow-${stepIdx}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="${p.accent}" />
          </marker>
        </defs>
        <rect x="2" y="2" width="356" height="171" rx="14" fill="${p.bg}" stroke="#bfdbfe" stroke-width="2"/>
        <rect x="14" y="12" width="88" height="22" rx="11" fill="${p.main}"/>
        <text x="58" y="27" fill="#fff" font-size="11" font-weight="bold" text-anchor="middle" font-family="sans-serif">STEP ${stepIdx + 1} GUIDE</text>

        <!-- Primary Object Schematic -->
        <rect x="52" y="54" width="110" height="82" rx="12" fill="#ffffff" stroke="${p.main}" stroke-width="3"/>
        <line x1="52" y1="92" x2="162" y2="92" stroke="${p.accent}" stroke-width="2.5" stroke-dasharray="6,4"/>
        <circle cx="107" cy="73" r="10" fill="${p.main}" opacity="0.22"/>
        <text x="107" y="118" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle" font-family="sans-serif">${labels[0]}</text>

        <!-- Action Arrow -->
        <path d="M 172 92 L 218 92" stroke="${p.accent}" stroke-width="3" marker-end="url(#arrow-${stepIdx})"/>
        <text x="195" y="82" font-size="10" font-weight="bold" fill="${p.accent}" text-anchor="middle" font-family="sans-serif">APPLY</text>

        <!-- Target Assembly -->
        <rect x="228" y="50" width="110" height="88" rx="14" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
        <rect x="242" y="64" width="82" height="36" rx="8" fill="${p.accent}" opacity="0.25" stroke="${p.accent}" stroke-width="1.5"/>
        <text x="283" y="86" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle" font-family="sans-serif">${labels[1]}</text>
        <text x="283" y="124" font-size="10" font-weight="bold" fill="${p.main}" text-anchor="middle" font-family="sans-serif">Check Alignment ✓</text>

        <!-- Callout Line -->
        <circle cx="107" cy="92" r="4" fill="${p.accent}"/>
        <line x1="107" y1="92" x2="107" y2="154" stroke="#475569" stroke-width="1.2"/>
        <text x="107" y="164" font-size="9.5" font-weight="bold" fill="#334155" text-anchor="middle" font-family="sans-serif">Key Focus Point</text>
      </svg>
    `;
  }

  function renderQrSvg(seedText) {
    let hash = 0;
    for (let i = 0; i < seedText.length; i++) {
      hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
    }
    const cells = [];
    const size = 9;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isCorner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        const bit = isCorner || (((hash >> ((r * size + c) % 24)) ^ (r + c)) & 1);
        if (bit) {
          cells.push(`<rect x="${8 + c * 8}" y="${8 + r * 8}" width="7" height="7" rx="1" fill="#0f172a"/>`);
        }
      }
    }
    return `<svg viewBox="0 0 88 88" width="76" height="76" style="background:#fff;border-radius:8px;border:1px solid #cbd5e1;flex-shrink:0;" aria-label="Voucher QR Code">${cells.join("")}</svg>`;
  }

  return {
    getSampleImageUri,
    renderStepDiagram,
    renderQrSvg
  };
})();
