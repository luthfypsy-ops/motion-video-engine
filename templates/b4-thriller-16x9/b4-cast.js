// B4 Survival Thriller character cast SVG generator.
// Preserves B4 visual grammar: round white heads, minimal dot eyes, unclothed slim dark bodies
// with faint rim contour for night legibility, and compact rounded white cartoon gloves at wrists.
(function () {
  const HEAD_FILL = "#F7F3EA";
  const INK = "#070B12";
  const RIM = "rgba(226, 232, 240, 0.24)";
  const CORAL = "#EE695B";
  const CREAM = "#FFF3DF";

  function glove(x, y, rot) {
    return `
      <g transform="translate(${x} ${y}) rotate(${rot || 0})">
        <ellipse cx="0" cy="0" rx="11" ry="9" fill="${HEAD_FILL}" stroke="${INK}" stroke-width="3.2" />
        <ellipse cx="-8" cy="-4" rx="5.5" ry="4" fill="${HEAD_FILL}" stroke="${INK}" stroke-width="2.8" />
      </g>
    `;
  }

  function bodyBase(opts) {
    const { headTilt = 0, eyes, brows, mouth, arms, extra = "", halfShadow = false } = opts;
    return `
      <svg class="b4-svg" viewBox="0 0 380 480" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="b4-head-clip">
            <circle cx="190" cy="148" r="54" />
          </clipPath>
        </defs>
        ${extra}
        <!-- Floor shadow -->
        <ellipse cx="190" cy="434" rx="76" ry="12" fill="rgba(0,0,0,0.48)" />
        <!-- Slim dark legs with faint rim stroke for legibility against slate night -->
        <path d="M190 318 L160 380 L152 430" fill="none" stroke="${RIM}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M190 318 L220 380 L228 430" fill="none" stroke="${RIM}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M190 318 L160 380 L152 430" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M190 318 L220 380 L228 430" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Torso -->
        <path d="M190 202 L190 320" fill="none" stroke="${RIM}" stroke-width="12" stroke-linecap="round" />
        <path d="M190 202 L190 320" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round" />
        <!-- Arms & connected compact white gloves -->
        ${arms}
        <!-- Round white head -->
        <g transform="rotate(${headTilt} 190 148)">
          <circle cx="190" cy="148" r="54" fill="${HEAD_FILL}" stroke="${INK}" stroke-width="5.5" />
          ${halfShadow ? `<rect x="134" y="92" width="56" height="114" fill="rgba(9,13,22,0.78)" clip-path="url(#b4-head-clip)" />` : ""}
          ${brows || ""}
          ${eyes}
          ${mouth || ""}
        </g>
      </svg>
    `;
  }

  function makeB4Svg(pose) {
    switch (pose) {
      case "hook_shadow":
        return bodyBase({
          headTilt: -4,
          halfShadow: true,
          eyes: `<circle cx="176" cy="145" r="4.8" fill="${CREAM}"/><circle cx="206" cy="145" r="5.2" fill="${INK}"/>`,
          brows: `<path d="M196 130 L218 124" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
          mouth: `<path d="M193 172 Q204 166 213 173" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`,
          arms: `
            <path d="M190 228 L142 268 L138 310" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 228 L142 268 L138 310" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(138, 314, -15)}
            <path d="M190 228 L238 266 L246 308" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 228 L238 266 L246 308" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(246, 312, 18)}
          `,
          extra: `
            <circle cx="190" cy="148" r="110" fill="rgba(238,105,91,0.09)" />
            <circle cx="190" cy="148" r="82" fill="none" stroke="rgba(238,105,91,0.28)" stroke-width="2" stroke-dasharray="10 8" />
          `
        });

      case "window_threat":
        return bodyBase({
          headTilt: 7,
          halfShadow: false,
          eyes: `<circle cx="182" cy="144" r="4.5" fill="${INK}"/><circle cx="204" cy="144" r="4.5" fill="${INK}"/>`,
          brows: `<path d="M170 128 L186 134 M214 128 L198 134" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
          mouth: `<ellipse cx="193" cy="172" rx="7" ry="9" fill="${INK}"/>`,
          arms: `
            <path d="M190 230 L146 254 L134 218" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 230 L146 254 L134 218" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(132, 212, -25)}
            <path d="M190 230 L236 258 L250 226" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 230 L236 258 L250 226" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(252, 220, 22)}
          `,
          extra: `
            <!-- Eerie window frame & looming unseen silhouette in background -->
            <rect x="24" y="34" width="128" height="205" rx="8" fill="#132033" stroke="rgba(148,163,184,0.28)" stroke-width="3.5" />
            <path d="M24 110 L152 110 M88 34 L88 239" stroke="rgba(148,163,184,0.22)" stroke-width="3" />
            <ellipse cx="64" cy="164" rx="28" ry="30" fill="#060A11" />
            <path d="M64 194 L64 239" stroke="#060A11" stroke-width="18" />
            <circle cx="55" cy="162" r="4" fill="${CREAM}" />
            <circle cx="72" cy="162" r="4" fill="${CREAM}" />
          `
        });

      case "phone_call":
        return bodyBase({
          headTilt: -6,
          halfShadow: false,
          eyes: `<circle cx="179" cy="146" r="4.6" fill="${INK}"/><circle cx="201" cy="146" r="4.6" fill="${INK}"/>`,
          brows: `<path d="M168 131 L184 135 M212 131 L196 135" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
          mouth: `<path d="M180 172 L202 170" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`,
          arms: `
            <path d="M190 228 L130 224 L134 156" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 228 L130 224 L134 156" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="122" y="136" width="16" height="36" rx="4" fill="${CORAL}" stroke="${INK}" stroke-width="2.6" />
            ${glove(132, 156, -10)}
            <path d="M190 228 L234 268 L242 308" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 228 L234 268 L242 308" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(242, 312, 14)}
          `,
          extra: `
            <path d="M106 132 Q94 150 106 168" fill="none" stroke="rgba(238,105,91,0.75)" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M92 122 Q74 150 92 178" fill="none" stroke="rgba(238,105,91,0.4)" stroke-width="3" stroke-linecap="round"/>
          `
        });

      case "clock_countdown":
        return bodyBase({
          headTilt: 5,
          halfShadow: true,
          eyes: `<circle cx="177" cy="144" r="4.8" fill="${CREAM}"/><circle cx="203" cy="144" r="4.8" fill="${INK}"/>`,
          brows: `<path d="M194 128 L216 122" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
          mouth: `<path d="M182 172 Q194 164 206 172" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`,
          arms: `
            <path d="M190 228 L142 266 L138 308" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 228 L142 266 L138 308" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(138, 312, -12)}
            <path d="M190 228 L244 198 L266 154" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 228 L244 198 L266 154" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(268, 150, 28)}
          `,
          extra: `
            <g transform="translate(278, 52)">
              <circle cx="38" cy="38" r="34" fill="#131B26" stroke="${CORAL}" stroke-width="4.5" />
              <path d="M38 38 L38 18 M38 38 L54 46" stroke="${CREAM}" stroke-width="4" stroke-linecap="round" />
              <circle cx="38" cy="38" r="4" fill="${CORAL}" />
            </g>
          `
        });

      default: // "rule_stop"
        return bodyBase({
          headTilt: -2,
          halfShadow: false,
          eyes: `<circle cx="179" cy="145" r="4.8" fill="${INK}"/><circle cx="201" cy="145" r="4.8" fill="${INK}"/>`,
          brows: `<path d="M168 128 L186 132 M212 128 L194 132" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>`,
          mouth: `<path d="M180 172 L200 172" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
          arms: `
            <path d="M190 228 L142 264 L138 308" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 228 L142 264 L138 308" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(138, 312, -10)}
            <path d="M190 228 L244 218 L272 178" fill="none" stroke="${RIM}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M190 228 L244 218 L272 178" fill="none" stroke="${INK}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${glove(274, 174, 5)}
          `,
          extra: `
            <polygon points="190,0 75,440 305,440" fill="rgba(255,243,223,0.045)" />
          `
        });
    }
  }

  const POSES = ["hook_shadow", "rule_stop", "window_threat", "phone_call", "clock_countdown"];
  function pickB4Pose(text, idx) {
    const t = (text || "").toLowerCase();
    if (/telepon|dering|panggilan|call|suara|bisik|jawab|halo/.test(t)) return "phone_call";
    if (/jam|waktu|detik|menit|malam|tengah malam|hitung|3 am|03/.test(t)) return "clock_countdown";
    if (/jendela|pintu|bayangan|gelap|mata|berdiri|lihat|luar|ketuk/.test(t)) return "window_threat";
    if (/jangan|aturan|rule|tutup|kunci|diam|berhenti|lari|wajib/.test(t)) return "rule_stop";
    if (idx === 0) return "hook_shadow";
    return POSES[idx % POSES.length];
  }

  // Split headline into cream setup words and coral payoff words for B4 impact typography
  function splitHookHeadline(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (words.length <= 2) return { setup: "", payoff: words.join(" ") };
    const payoffCount = words.length >= 7 ? 3 : 2;
    return {
      setup: words.slice(0, words.length - payoffCount).join(" "),
      payoff: words.slice(words.length - payoffCount).join(" ")
    };
  }

  window.__B4_CAST__ = { makeB4Svg, pickB4Pose, splitHookHeadline };
})();
