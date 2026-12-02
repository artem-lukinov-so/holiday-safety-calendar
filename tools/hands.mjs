// Winter-glove "wagging finger" illustrations. Each style returns an SVG string (viewBox 0 0 120 180).
const FINGER = 'M38.5 92 L38.5 26 C38.5 12 43.5 4.5 50.5 4.5 C57.5 4.5 62.5 12 62.5 26 L62.5 92 Z';
const PALM = 'M36 86 C36 74 43 68 52 68 L89 68 C97 69.5 100 79 100 93 L100 128 C100 141 92 148 81 148 L52 148 C41 148 36 140 36 128 Z';
const MID = 'M63 70 C63 62 67 58 71.5 58 C76.5 58 80 62 80 70 L80 100 L63 100 Z';
const RING = 'M79 73 C79 66 83 62.5 87 62.5 C91.5 62.5 94 66 94 73 L94 102 L79 102 Z';
const PINKY = 'M93 80 C93 74 96 71 99 71 C102.5 71 104 74 104 80 L104 100 L93 100 Z';
const THUMB = 'M41 118 C28 118 18 108 16 96 C15 88 21 83.5 27.5 87.5 C35 93 44 99 52 103 Z';
const CUFF = 'M31 141 C31 138 33 137 36 137 L100 137 C103 137 105 138 105 141 L108 170 L28 170 Z';
const SHAPES = [PALM, MID, RING, PINKY, FINGER, THUMB];
const all = (attrs) => SHAPES.map((d) => `<path d="${d}" ${attrs}/>`).join('');

function shell(id, defs, body, extra = '') {
  return `<svg viewBox="0 0 120 182" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
  <clipPath id="hc-${id}">${SHAPES.map((d) => `<path d="${d}"/>`).join('')}</clipPath>
  <linearGradient id="sh-${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
  <radialGradient id="hl-${id}" cx=".3" cy=".1" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <filter id="ds-${id}" x="-20%" y="-10%" width="140%" height="130%"><feDropShadow dx="1.5" dy="3" stdDeviation="2.2" flood-color="#000" flood-opacity=".4"/></filter>
  ${defs}
</defs>
<g filter="url(#ds-${id})">${body}</g>
<g clip-path="url(#hc-${id})" pointer-events="none">
  <rect x="0" y="0" width="120" height="182" fill="url(#sh-${id})"/>
  <ellipse cx="46" cy="30" rx="9" ry="34" fill="url(#hl-${id})"/>
  <path d="M63 92 Q75 108 100 104 L100 150 L36 150 L36 118 Q58 120 63 92Z" fill="#000" opacity=".07"/>
</g>${extra}
</svg>`;
}

const creases = (stroke, w = 1.1) =>
  `<g fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round">
   <path d="M41 44 Q50.5 47.5 60 44"/><path d="M41 66 Q50.5 69.5 60 66"/>
   <path d="M64 86 Q71.5 94 79 86"/><path d="M80 88 Q86.5 95 93 88"/><path d="M94 90 Q98.5 96 103 90"/>
   <path d="M64 74 Q71.5 79 79 74" opacity=".7"/>
 </g>`;

