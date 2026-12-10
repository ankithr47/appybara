/*
  Crochet characters, drawn as SVG with a shared "yarn" texture.

  Each character is a function returning:
    svg     markup for the part that peeks out above the card (viewBox 0 0 240 220;
            the card's top edge sits at y = 170)
    arms    { kind, color, spread }  little arms holding the card's top edge
    feet    { kind, color, spread }  little feet peeking out under the card
*/
(function () {
  const EYE = "#2a1c1f";
  const THREAD = "#4b2a30";
  const BLUSH = "#f2899b";

  /* ---------- shared defs: stitches, shading, fibre fuzz ---------- */
  function stitch(id, scale, rot) {
    const v = (x, y, a) =>
      `<ellipse cx="${x}" cy="${y}" rx="1.85" ry="3.15" transform="rotate(${a} ${x} ${y})"/>`;
    const hl = (x, y, a) =>
      `<path d="M${x} ${y - 2.2} l0 3.6" transform="rotate(${a} ${x} ${y})"/>`;
    return `<pattern id="${id}" width="8" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot}) scale(${scale})">
      <rect width="8" height="14" fill="rgba(70,28,30,.16)"/>
      <g fill="rgba(255,255,255,.2)" stroke="rgba(70,32,30,.2)" stroke-width=".5">
        ${v(2.3, 3.6, -28)}${v(5.7, 3.6, 28)}
        ${v(6.3, 10.6, -28)}${v(9.7, 10.6, 28)}${v(1.7, 10.6, 28)}${v(-1.7, 10.6, -28)}
      </g>
      <g stroke="rgba(255,255,255,.32)" stroke-width=".55" stroke-linecap="round" fill="none">
        ${hl(2.1, 3.4, -28)}${hl(5.9, 3.4, 28)}${hl(6.1, 10.4, -28)}${hl(1.9, 10.4, 28)}
      </g>
    </pattern>`;
  }

  const DEFS = `<svg class="yarn-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">
    <defs>
      ${stitch("st", 1, 0)}
      ${stitch("stS", 0.7, 0)}
      ${stitch("stL", 0.85, -14)}
      ${stitch("stR", 0.85, 14)}
      <radialGradient id="shade" cx=".38" cy=".3" r=".78">
        <stop offset="0" stop-color="#fff" stop-opacity=".34"/>
        <stop offset=".42" stop-color="#fff" stop-opacity="0"/>
        <stop offset=".78" stop-color="#3a1a1c" stop-opacity=".05"/>
        <stop offset="1" stop-color="#3a1a1c" stop-opacity=".3"/>
      </radialGradient>
      <linearGradient id="bead" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4a3a3e"/><stop offset="1" stop-color="#140c0e"/>
      </linearGradient>
      <filter id="yarn" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.8"/></filter>
    </defs>
  </svg>`;

  /* ---------- drawing helpers ---------- */
  // A crocheted piece: base colour + stitch texture + soft 3D shading, with fuzzy edges.
  function K(shape, color, o = {}) {
    const p = o.p || "st";
    return `<g filter="url(#yarn)"${o.cls ? ` class="${o.cls}"` : ""}>
      <${shape} fill="${color}"/>
      <${shape} fill="url(#${p})"/>
      ${o.flat ? "" : `<${shape} fill="url(#shade)"/>`}
      <${shape} fill="none" stroke="rgba(80,38,36,.22)" stroke-width="1.1"/>
    </g>`;
  }
  // Same, but for a thick strand (tentacles, tufts, stems)
  function strand(d, color, w) {
    return `<g filter="url(#yarn)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${d}" stroke="${color}" stroke-width="${w}"/>
      <path d="${d}" stroke="url(#stS)" stroke-width="${w}"/>
      <path d="${d}" stroke="rgba(255,255,255,.18)" stroke-width="${w * 0.3}" transform="translate(-${w * 0.15} -${w * 0.15})"/>
    </g>`;
  }
  const eye = (x, y, r = 6) => `<g class="eye">
      <circle cx="${x}" cy="${y}" r="${r}" fill="url(#bead)"/>
      <circle cx="${x - r * 0.32}" cy="${y - r * 0.38}" r="${r * 0.36}" fill="#fff" opacity=".92"/>
      <circle cx="${x + r * 0.34}" cy="${y + r * 0.3}" r="${r * 0.14}" fill="#fff" opacity=".55"/>
    </g>`;
  const mouth = (d, w = 2.4) =>
    `<path d="${d}" fill="none" stroke="${THREAD}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const blush = (x, y, c = BLUSH, rx = 9.5, ry = 5.5) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity=".6" filter="url(#soft)"/>`;
  const blushes = (x1, x2, y, c, rx, ry) => blush(x1, y, c, rx, ry) + blush(x2, y, c, rx, ry);
  // embroidered running stitch
  const emb = (d, color, w = 1.8, dash = "3.6 2.2") =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="round" filter="url(#yarn)"/>`;
  const sparkle = (x, y, s, c = "#f3cf7a") =>
    `<path class="twinkle" d="M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z" fill="${c}"/>`;
  const tinyHeart = (x, y, s, c) =>
    `<path d="M${x} ${y + s * 0.9} C${x - s * 1.4} ${y} ${x - s * 0.9} ${y - s * 1.1} ${x} ${y - s * 0.35} C${x + s * 0.9} ${y - s * 1.1} ${x + s * 1.4} ${y} ${x} ${y + s * 0.9}Z" fill="${c}"/>`;

  /* ---------- the characters ---------- */
  const C = {};

  C.capybara = () => {
    const fur = "#b4875c", dark = "#8a6242", snout = "#a27751";
    return {
      svg: `
        ${K(`ellipse cx="72" cy="66" rx="11" ry="8.5" transform="rotate(-20 72 66)"`, dark, { p: "stS" })}
        ${K(`ellipse cx="168" cy="66" rx="11" ry="8.5" transform="rotate(20 168 66)"`, dark, { p: "stS" })}
        ${K(`ellipse cx="120" cy="208" rx="96" ry="52"`, fur)}
        ${K(`path d="M50 104 C50 76 70 62 120 62 C170 62 190 76 190 104 L192 150 C192 178 168 192 120 192 C72 192 48 178 48 150 Z"`, fur)}
        ${K(`path d="M70 140 C70 120 88 112 120 112 C152 112 170 120 170 140 C170 162 152 172 120 172 C88 172 70 162 70 140 Z"`, snout, { p: "stS" })}
        <ellipse cx="106" cy="128" rx="3.4" ry="5" transform="rotate(-14 106 128)" fill="#3a271d"/>
        <ellipse cx="134" cy="128" rx="3.4" ry="5" transform="rotate(14 134 128)" fill="#3a271d"/>
        ${emb("M120 133 v8", "#6f4c33", 1.6, "0")}
        ${mouth("M108 146 Q114 152 120 147 Q126 152 132 146", 2.2)}
        ${eye(82, 98, 5.6)}${eye(158, 98, 5.6)}
        ${emb("M74 90 q8 -5 16 0 M150 90 q8 -5 16 0", "#8a6242", 1.6, "0")}
        ${blushes(70, 170, 124)}
        ${K(`circle cx="120" cy="48" r="17"`, "#f39a4c")}
        ${emb("M114 39 q6 -3 12 0", "#fbc58e", 1.4, "2 1.6")}
        ${K(`ellipse cx="130" cy="31" rx="10" ry="4.6" transform="rotate(-24 130 31)"`, "#79a95b", { p: "stS" })}
        <path d="M121 32 l-1 -5" stroke="#6b4a2e" stroke-width="2.4" stroke-linecap="round"/>
      `,
      arms: { kind: "nub", color: fur, spread: 66 },
      feet: { kind: "nub", color: dark, spread: 44 },
    };
  };

  C.pineapple = () => {
    const y = "#f1bf4c", g1 = "#5b9a4c", g2 = "#86bd64";
    const leaf = (bx, tx, ty, w, c) =>
      K(`path d="M${bx - w} 80 Q${(bx + tx) / 2 - w * 0.7} ${(80 + ty) / 2} ${tx} ${ty} Q${(bx + tx) / 2 + w * 0.7} ${(80 + ty) / 2} ${bx + w} 80 Z"`, c, { p: "stS" });
    let lattice = "";
    for (let i = -6; i <= 6; i++) {
      lattice += `M${120 + i * 26 - 110} 40 l180 180 M${120 + i * 26 + 110} 40 l-180 180 `;
    }
    return {
      svg: `
        <clipPath id="pine-clip"><ellipse cx="120" cy="150" rx="72" ry="84"/></clipPath>
        ${leaf(100, 70, 22, 12, g1)}${leaf(140, 172, 24, 12, g1)}
        ${leaf(110, 92, 8, 12, g2)}${leaf(130, 150, 10, 12, g2)}
        ${leaf(120, 121, -4, 13, g1)}
        ${K(`ellipse cx="120" cy="150" rx="72" ry="84"`, y)}
        <g clip-path="url(#pine-clip)">${emb(lattice, "#fde4a2", 1.7, "3.4 2.4")}</g>
        <g clip-path="url(#pine-clip)" fill="#c98f2c" opacity=".55">
          <circle cx="68" cy="160" r="1.8"/><circle cx="172" cy="160" r="1.8"/><circle cx="94" cy="186" r="1.8"/>
          <circle cx="146" cy="186" r="1.8"/><circle cx="120" cy="80" r="1.8"/><circle cx="68" cy="108" r="1.8"/><circle cx="172" cy="108" r="1.8"/>
        </g>
        ${eye(98, 124, 6)}${eye(142, 124, 6)}
        ${mouth("M110 140 Q120 149 130 140")}
        ${blushes(84, 156, 138)}
      `,
      arms: { kind: "nub", color: y, spread: 60 },
      feet: { kind: "nub", color: "#dea53b", spread: 40 },
    };
  };

  C.potato = () => {
    const p = "#d7ae78", spot = "#bf9562";
    return {
      svg: `
        ${strand("M124 56 C124 44 128 38 132 30", "#6ea553", 4.5)}
        ${K(`ellipse cx="119" cy="34" rx="9" ry="4.6" transform="rotate(28 119 34)"`, "#7fb860", { p: "stS" })}
        ${K(`ellipse cx="143" cy="30" rx="10" ry="5" transform="rotate(-24 143 30)"`, "#7fb860", { p: "stS" })}
        ${K(`path d="M60 124 C54 80 86 52 126 52 C170 54 196 86 190 130 C186 172 166 214 118 214 C70 214 64 168 60 124 Z"`, p)}
        ${K(`ellipse cx="78" cy="94" rx="5" ry="3.5" transform="rotate(-20 78 94)"`, spot, { p: "stS", flat: true })}
        ${K(`ellipse cx="164" cy="88" rx="4.5" ry="3.2"`, spot, { p: "stS", flat: true })}
        ${K(`ellipse cx="170" cy="150" rx="4" ry="3"`, spot, { p: "stS", flat: true })}
        ${K(`ellipse cx="74" cy="152" rx="4" ry="3"`, spot, { p: "stS", flat: true })}
        ${K(`ellipse cx="132" cy="70" rx="3.5" ry="2.6"`, spot, { p: "stS", flat: true })}
        ${eye(100, 114, 5.8)}${eye(142, 112, 5.8)}
        <path d="M108 128 Q121 144 134 128 Q121 133 108 128 Z" fill="#7b3a40"/>
        <path d="M114 134 Q121 140 128 134 Q121 136 114 134Z" fill="#f08a9a"/>
        ${blushes(86, 156, 128)}
      `,
      arms: { kind: "nub", color: p, spread: 58 },
      feet: { kind: "nub", color: p, spread: 40 },
    };
  };

  C.duck = () => {
    const y = "#f8da71", bill = "#f2924a";
    return {
      svg: `
        ${K(`ellipse cx="120" cy="206" rx="90" ry="54"`, y)}
        ${K(`ellipse cx="113" cy="46" rx="5.5" ry="13" transform="rotate(-22 113 46)"`, y, { p: "stS" })}
        ${K(`ellipse cx="125" cy="44" rx="5.5" ry="14" transform="rotate(14 125 44)"`, y, { p: "stS" })}
        ${K(`circle cx="120" cy="108" r="62"`, y)}
        ${K(`path d="M140 54 L156 44 L156 64 Z"`, "#f4a3b6", { p: "stS" })}
        ${K(`path d="M140 54 L124 44 L126 64 Z"`, "#f4a3b6", { p: "stS" })}
        ${K(`circle cx="140" cy="54" r="5"`, "#ee8ea4", { p: "stS" })}
        ${K(`ellipse cx="120" cy="131" rx="28" ry="13"`, bill, { p: "stS" })}
        ${mouth("M96 132 Q120 138 144 132", 2)}
        ${eye(95, 106, 6)}${eye(145, 106, 6)}
        ${blushes(82, 158, 124)}
      `,
      arms: { kind: "wing", color: y, spread: 62 },
      feet: { kind: "web", color: bill, spread: 40 },
    };
  };

  C.frog = () => {
    const f = "#8ec178", crown = "#f3cb5c";
    return {
      svg: `
        ${K(`ellipse cx="120" cy="208" rx="92" ry="54"`, f)}
        ${K(`circle cx="80" cy="82" r="25"`, f)}
        ${K(`circle cx="160" cy="82" r="25"`, f)}
        ${K(`ellipse cx="120" cy="126" rx="84" ry="54"`, f)}
        ${K(`path d="M103 80 L102 58 L111 67 L120 52 L129 67 L138 58 L137 80 Z"`, crown, { p: "stS" })}
        <circle cx="102" cy="57" r="2.6" fill="#f0889c"/><circle cx="120" cy="51" r="2.8" fill="#f0889c"/><circle cx="138" cy="57" r="2.6" fill="#f0889c"/>
        ${eye(80, 82, 8.5)}${eye(160, 82, 8.5)}
        ${mouth("M86 132 Q120 156 154 132", 2.6)}
        ${blushes(74, 166, 140)}
      `,
      arms: { kind: "nub", color: f, spread: 68 },
      feet: { kind: "nub", color: f, spread: 46 },
    };
  };

  C.avocado = () => {
    const skin = "#4f7a3b", flesh = "#cfe09c", pit = "#9a6a44";
    return {
      svg: `
        ${K(`path d="M120 28 C150 28 164 58 170 92 C176 128 202 152 202 190 C202 232 164 250 120 250 C76 250 38 232 38 190 C38 152 64 128 70 92 C76 58 90 28 120 28 Z"`, skin)}
        ${K(`path d="M120 40 C143 40 154 64 159 96 C165 132 190 154 190 190 C190 226 158 240 120 240 C82 240 50 226 50 190 C50 154 75 132 81 96 C86 64 97 40 120 40 Z"`, flesh, { p: "stS" })}
        ${K(`circle cx="120" cy="186" r="36"`, pit)}
        ${K(`ellipse cx="120" cy="28" rx="6" ry="4"`, "#6b4a2e", { p: "stS" })}
        ${eye(103, 110, 5.6)}${eye(137, 110, 5.6)}
        ${mouth("M112 124 Q120 131 128 124")}
        ${blushes(92, 148, 122, BLUSH, 8, 5)}
      `,
      arms: { kind: "nub", color: skin, spread: 70 },
      feet: { kind: "nub", color: skin, spread: 44 },
    };
  };

  C.strawberry = () => {
    const r = "#e9677a", leaf = "#68a456";
    const seeds = [
      [72, 104], [92, 86], [150, 86], [170, 104], [64, 136], [178, 136], [84, 156], [158, 158],
      [120, 162], [104, 178], [138, 178], [120, 84], [76, 120], [166, 120],
    ].map(([x, y]) => `<path d="M${x} ${y} l1.2 3.4" />`).join("");
    return {
      svg: `
        ${K(`path d="M120 216 C78 206 44 162 44 118 C44 82 78 64 120 64 C162 64 196 82 196 118 C196 162 162 206 120 216 Z"`, r)}
        <g stroke="#fde6a6" stroke-width="2.6" stroke-linecap="round" filter="url(#yarn)">${seeds}</g>
        ${K(`ellipse cx="96" cy="70" rx="20" ry="7.5" transform="rotate(18 96 70)"`, leaf, { p: "stS" })}
        ${K(`ellipse cx="144" cy="70" rx="20" ry="7.5" transform="rotate(-18 144 70)"`, leaf, { p: "stS" })}
        ${K(`ellipse cx="108" cy="78" rx="14" ry="6.5" transform="rotate(55 108 78)"`, leaf, { p: "stS" })}
        ${K(`ellipse cx="132" cy="78" rx="14" ry="6.5" transform="rotate(-55 132 78)"`, leaf, { p: "stS" })}
        ${K(`ellipse cx="120" cy="66" rx="17" ry="8"`, leaf, { p: "stS" })}
        ${strand("M120 62 C120 52 122 46 126 40", "#55894a", 6)}
        ${eye(100, 118, 6)}${eye(140, 118, 6)}
        ${mouth("M110 134 Q120 143 130 134")}
        ${blushes(87, 153, 132, "#ffb0bd")}
      `,
      arms: { kind: "nub", color: r, spread: 60 },
      feet: { kind: "nub", color: r, spread: 38 },
    };
  };

  C.turtle = () => {
    const shell = "#6d9954", rim = "#b6d38d", skin = "#a9d18e";
    return {
      svg: `
        ${K(`ellipse cx="120" cy="196" rx="110" ry="72"`, rim)}
        ${K(`ellipse cx="120" cy="194" rx="99" ry="63"`, shell)}
        ${emb("M120 150 l26 15 l0 30 l-26 15 l-26 -15 l0 -30 Z M94 165 l-30 -12 M146 165 l30 -12 M120 150 l0 -18 M64 153 l-18 22", "#a8cc82", 2, "3.4 2.2")}
        ${K(`rect x="97" y="104" width="46" height="56" rx="20"`, skin)}
        ${K(`ellipse cx="120" cy="94" rx="48" ry="44"`, skin)}
        ${eye(102, 92, 6)}${eye(138, 92, 6)}
        ${mouth("M108 110 Q120 120 132 110")}
        ${blushes(91, 149, 106)}
        <circle cx="132" cy="66" r="2.4" fill="#8fbf73"/><circle cx="108" cy="62" r="1.8" fill="#8fbf73"/>
      `,
      arms: { kind: "flipper", color: skin, spread: 80 },
      feet: { kind: "nub", color: skin, spread: 56 },
    };
  };

  C.bunny = () => {
    const w = "#f6ece3", inner = "#f3b2c0";
    return {
      svg: `
        ${K(`ellipse cx="92" cy="54" rx="16" ry="42" transform="rotate(-12 92 54)"`, w)}
        ${K(`ellipse cx="92" cy="58" rx="7.5" ry="29" transform="rotate(-12 92 58)"`, inner, { p: "stS", flat: true })}
        ${K(`ellipse cx="156" cy="62" rx="16" ry="38" transform="rotate(34 156 62)"`, w)}
        ${K(`ellipse cx="156" cy="64" rx="7.5" ry="26" transform="rotate(34 156 64)"`, inner, { p: "stS", flat: true })}
        ${K(`ellipse cx="120" cy="208" rx="88" ry="54"`, w)}
        ${K(`ellipse cx="120" cy="124" rx="66" ry="56"`, w)}
        ${eye(97, 118, 6)}${eye(143, 118, 6)}
        <path d="M113 128 Q120 123 127 128 Q120 137 113 128 Z" fill="#ec8ea2"/>
        ${mouth("M120 134 v4 M120 138 Q115 144 110 139 M120 138 Q125 144 130 139", 2)}
        ${blushes(84, 156, 136)}
      `,
      arms: { kind: "nub", color: w, spread: 60 },
      feet: { kind: "nub", color: w, spread: 42 },
    };
  };

  C.octopus = () => {
    const o = "#c6a0db", spot = "#dcc4ea";
    return {
      svg: `
        ${strand("M62 170 C40 168 26 186 36 206", o, 15)}
        ${strand("M178 170 C200 168 214 186 204 206", o, 15)}
        ${K(`path d="M46 178 C42 106 74 44 120 44 C166 44 198 106 194 178 Z"`, o)}
        ${K(`circle cx="84" cy="84" r="6.5"`, spot, { p: "stS", flat: true })}
        ${K(`circle cx="157" cy="78" r="5"`, spot, { p: "stS", flat: true })}
        ${K(`circle cx="142" cy="60" r="3.6"`, spot, { p: "stS", flat: true })}
        ${K(`circle cx="98" cy="62" r="3.2"`, spot, { p: "stS", flat: true })}
        ${eye(100, 120, 6.6)}${eye(140, 120, 6.6)}
        ${mouth("M112 136 Q120 144 128 136")}
        ${blushes(86, 154, 134)}
      `,
      arms: { kind: "tentacle", color: o, spread: 66 },
      feet: { kind: "tentacle", color: o, spread: 34 },
    };
  };

  C.willy = () => {
    const skin = "#f1c1a3", tip = "#eda09b";
    return {
      svg: `
        ${K(`rect x="78" y="70" width="84" height="180" rx="42"`, skin)}
        ${K(`path d="M70 94 C70 54 92 32 120 32 C148 32 170 54 170 94 C170 103 160 106 150 102 C138 98 102 98 90 102 C80 106 70 103 70 94 Z"`, tip)}
        ${emb("M78 100 C96 94 144 94 162 100", "#d98680", 1.6, "2.6 2")}
        ${eye(104, 132, 6)}${eye(136, 132, 6)}
        ${mouth("M113 148 Q120 154 127 148")}
        ${blushes(92, 148, 146, "#f27f94", 10, 6)}
        <path d="M150 116 q4 6 0 9 q-4 -3 0 -9Z" fill="#bfe4f5" opacity=".9"/>
        ${sparkle(58, 52, 6)}${sparkle(186, 70, 4.5)}
      `,
      arms: { kind: "nub", color: skin, spread: 46 },
      feet: { kind: "ball", color: skin, spread: 24 },
    };
  };

  C.teddy = () => {
    const t = "#c29a70", muzzle = "#ecd4b5", inner = "#e3bc93";
    return {
      svg: `
        ${K(`circle cx="70" cy="66" r="22"`, t)}${K(`circle cx="70" cy="66" r="12"`, inner, { p: "stS", flat: true })}
        ${K(`circle cx="170" cy="66" r="22"`, t)}${K(`circle cx="170" cy="66" r="12"`, inner, { p: "stS", flat: true })}
        ${K(`ellipse cx="120" cy="208" rx="92" ry="54"`, t)}
        ${K(`ellipse cx="120" cy="118" rx="68" ry="60"`, t)}
        ${K(`ellipse cx="120" cy="138" rx="30" ry="22"`, muzzle, { p: "stS" })}
        <ellipse cx="120" cy="129" rx="8.5" ry="6" fill="url(#bead)"/>
        <ellipse cx="117.5" cy="127" rx="2.6" ry="1.6" fill="#fff" opacity=".7"/>
        ${mouth("M120 135 v5 M120 140 Q114 146 109 142 M120 140 Q126 146 131 142", 2)}
        ${eye(96, 112, 6)}${eye(144, 112, 6)}
        ${blushes(84, 156, 136)}
        <g filter="url(#yarn)">${tinyHeart(150, 80, 6, "#ee8ea2")}</g>
      `,
      arms: { kind: "nub", color: t, spread: 64 },
      feet: { kind: "paw", color: t, pad: muzzle, spread: 44 },
    };
  };

  C.heart = () => {
    const h = "#e8798f";
    return {
      svg: `
        ${K(`path d="M120 214 C58 172 28 136 28 98 C28 64 54 42 82 42 C100 42 113 52 120 66 C127 52 140 42 158 42 C186 42 212 64 212 98 C212 136 182 172 120 214 Z"`, h)}
        ${eye(100, 108, 6.5)}${eye(140, 108, 6.5)}
        ${mouth("M110 124 Q120 134 130 124")}
        ${blushes(84, 156, 122, "#ffb4c1")}
        ${sparkle(34, 40, 7)}${sparkle(210, 34, 5)}${sparkle(222, 120, 4)}${sparkle(18, 132, 4)}
      `,
      arms: { kind: "nub", color: h, spread: 70 },
      feet: { kind: "nub", color: h, spread: 30 },
    };
  };

  /* ---------- arms & feet ---------- */
  function armSVG(kind, color, side) {
    const s = side === "l" ? -1 : 1;
    const flip = side === "l" ? "" : ` transform="translate(50 0) scale(-1 1)"`;
    let inner;
    if (kind === "wing") {
      inner = `<g${flip}>${K(`path d="M30 4 C14 10 8 38 20 60 C28 54 40 30 30 4 Z"`, color, { p: "stL" })}</g>`;
    } else if (kind === "flipper") {
      inner = K(`ellipse cx="25" cy="32" rx="11" ry="25" transform="rotate(${s * 38} 25 32)"`, color, { p: s < 0 ? "stL" : "stR" });
    } else if (kind === "tentacle") {
      inner = `<g${flip}>${strand("M36 3 C40 22 14 24 16 42 C17 54 30 56 31 46", color, 12)}
        <g fill="#e6d3f0"><circle cx="20" cy="44" r="1.8"/><circle cx="24" cy="51" r="1.6"/><circle cx="22" cy="35" r="1.8"/></g></g>`;
    } else {
      inner = K(`ellipse cx="25" cy="32" rx="12.5" ry="22" transform="rotate(${s * 22} 25 32)"`, color, { p: s < 0 ? "stL" : "stR" });
    }
    return `<svg class="arm arm-${side}" viewBox="0 0 50 64" aria-hidden="true">${inner}</svg>`;
  }

  function footSVG(f, side) {
    const flip = side === "l" ? "" : ` transform="translate(44 0) scale(-1 1)"`;
    let inner;
    if (f.kind === "ball") {
      inner = K(`circle cx="22" cy="20" r="18"`, f.color);
    } else if (f.kind === "web") {
      inner = `<g${flip}>${K(`path d="M8 10 C14 4 30 4 36 10 L40 24 Q34 20 30 26 Q24 20 18 26 Q12 20 6 24 Z"`, f.color, { p: "stS" })}</g>`;
    } else if (f.kind === "tentacle") {
      inner = `<g${flip}>${strand("M30 2 C30 16 8 14 10 26 C11 34 22 34 22 27", f.color, 11)}</g>`;
    } else if (f.kind === "paw") {
      inner = K(`ellipse cx="22" cy="16" rx="18" ry="13"`, f.color) +
        K(`ellipse cx="22" cy="21" rx="9" ry="6"`, f.pad, { p: "stS", flat: true });
    } else {
      inner = K(`ellipse cx="22" cy="16" rx="18" ry="13"`, f.color);
    }
    return `<svg class="foot foot-${side}" viewBox="0 0 44 40" aria-hidden="true">${inner}</svg>`;
  }

  /* ---------- public API ---------- */
  const VB_W = 240, VB_H = 220, CARD_LINE = 170;

  window.CROCHET = {
    VB_W, VB_H, CARD_LINE,
    names: Object.keys(C),
    installDefs() {
      if (!document.querySelector(".yarn-defs")) document.body.insertAdjacentHTML("afterbegin", DEFS);
    },
    build(name) {
      const c = (C[name] || C.heart)();
      return {
        svg: `<svg class="char-svg" viewBox="0 0 ${VB_W} ${VB_H}" aria-hidden="true">${c.svg}</svg>`,
        arms: c.arms ? [armSVG(c.arms.kind, c.arms.color, "l"), armSVG(c.arms.kind, c.arms.color, "r")] : [],
        armSpread: c.arms ? c.arms.spread : 0,
        feet: c.feet ? [footSVG(c.feet, "l"), footSVG(c.feet, "r")] : [],
        feetSpread: c.feet ? c.feet.spread : 0,
      };
    },
    // a little standalone crocheted heart (envelope seal, final screen)
    heart(opts = {}) {
      const face = opts.face === false ? "" :
        `${eye(100, 112, 7)}${eye(140, 112, 7)}${mouth("M110 128 Q120 138 130 128", 2.6)}${blushes(84, 156, 126, "#ffb4c1")}`;
      return `<svg class="knit-heart" viewBox="20 30 200 192" aria-hidden="true">
        ${K(`path d="M120 214 C58 172 28 136 28 98 C28 64 54 42 82 42 C100 42 113 52 120 66 C127 52 140 42 158 42 C186 42 212 64 212 98 C212 136 182 172 120 214 Z"`, opts.color || "#e8798f")}
        ${face}</svg>`;
    },
  };
})();
