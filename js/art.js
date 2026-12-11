/* Hình vẽ dùng chung: mèo Mướp, cá sấu, đồ vật, biểu thức. Chỉ tạo chuỗi HTML. */
(function (root) {
  'use strict';
  const fmtTok = (t) => (t === '-' ? '−' : t);

  function muop(extra) {
    return `<svg class="muop ${extra || ''}" viewBox="0 0 200 222" aria-hidden="true">
  <ellipse cx="100" cy="214" rx="62" ry="7" fill="#2a2250" opacity=".12"/>
  <path class="m-tail" d="M140 196c34 0 50-26 36-52" fill="none" stroke="#ff9f2e" stroke-width="15" stroke-linecap="round"/>
  <path d="M54 212c-4-46 16-74 46-74s50 28 46 74z" fill="#ff9f2e"/>
  <path d="M60 170c10-4 18-2 22 4M140 170c-10-4-18-2-22 4" stroke="#e07b1a" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M78 212c-2-34 8-50 22-50s24 16 22 50z" fill="#fff1dc"/>
  <ellipse cx="78" cy="210" rx="15" ry="8" fill="#fff1dc" stroke="#e8c9a0" stroke-width="2"/>
  <ellipse class="m-paw-r" cx="124" cy="210" rx="15" ry="8" fill="#fff1dc" stroke="#e8c9a0" stroke-width="2"/>
  <path d="M40 74 48 16l42 32z" fill="#ff9f2e"/><path d="M51 62l4-30 22 19z" fill="#ffb8c4"/>
  <path d="M160 74 152 16l-42 32z" fill="#ff9f2e"/><path d="M149 62l-4-30-22 19z" fill="#ffb8c4"/>
  <ellipse cx="100" cy="90" rx="68" ry="57" fill="#ff9f2e"/>
  <path d="M33 92c4 20 18 40 44 50-30 0-48-22-44-50z" fill="#e07b1a" opacity=".35"/>
  <path d="M100 36v17M85 38l4 14M115 38l-4 14" stroke="#e07b1a" stroke-width="6" stroke-linecap="round"/>
  <path d="M34 88h15M36 101h13M166 88h-15M164 101h-13" stroke="#e07b1a" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="100" cy="114" rx="31" ry="21" fill="#fff1dc"/>
  <g class="m-eyes"><ellipse cx="73" cy="86" rx="10.5" ry="12.5" fill="#2a2250"/><circle cx="76.5" cy="81" r="4.2" fill="#fff"/><circle cx="70" cy="91" r="1.8" fill="#fff"/>
  <ellipse cx="127" cy="86" rx="10.5" ry="12.5" fill="#2a2250"/><circle cx="130.5" cy="81" r="4.2" fill="#fff"/><circle cx="124" cy="91" r="1.8" fill="#fff"/></g>
  <ellipse cx="56" cy="109" rx="9" ry="5.5" fill="#ff6b7a" opacity=".5"/><ellipse cx="144" cy="109" rx="9" ry="5.5" fill="#ff6b7a" opacity=".5"/>
  <path d="M93 103h14l-7 7.5z" fill="#ff5f73"/>
  <path class="m-smile" d="M100 111q-6 9-13 3M100 111q6 9 13 3" stroke="#2a2250" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <ellipse class="m-open" cx="100" cy="119" rx="8" ry="7" fill="#b23a48"/>
  <g class="m-arm"><path d="M144 166c14-6 22-20 22-34" stroke="#ff9f2e" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="166" cy="130" r="10" fill="#fff1dc" stroke="#e8c9a0" stroke-width="2"/></g>
</svg>`;
  }

  function croc(dir, extra) {
    return `<svg class="croc ${dir === '>' ? 'flip' : ''} ${extra || ''}" viewBox="0 0 170 112" aria-label="dấu ${dir === '>' ? 'lớn hơn' : 'bé hơn'}">
  <ellipse cx="92" cy="104" rx="64" ry="6" fill="#2a2250" opacity=".1"/>
  <g class="jaw-dn"><path d="M28 60l124 4c10 1 10 12 0 14-38 12-92 16-114 4-8-5-10-14-10-22z" fill="#62bd55"/>
  <path d="M56 64l5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8z" fill="#fff"/>
  <path d="M40 82c30 8 70 6 104-4" stroke="#3a8a33" stroke-width="3" fill="none" opacity=".5"/></g>
  <g class="jaw-up"><path d="M26 58c-2-24 18-36 42-36l84 12c10 2 10 14 0 16L38 58z" fill="#3e9b3a"/>
  <path d="M56 54l5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8z" fill="#fff"/>
  <circle cx="150" cy="38" r="3" fill="#2a6b27"/>
  <path d="M80 30h8M98 32h8M116 34h8" stroke="#2f7d2a" stroke-width="4" stroke-linecap="round"/>
  <circle cx="54" cy="26" r="15" fill="#3e9b3a"/><circle cx="56" cy="24" r="9.5" fill="#fff"/><circle cx="59" cy="24" r="5" fill="#2a2250"/><circle cx="60.5" cy="22" r="1.6" fill="#fff"/></g>
</svg>`;
  }

  /* Một đồ vật vẽ sẵn: táo, bóng bay, kẹo… */
  function obj(kind, color, cls, i) {
    const vb = kind === 'balloon' ? '0 0 100 140' : '0 0 100 100';
    return `<span class="ob ob-${kind} ${cls || ''}" style="color:${color || ''};--i:${i || 0}"><svg viewBox="${vb}"><use href="#i-${kind}"/></svg></span>`;
  }
  function objs(kind, n, color, cls, start) {
    const pal = Array.isArray(color) ? color : null;
    return Array.from({ length: n }, (_, i) => obj(kind, pal ? pal[i % pal.length] : color, cls, (start || 0) + i)).join('');
  }

  /* Biểu thức to: mỗi kí hiệu một cột để viết số nhỏ ở dưới */
  function ex(str, id, cls) {
    const t = str.split(' ');
    const cells = t.map((x, i) => {
      const blank = x === '_' || x === '?';
      return `<b class="tk ${blank ? 'bx' : ''} ${'+-<>=?'.includes(x) && x.length === 1 ? 'sym' : ''}" data-i="${i}" style="grid-column:${i + 1}">${blank ? '' : fmtTok(x)}</b>`;
    }).join('');
    return `<div class="ex ${cls || ''}" ${id ? `id="${id}"` : ''}>${cells}</div>`;
  }

  function tower(n, color, label, i) {
    const blocks = Array.from({ length: n }, (_, k) => `<i style="--k:${k}"></i>`).join('');
    return `<div class="tower" data-n="${label}" style="--c:${color};--i:${i || 0}"><div class="blocks">${blocks}</div><b>${label}</b></div>`;
  }

  function numline(from, to, id) {
    const cells = [];
    for (let v = from; v <= to; v++) cells.push(`<span class="nl-c" data-v="${v}"><i></i><b>${v}</b></span>`);
    return `<div class="nl" id="${id || 'nl'}" style="--n:${to - from + 1}"><div class="nl-cells">${cells.join('')}</div><span class="nl-tok"><em></em></span></div>`;
  }

  const icon = (name, cls) => `<svg class="ic ${cls || ''}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const mark = (ok) => `<svg class="mark pop" viewBox="0 0 100 100"><use href="#i-${ok ? 'check' : 'cross'}"/></svg>`;

  root.ART = { muop, croc, obj, objs, ex, tower, numline, icon, mark, fmtTok };
})(typeof window !== 'undefined' ? window : globalThis);