export const STYLES = {
  A: {
    name: 'A · White gloves',
    note: 'Classic cartoon "no-no" glove, raised back seams, blue and gold cuff',
    svg: () => shell('A',
      `<linearGradient id="gA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#EEF2F8"/><stop offset="1" stop-color="#D5DDEA"/></linearGradient>
       <linearGradient id="cA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1E3A8A"/><stop offset=".5" stop-color="#2F55C8"/><stop offset="1" stop-color="#172B6B"/></linearGradient>`,
      `<rect x="40" y="168" width="60" height="14" fill="#14235a"/>
       <path d="${CUFF}" fill="url(#cA)" stroke="#0f1d4d" stroke-width="1.4"/>
       <path d="M31 141 L105 141" stroke="#FDE68A" stroke-width="3.2" stroke-linecap="round"/>
       <path d="M29.5 156 L106.5 156" stroke="#F59E0B" stroke-width="1.6"/>
       ${all('fill="url(#gA)" stroke="#9FABC2" stroke-width="1.7" stroke-linejoin="round"')}
       <g fill="none" stroke="#B4BFD3" stroke-width="1.6" stroke-linecap="round"><path d="M52 100 L51 134"/><path d="M68 104 L68 136"/><path d="M84 104 L84 136"/></g>
       ${creases('#B4BFD3')}
       <path d="M41 118 C30 118 21 109 18.5 98" fill="none" stroke="#B4BFD3" stroke-width="1.2" stroke-linecap="round"/>`),
  },
  B: {
    name: 'B · Knit winter gloves',
    note: 'Wool gloves with a snowflake pattern and a ribbed cuff',
    svg: () => shell('B',
      `<pattern id="pB" width="12" height="12" patternUnits="userSpaceOnUse">
         <rect width="12" height="12" fill="#27449B"/>
         <path d="M6 1.5 L8 4 L6 6.5 L4 4Z M0 7.5 L2 10 L0 12.5 M12 7.5 L10 10 L12 12.5 M6 7.5 L7.5 9.5 L6 11.5 L4.5 9.5Z" fill="#DBEAFE" opacity=".85"/>
       </pattern>
       <pattern id="kB" width="3.2" height="4" patternUnits="userSpaceOnUse"><path d="M0 0 L1.6 3 L3.2 0" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".8"/><path d="M0 1.6 L1.6 4.6 L3.2 1.6" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".8"/></pattern>
       <pattern id="rB" width="7" height="10" patternUnits="userSpaceOnUse"><rect width="3.5" height="10" fill="#FDE68A"/><rect x="3.5" width="3.5" height="10" fill="#E9C766"/></pattern>`,
      `<rect x="40" y="168" width="60" height="14" fill="#14235a"/>
       <path d="${CUFF}" fill="url(#rB)" stroke="#9a7420" stroke-width="1.3"/>
       <path d="M31 141 L105 141" stroke="#FFF3C4" stroke-width="3" stroke-linecap="round" opacity=".7"/>
       ${all('fill="url(#pB)" stroke="#16295f" stroke-width="1.7" stroke-linejoin="round"')}
       ${all('fill="url(#kB)"')}
       <path d="${FINGER}" fill="none"/>
       <path d="M38.5 26 C38.5 12 43.5 4.5 50.5 4.5 C57.5 4.5 62.5 12 62.5 26 L62.5 31 L38.5 31Z" fill="#FDE68A" stroke="#16295f" stroke-width="1.7"/>
       <path d="M38.5 31 Q50.5 34 62.5 31" fill="none" stroke="#16295f" stroke-width="1.2"/>`),
  },
  C: {
    name: 'C · Ski gloves',
    note: 'Padded navy gloves, gold reflective trim, strap at the wrist',
    svg: () => shell('C',
      `<linearGradient id="gC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33466b"/><stop offset="1" stop-color="#172036"/></linearGradient>
       <linearGradient id="sC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d98ad"/><stop offset="1" stop-color="#5d687e"/></linearGradient>`,
      `<rect x="40" y="168" width="60" height="14" fill="#101827"/>
       <path d="${CUFF}" fill="#1b2740" stroke="#0b1220" stroke-width="1.4"/>
       <path d="M31 141 L105 141" stroke="#0b1220" stroke-width="3" stroke-linecap="round"/>
       <rect x="28" y="150" width="80" height="14" rx="3" fill="url(#sC)" stroke="#3f4a60" stroke-width="1.2"/>
       <path d="M32 154 L104 154 M32 160 L104 160" stroke="#c7cfdd" stroke-width=".9" stroke-dasharray="2.4 2" opacity=".85"/>
       ${all('fill="url(#gC)" stroke="#0b1220" stroke-width="1.7" stroke-linejoin="round"')}
       <g fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"><path d="M39.5 40 L39.5 80"/><path d="M61.5 40 L61.5 80"/><path d="M44 74 Q68 80 92 72"/></g>
       <g fill="none" stroke="#6f7f9f" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="2.2 2"><path d="M45 20 L45 90"/><path d="M56 20 L56 90"/><path d="M50 108 L88 108"/></g>
       ${creases('#0b1220', 1.5)}
       <path d="M41 118 C30 118 21 109 18.5 98" fill="none" stroke="#6f7f9f" stroke-width="1.1" stroke-dasharray="2.2 2"/>
       <path d="M38.5 30 C38.5 14 43.5 6 50.5 6 C57.5 6 62.5 14 62.5 30Z" fill="#F59E0B" opacity=".9"/>`),
  },
  D: {
    name: 'D · Leather gloves',
    note: 'Warm tan leather with stitched seams and a brass buckle',
    svg: () => shell('D',
      `<linearGradient id="gD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D79B62"/><stop offset=".55" stop-color="#B07840"/><stop offset="1" stop-color="#7C4F25"/></linearGradient>
       <linearGradient id="cD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3a1c"/><stop offset=".5" stop-color="#7b5128"/><stop offset="1" stop-color="#47290f"/></linearGradient>
       <pattern id="lD" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#000" opacity=".12"/><circle cx="3.5" cy="3.5" r=".5" fill="#fff" opacity=".1"/></pattern>`,
      `<rect x="40" y="168" width="60" height="14" fill="#2f1c0a"/>
       <path d="${CUFF}" fill="url(#cD)" stroke="#2f1c0a" stroke-width="1.4"/>
       <path d="M31 141 L105 141" stroke="#E6C79A" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 2.4"/>
       <rect x="52" y="148" width="32" height="16" rx="2.5" fill="none" stroke="#FDE68A" stroke-width="2.6"/><rect x="66" y="146" width="3" height="20" fill="#F59E0B"/>
       ${all('fill="url(#gD)" stroke="#5a3a1c" stroke-width="1.7" stroke-linejoin="round"')}
       ${all('fill="url(#lD)"')}
       <g fill="none" stroke="#F1D6A9" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="2.6 2.2"><path d="M42 12 L42 88"/><path d="M59 12 L59 88"/><path d="M40 78 Q68 66 98 78"/><path d="M40 138 L98 138"/></g>
       ${creases('#6b4220', 1.3)}
       <path d="M41 118 C30 118 21 109 18.5 98" fill="none" stroke="#F1D6A9" stroke-width="1.1" stroke-dasharray="2.6 2.2"/>`),
  },
};
