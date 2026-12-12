/**
 * Simple flat product illustrations (SVG markup in a 400×400 box).
 * Used by tools/images.mjs to render the JPG product images.
 * These are illustrations, not photos: replace them with real product photos before running paid ads at scale.
 */
const N = '#0B1F33';   // navy outline
const D = '#2A3644';   // device body
const G = '#6B7B8B';   // mid grey
const L = '#C9D3DD';   // light grey
const I = '#CFE8FF';   // ice blue
const O = '#FF6B1A';   // signal orange
const S = '#E6ECF2';   // silver
const W = '#FFFFFF';
const R = '#D64545';   // red clamp

const st = `stroke="${N}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx = 200, cy = 345, rx = 140) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="14" fill="${N}" opacity=".08"/>`;
const flake = (x, y, r, c = W, w = 3) =>
  `<g stroke="${c}" stroke-width="${w}" stroke-linecap="round" transform="translate(${x} ${y})">` +
  [0, 60, 120].map((a) => `<line x1="0" y1="${-r}" x2="0" y2="${r}" transform="rotate(${a})"/>`).join('') + '</g>';

export const ART = {
  'electric-ice-scraper': `${shadow()}
<g transform="rotate(-30 200 210)">
  <rect x="60" y="188" width="190" height="46" rx="23" fill="${D}" ${st}/>
  <rect x="95" y="188" width="70" height="46" fill="${G}" ${st}/>
  <rect x="72" y="202" width="12" height="18" rx="3" fill="${I}"/>
  <circle cx="210" cy="211" r="9" fill="${O}"/>
  <rect x="246" y="196" width="34" height="30" fill="${G}" ${st}/>
  <circle cx="318" cy="211" r="58" fill="${I}" ${st}/>
  <g stroke="${N}" stroke-width="6" stroke-linecap="round">
    ${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M318 211 l0 -46" transform="rotate(${a} 318 211)"/>`).join('')}
  </g>
  <circle cx="318" cy="211" r="16" fill="${N}"/>
</g>`,

  'magnetic-snow-cover': `${shadow(200, 352, 165)}
<path d="M110 150 L290 150 L322 222 L78 222 Z" fill="${D}" ${st}/>
<rect x="50" y="218" width="300" height="84" rx="22" fill="${D}" ${st}/>
<rect x="70" y="292" width="48" height="44" rx="10" fill="${N}"/>
<rect x="282" y="292" width="48" height="44" rx="10" fill="${N}"/>
<rect x="66" y="238" width="54" height="22" rx="8" fill="${I}" ${st}/>
<rect x="280" y="238" width="54" height="22" rx="8" fill="${I}" ${st}/>
<rect x="150" y="262" width="100" height="18" rx="6" fill="${N}"/>
<path d="M104 138 L296 138 L330 228 L70 228 Z" fill="${S}" ${st}/>
<path d="M70 228 L54 262 L84 262 L96 228" fill="${S}" ${st}/>
<path d="M330 228 L346 262 L316 262 L304 228" fill="${S}" ${st}/>
${[110, 160, 200, 240, 290].map((x) => `<circle cx="${x}" cy="220" r="5" fill="${G}"/>`).join('')}
<path d="M112 140 Q140 112 170 132 Q200 104 232 130 Q262 110 290 140 Z" fill="${W}" ${st}/>
${flake(150, 185, 12, L)}${flake(250, 182, 10, L)}`,

  'snow-brush-ice-scraper': `${shadow()}
<g transform="rotate(-28 200 200)">
  <path d="M18 186 L52 180 L52 220 L18 214 Z" fill="${I}" ${st}/>
  <rect x="50" y="190" width="280" height="20" rx="10" fill="${G}" ${st}/>
  <rect x="62" y="184" width="80" height="32" rx="16" fill="${D}" ${st}/>
  <rect x="196" y="184" width="16" height="32" rx="4" fill="${N}"/>
  <rect x="324" y="140" width="30" height="120" rx="8" fill="${O}" ${st}/>
  <g stroke="${N}" stroke-width="4" stroke-linecap="round">
    ${Array.from({ length: 12 }, (_, k) => `<line x1="356" y1="${146 + k * 10}" x2="384" y2="${146 + k * 10}"/>`).join('')}
  </g>
</g>`,

  'de-icer-spray': `${shadow(200, 345, 90)}
<rect x="170" y="52" width="24" height="20" rx="4" fill="${N}"/>
<rect x="158" y="68" width="84" height="54" rx="12" fill="${I}" ${st}/>
<path d="M140 140 Q140 118 170 116 L230 116 Q260 118 260 140 L260 318 Q260 334 244 334 L156 334 Q140 334 140 318 Z" fill="${W}" ${st}/>
<rect x="140" y="170" width="120" height="110" fill="${N}"/>
${flake(200, 206, 18, W, 4)}
<text x="200" y="262" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="26" fill="${W}" letter-spacing="1">DE-ICER</text>
<rect x="140" y="286" width="120" height="8" fill="${O}"/>`,

  'sun-frost-shade': `${shadow(190, 342, 160)}
