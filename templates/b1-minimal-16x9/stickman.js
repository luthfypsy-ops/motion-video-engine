// Authentic B1 Minimal Line Art slender black-ink stickman SVG generator.
// Features: opaque white head, two short curved top hair tufts, close-set vertical black oval eyes,
// slender single-line torso/limbs, stationary planted feet, and expressive whole-body poses.
(function () {
  const INK = "#1c1917";

  function base(headTilt, eyes, brows, mouth, arms, extra) {
    return `
      <svg class="stickman-svg" viewBox="0 0 320 440" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="160" cy="414" rx="54" ry="8" fill="rgba(28,25,23,0.08)" />
        <path d="M160 286 L132 356 L124 410" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M160 286 L188 356 L196 410" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
        <ellipse cx="118" cy="412" rx="14" ry="6" fill="${INK}" />
        <ellipse cx="202" cy="412" rx="14" ry="6" fill="${INK}" />
        <path d="M160 170 Q157 228 160 288" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round" />
        ${arms}
        <g transform="rotate(${headTilt} 160 120)">
          <circle cx="160" cy="118" r="48" fill="#FFFFFF" stroke="${INK}" stroke-width="4.8" />
          <path d="M150 71 Q146 50 135 46" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" />
          <path d="M163 70 Q168 47 182 44" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" />
          ${brows}
          ${eyes}
          ${mouth}
        </g>
        ${extra || ""}
      </svg>
    `;
  }

  function makeStickmanSvg(pose) {
    switch (pose) {
      case "curious":
        return base(
          -7,
          `<ellipse cx="151" cy="116" rx="3.4" ry="7.2" fill="${INK}"/><ellipse cx="169" cy="116" rx="3.4" ry="7.2" fill="${INK}"/>`,
          `<path d="M141 100 Q151 94 157 101" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M163 103 L177 98" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
          `<path d="M150 139 Q160 134 170 140" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
          `<path d="M160 198 L120 226 L132 162" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="133" cy="158" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
           <path d="M160 198 L206 232 L212 272" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="212" cy="276" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`,
          `<text x="232" y="88" font-family="Comic Neue, sans-serif" font-size="70" font-weight="700" fill="#EF4444" transform="rotate(8 232 88)">?</text>`
        );
      case "idea":
        return base(
          4,
          `<ellipse cx="151" cy="115" rx="3.6" ry="7.8" fill="${INK}"/><ellipse cx="169" cy="115" rx="3.6" ry="7.8" fill="${INK}"/>`,
          `<path d="M140 96 Q150 88 158 95" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M162 95 Q170 88 180 96" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`,
          `<path d="M146 136 Q160 150 174 136" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`,
          `<path d="M160 198 L112 232 L106 272" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="105" cy="276" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
           <path d="M160 198 L216 176 L228 134" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="230" cy="129" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`,
          `<g transform="translate(226, 40)">
             <circle cx="28" cy="28" r="24" fill="#FEF08A" stroke="${INK}" stroke-width="3.8"/>
             <path d="M18 48 L38 48 M21 56 L35 56" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
             <path d="M28 -6 L28 -16 M6 8 L-2 0 M50 8 L58 0 M60 28 L70 28" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>
           </g>`
        );
      case "frustrated":
        return base(
          -5,
          `<path d="M144 114 L156 121 M176 114 L164 121" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`,
          `<path d="M142 100 L157 107" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/><path d="M178 100 L163 107" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`,
          `<path d="M148 144 Q160 130 172 144" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`,
          `<path d="M160 202 L106 184 L112 134" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="114" cy="129" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
           <path d="M160 202 L214 184 L208 134" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="206" cy="129" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`,
          `<path d="M222 86 Q230 100 222 110 Q214 100 222 86 Z" fill="#BAE6FD" stroke="${INK}" stroke-width="3"/>`
        );
      case "celebrate":
        return base(
          2,
          `<ellipse cx="151" cy="114" rx="3.6" ry="7.4" fill="${INK}"/><ellipse cx="169" cy="114" rx="3.6" ry="7.4" fill="${INK}"/>`,
          `<path d="M142 97 Q151 91 158 97" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M162 97 Q169 91 178 97" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
          `<path d="M144 134 Q160 156 176 134 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`,
          `<path d="M160 198 L108 164 L92 122" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="90" cy="118" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
           <path d="M160 198 L212 164 L228 122" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="230" cy="118" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`,
          `<path d="M72 86 L78 72 L84 86 L98 92 L84 98 L78 112 L72 98 L58 92 Z" fill="#FDE047" stroke="${INK}" stroke-width="2.6"/>
           <path d="M248 64 L253 52 L258 64 L270 69 L258 74 L253 86 L248 74 L236 69 Z" fill="#86EFAC" stroke="${INK}" stroke-width="2.6"/>`
        );
      default:
        return base(
          5,
          `<ellipse cx="151" cy="116" rx="3.4" ry="7.2" fill="${INK}"/><ellipse cx="169" cy="116" rx="3.4" ry="7.2" fill="${INK}"/>`,
          `<path d="M142 100 Q150 94 157 99" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M163 99 Q170 94 178 100" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`,
          `<path d="M146 136 Q160 148 174 136" fill="none" stroke="${INK}" stroke-width="3.7" stroke-linecap="round"/>`,
          `<path d="M160 198 L114 238 L120 278" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="120" cy="283" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>
           <path d="M160 198 L224 196 L264 166" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="269" cy="163" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`,
          ""
        );
    }
  }

  const POSES = ["curious", "idea", "explaining", "frustrated", "celebrate"];
  function pickPose(text, idx) {
    const t = (text || "").toLowerCase();
    if (/\?|tahukah|kenapa|mengapa|bagaimana/.test(t)) return "curious";
    if (/sulit|gagal|masalah|bingung|capek|jangan|bukan|manual/.test(t)) return "frustrated";
    if (/ide|cara|dengan|empat|alat|rahasia|whisper|edge|hyperframes/.test(t)) return "idea";
    if (/siap|selesai|mudah|berhasil|tayang|otomatis|gratis/.test(t)) return "celebrate";
    return POSES[idx % POSES.length];
  }

  window.__B1_STICKMAN__ = { makeStickmanSvg, pickPose };
})();
