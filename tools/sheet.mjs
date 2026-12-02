import { STYLES } from './hands.mjs';
import { writeFileSync } from 'node:fs';
const door = (svg) => `<div class="door"><span class="n">3</span><span class="k"></span><div class="mini">${svg}</div></div>`;
const cards = Object.values(STYLES).map((s) => `
  <section><h3>${s.name}</h3><p>${s.note}</p>
  <div class="row"><div class="big">${s.svg()}</div>${door(s.svg())}</div></section>`).join('');
writeFileSync(process.argv[2], `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#0F172A;color:#fff;font-family:system-ui,sans-serif;padding:24px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:22px;max-width:1100px}
section{background:#071B33;border:1px solid #234;border-radius:16px;padding:16px}
h3{margin:0 0 2px;font-size:20px;color:#FDE68A}p{margin:0 0 10px;color:#DBEAFE;font-size:14px}
.row{display:flex;gap:20px;align-items:flex-end}
.big{width:200px;transform:rotate(-8deg)}
.door{position:relative;width:170px;height:212px;border-radius:12px;background:linear-gradient(155deg,#1D4ED8,#1E3A8A);box-shadow:inset 0 0 0 2px rgba(253,230,138,.5)}
.n{position:absolute;left:0;right:0;top:44px;text-align:center;font:700 64px Georgia,serif;color:#FDE68A}
.k{position:absolute;right:24px;top:92px;width:9px;height:26px;border-radius:9px;background:linear-gradient(90deg,#92560a,#FFF6CC,#F59E0B)}
.mini{position:absolute;left:36px;top:64px;width:96px;transform:rotate(-8deg)}
svg{display:block;width:100%;height:auto}
</style><div class="grid">${cards}</div>`);