<path d="M50 130 Q50 104 76 104 L168 104 Q184 104 186 122 Q200 140 214 122 Q216 104 232 104 L324 104 Q350 104 350 130 L350 262 Q350 288 324 288 L76 288 Q50 288 50 262 Z" fill="${S}" ${st}/>
<g stroke="${L}" stroke-width="3">
  ${Array.from({ length: 11 }, (_, k) => `<line x1="${75 + k * 25}" y1="${k === 5 ? 140 : 112}" x2="${75 + k * 25}" y2="280"/>`).join('')}
</g>
<circle cx="318" cy="292" r="50" fill="${S}" ${st}/>
<circle cx="318" cy="292" r="34" fill="none" stroke="${L}" stroke-width="3"/>
<path d="M276 268 L360 316" stroke="${O}" stroke-width="10" stroke-linecap="round"/>`,

  'cordless-tire-inflator': `${shadow(210, 345, 150)}
<rect x="150" y="80" width="100" height="56" rx="28" fill="none" stroke="${D}" stroke-width="18"/>
<rect x="120" y="120" width="160" height="200" rx="30" fill="${D}" ${st}/>
<rect x="146" y="148" width="108" height="66" rx="8" fill="${I}" ${st}/>
<text x="192" y="198" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="44" fill="${N}">35</text>
<text x="232" y="198" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="16" fill="${N}">PSI</text>
<circle cx="160" cy="252" r="12" fill="${G}"/><circle cx="200" cy="252" r="14" fill="${O}"/><circle cx="240" cy="252" r="12" fill="${G}"/>
<path d="M280 280 C330 280 340 320 300 330 C270 338 300 360 340 350" fill="none" stroke="${N}" stroke-width="8" stroke-linecap="round"/>
<rect x="336" y="338" width="30" height="22" rx="5" fill="${O}" ${st}/>`,

  'jump-starter-air-compressor': `${shadow(200, 350, 165)}
<rect x="100" y="96" width="200" height="160" rx="22" fill="${D}" ${st}/>
<rect x="124" y="120" width="90" height="40" rx="6" fill="${I}" ${st}/>
${[0, 1, 2, 3].map((k) => `<rect x="${134 + k * 19}" y="130" width="13" height="20" rx="2" fill="${k < 3 ? N : L}"/>`).join('')}
<rect x="232" y="120" width="44" height="16" rx="4" fill="${N}"/><rect x="232" y="144" width="44" height="16" rx="4" fill="${N}"/>
<circle cx="200" cy="214" r="18" fill="${O}" ${st}/>
<path d="M140 256 C130 300 90 300 82 322" fill="none" stroke="${R}" stroke-width="8" stroke-linecap="round"/>
<path d="M260 256 C270 300 310 300 318 322" fill="none" stroke="${N}" stroke-width="8" stroke-linecap="round"/>
<g transform="translate(70 318) rotate(-12)"><rect x="-26" y="0" width="58" height="22" rx="8" fill="${R}" ${st}/><path d="M-26 22 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10" fill="none" ${st}/></g>
<g transform="translate(320 318) rotate(12)"><rect x="-30" y="0" width="58" height="22" rx="8" fill="${N}" ${st}/><path d="M-30 22 l8 10 l8 -10 l8 10 l8 -10 l8 10 l8 -10" fill="none" ${st}/></g>`,

  'window-breaker-seatbelt-cutter': `${shadow(200, 330, 120)}
<g transform="rotate(-18 200 200)">
  <path d="M96 200 L120 178 L120 222 Z" fill="${L}" ${st}/>
  <rect x="116" y="168" width="170" height="64" rx="32" fill="${O}" ${st}/>
  <path d="M232 168 L256 200 L232 200" fill="${N}" ${st}/>
  <path d="M240 186 L250 200" stroke="${S}" stroke-width="3"/>
  <rect x="150" y="190" width="60" height="20" rx="10" fill="${N}" opacity=".25"/>
  <circle cx="322" cy="200" r="28" fill="none" stroke="${G}" stroke-width="7"/>
</g>`,

  'led-road-flares': `${shadow(200, 340, 165)}
${[[200, 150], [125, 240], [275, 240]].map(([x, y]) => `
<g>
  <circle cx="${x}" cy="${y}" r="72" fill="${D}" ${st}/>
  <circle cx="${x}" cy="${y}" r="54" fill="none" stroke="${O}" stroke-width="12" stroke-dasharray="10 8"/>
  <circle cx="${x}" cy="${y}" r="30" fill="${G}" ${st}/>
  <circle cx="${x}" cy="${y}" r="10" fill="${O}"/>
</g>`).join('')}`,

  'magnetic-led-work-light': `${shadow(200, 340, 110)}
<path d="M182 70 Q182 36 200 36 Q218 36 218 70" fill="none" stroke="${G}" stroke-width="8" stroke-linecap="round"/>
<g stroke="${O}" stroke-width="5" stroke-linecap="round" opacity=".7">
  <line x1="130" y1="140" x2="100" y2="128"/><line x1="128" y1="190" x2="94" y2="190"/><line x1="130" y1="240" x2="100" y2="252"/>
  <line x1="270" y1="140" x2="300" y2="128"/><line x1="272" y1="190" x2="306" y2="190"/><line x1="270" y1="240" x2="300" y2="252"/>
</g>
<rect x="150" y="70" width="100" height="240" rx="18" fill="${D}" ${st}/>
<rect x="166" y="92" width="68" height="180" rx="8" fill="#FFF6D8" ${st}/>
${Array.from({ length: 6 }, (_, k) => `<circle cx="200" cy="${110 + k * 29}" r="8" fill="#FFE08A"/>`).join('')}
<circle cx="200" cy="292" r="8" fill="${O}"/>
<rect x="140" y="308" width="120" height="24" rx="8" fill="${G}" ${st}/>`,

  'roadside-emergency-kit': `${shadow(200, 345, 165)}
<path d="M70 300 L132 186 L194 300 Z" fill="${O}" ${st}/>
<path d="M104 286 L132 234 L160 286 Z" fill="${W}"/>
<path d="M160 140 Q160 100 200 100 Q240 100 240 140" fill="none" stroke="${D}" stroke-width="14"/>
<rect x="110" y="140" width="220" height="180" rx="26" fill="${D}" ${st}/>
<path d="M124 168 Q220 150 316 168" fill="none" stroke="${L}" stroke-width="4" stroke-dasharray="8 6"/>
<rect x="160" y="212" width="120" height="58" rx="10" fill="${O}" ${st}/>
<text x="220" y="250" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="26" fill="${N}">ROADSIDE</text>
<path d="M330 250 C370 250 370 300 340 310" fill="none" stroke="${R}" stroke-width="7" stroke-linecap="round"/>
<rect x="320" y="300" width="44" height="18" rx="6" fill="${R}" ${st}/>`,

  'digital-tire-pressure-gauge': `${shadow(200, 345, 90)}
<g transform="rotate(14 200 200)">
  <rect x="178" y="40" width="44" height="44" rx="8" fill="${G}" ${st}/>
  <circle cx="200" cy="62" r="9" fill="${N}"/>
  <rect x="160" y="80" width="80" height="250" rx="36" fill="${D}" ${st}/>
  <rect x="174" y="114" width="52" height="70" rx="6" fill="${I}" ${st}/>
  <text x="200" y="160" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="32" fill="${N}">32</text>
  <circle cx="200" cy="216" r="14" fill="${O}" ${st}/>
  <g stroke="${G}" stroke-width="3">${[250, 262, 274, 286].map((y) => `<line x1="178" y1="${y}" x2="222" y2="${y}"/>`).join('')}</g>
</g>`,

  'cordless-car-vacuum': `${shadow(200, 330, 170)}
<path d="M88 182 L30 196 L30 214 L88 228 Z" fill="${G}" ${st}/>
<path d="M246 168 C246 92 344 92 344 176 L344 236 L312 236 L312 178 C312 132 276 132 276 168 Z" fill="${D}" ${st}/>
<rect x="84" y="160" width="244" height="90" rx="40" fill="${D}" ${st}/>
<rect x="84" y="160" width="86" height="90" rx="18" fill="${I}" ${st}/>
<path d="M98 210 Q126 196 156 214" fill="none" stroke="${L}" stroke-width="4"/>
<circle cx="296" cy="122" r="9" fill="${O}"/>
<g stroke="${G}" stroke-width="4" stroke-linecap="round">${[200, 222, 244].map((x) => `<line x1="${x}" y1="182" x2="${x}" y2="228"/>`).join('')}</g>`,

  'cleaning-gel-kit': `${shadow(200, 340, 170)}
<path d="M80 220 Q72 176 112 172 Q128 140 162 160 Q196 146 212 176 Q244 186 230 220 Z" fill="#8FD0FF" ${st}/>
<rect x="76" y="208" width="168" height="120" rx="14" fill="${W}" ${st}/>
<rect x="76" y="236" width="168" height="44" fill="${N}"/>
<text x="160" y="268" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="24" fill="${W}" letter-spacing="1">CLEANING GEL</text>
${[[282, 110, 14], [326, 126, 22]].map(([x, y, r]) => `
<g transform="rotate(${r} ${x} ${y + 100})">
  <rect x="${x - 10}" y="${y + 60}" width="20" height="150" rx="10" fill="${O}" ${st}/>
  <rect x="${x - 14}" y="${y + 40}" width="28" height="24" rx="4" fill="${G}" ${st}/>
  <g stroke="${N}" stroke-width="3" stroke-linecap="round">${[-8, 0, 8].map((d) => `<line x1="${x + d}" y1="${y + 40}" x2="${x + d * 1.4}" y2="${y + 8}"/>`).join('')}</g>
</g>`).join('')}`,

  'hanging-trash-can': `${shadow(200, 345, 110)}
<path d="M150 136 L150 60 Q150 40 170 40 L230 40 Q250 40 250 60 L250 136" fill="none" stroke="${N}" stroke-width="10" stroke-linejoin="round"/>
<rect x="186" y="30" width="28" height="22" rx="5" fill="${O}" ${st}/>
<path d="M126 160 L274 160 L262 318 Q260 330 248 330 L152 330 Q140 330 138 318 Z" fill="${D}" ${st}/>
<rect x="114" y="132" width="172" height="34" rx="10" fill="${G}" ${st}/>
<rect x="174" y="140" width="52" height="10" rx="5" fill="${N}"/>
<path d="M150 200 L250 200" stroke="${G}" stroke-width="4" stroke-dasharray="8 6"/>`,

  'seat-gap-filler': `${shadow(200, 345, 150)}
${[[110, D], [250, '#B8A58C']].map(([x, c]) => `
<g transform="rotate(${x < 200 ? -6 : 6} ${x} 200)">
  <rect x="${x - 42}" y="60" width="84" height="270" rx="34" fill="${c}" ${st}/>
  <rect x="${x - 30}" y="74" width="60" height="242" rx="26" fill="none" stroke="${G}" stroke-width="3" stroke-dasharray="7 6"/>
  <rect x="${x - 14}" y="250" width="28" height="44" rx="8" fill="${W}" ${st}/>
</g>`).join('')}`,

  'memory-foam-seat-cushion': `${shadow(200, 345, 165)}
<path d="M70 120 Q70 84 106 84 L294 84 Q330 84 330 120 L330 290 Q330 322 298 322 L246 322 Q226 322 222 300 Q216 268 200 268 Q184 268 178 300 Q174 322 154 322 L102 322 Q70 322 70 290 Z" fill="${G}" ${st}/>
<path d="M100 130 Q200 110 300 130" fill="none" stroke="${L}" stroke-width="4"/>
<path d="M100 180 Q200 160 300 180" fill="none" stroke="${L}" stroke-width="4"/>
<path d="M100 230 Q150 214 180 240 M220 240 Q250 214 300 230" fill="none" stroke="${L}" stroke-width="4"/>
<rect x="176" y="96" width="48" height="14" rx="5" fill="${O}"/>`,

  'door-lock-striker-covers': `${shadow(200, 345, 150)}
${[[130, 130], [270, 130], [130, 260], [270, 260]].map(([x, y]) => `
<g>
  <rect x="${x - 56}" y="${y - 38}" width="112" height="76" rx="20" fill="${D}" ${st}/>
  <path d="M${x - 30} ${y - 12} L${x + 34} ${y - 12} L${x + 34} ${y + 12} L${x - 30} ${y + 12}" fill="none" stroke="${S}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="${x - 42}" cy="${y}" r="5" fill="${L}"/><circle cx="${x + 46}" cy="${y}" r="5" fill="${L}"/>
</g>`).join('')}`,

  'faraday-key-fob-pouch': `${shadow(200, 350, 160)}
<rect x="176" y="80" width="156" height="226" rx="18" fill="${N}" ${st}/>
<path d="M176 80 L332 80 L332 140 Q254 170 176 140 Z" fill="${G}" ${st}/>
<rect x="114" y="102" width="56" height="76" rx="20" fill="#1A1A1A" ${st}/>
<circle cx="142" cy="128" r="7" fill="${O}"/><circle cx="142" cy="152" r="7" fill="${L}"/>
<circle cx="142" cy="92" r="14" fill="none" stroke="${G}" stroke-width="6"/>
<rect x="70" y="150" width="156" height="190" rx="18" fill="${D}" ${st}/>
<path d="M70 150 L226 150 L226 196 Q148 222 70 196 Z" fill="${G}" ${st}/>
<rect x="128" y="200" width="40" height="10" rx="5" fill="${L}"/>`
};

/** Kit = its components drawn small, side by side. */
export function kitArt(components) {
  const pos = [[-6, 120, 0.56], [170, 120, 0.56], [82, -10, 0.56]];
  return components.map((slug, i) => {
    const [x, y, s] = pos[i] || pos[0];
    return `<g transform="translate(${x} ${y}) scale(${s})">${ART[slug] || ''}</g>`;
  }).reverse().join('');
}
