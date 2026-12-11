/* Nội dung + logic chấm bài. Dùng chung cho trình duyệt và script tạo âm thanh (Node). */
(function (root) {
  'use strict';

  const WORDS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
  const MAXN = 10;

  /* Chữ hiển thị: đổi dấu trừ ASCII thành dấu trừ toán học */
  function fmt(t) {
    return String(t).replace(/ - /g, ' − ').replace(/^- /, '− ');
  }

  /* Chữ để đọc: số và kí hiệu thành lời */
  function speak(t) {
    return String(t)
      .replace(/ \? /g, ' chấm chấm ')
      .replace(/_+|□|\.{3,}|…/g, ' mấy ')
      .replace(/\s+[−-]\s+/g, ' trừ ')
      .replace(/\s*\+\s*/g, ' cộng ')
      .replace(/\s*<\s*/g, ' bé hơn ')
      .replace(/\s*>\s*/g, ' lớn hơn ')
      .replace(/\s*=\s*/g, ' bằng ')
      .replace(/\d+/g, (d) => (+d <= MAXN ? WORDS[+d] : d))
      .replace(/\s+([,.!?:])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ---------- Tính toán biểu thức ---------- */
  const isCmp = (t) => t === '<' || t === '>' || t === '=';
  const isOp = (t) => t === '+' || t === '-';

  function evalSide(tok) {
    let v = +tok[0];
    if (Number.isNaN(v) || v < 0 || v > MAXN) return NaN;
    for (let i = 1; i < tok.length; i += 2) {
      const n = +tok[i + 1];
      v = tok[i] === '+' ? v + n : v - n;
      if (v < 0 || v > MAXN) return NaN;
    }
    return v;
  }

  function split(tokens) {
    const sides = [], cmps = [];
    let cur = [];
    tokens.forEach((t) => {
      if (isCmp(t) || t === '?') { sides.push(cur); cmps.push(t); cur = []; } else cur.push(t);
    });
    sides.push(cur);
    return { sides, cmps };
  }

  function rel(a, c, b) {
    if (Number.isNaN(a) || Number.isNaN(b)) return false;
    return c === '<' ? a < b : c === '>' ? a > b : a === b;
  }

  function truth(tokens) {
    const { sides, cmps } = split(tokens);
    const v = sides.map(evalSide);
    return cmps.every((c, i) => rel(v[i], c, v[i + 1]));
  }

  const toks = (e) => e.split(' ');
  const blanks = (e) => toks(e).filter((t) => t === '_').length;

  function sub(e, vals) {
    let k = 0;
    return toks(e).map((t) => (t === '_' ? String(vals[k++]) : t));
  }

  function solutions(q) {
    const n = blanks(q.e);
    const out = [];
    if (n === 1) {
      for (let v = 0; v <= MAXN; v++) if (truth(sub(q.e, [v]))) out.push([v]);
    } else if (n === 3) {
      for (let a = 0; a <= MAXN; a++) for (let b = a + 1; b <= MAXN; b++) for (let c = b + 1; c <= MAXN; c++) {
        if (truth(sub(q.e, [a, b, c]))) out.push([a, b, c]);
      }
    }
    return out;
  }

  function signOf(e) {
    const { sides } = split(toks(e));
    const l = evalSide(sides[0]), r = evalSide(sides[1]);
    return l > r ? '>' : l < r ? '<' : '=';
  }

  const sorted = (q) => q.nums.slice().sort((a, b) => (q.ord === 'asc' ? a - b : b - a));
  const eqResult = (q) => (q.a[1] === '+' ? q.a[0] + q.a[2] : q.a[0] - q.a[2]);

  /* ---------- Chấm bài ---------- */
  function grade(q, ans) {
    if (ans == null) return false;
    switch (q.k) {
      case 'mcq': return ans === q.a;
      case 'sign': return ans[0] === signOf(q.e);
      case 'sort': return ans.join(',') === sorted(q).join(',');
      case 'multi': {
        const ok = solutions(q).map((s) => s[0]);
        return ans.slice().sort((a, b) => a - b).join(',') === ok.join(',');
      }
      case 'fill': {
        if (ans.some((v) => v === null || v === undefined)) return false;
        if (q.distinct && new Set(ans).size !== ans.length) return false;
        return truth(sub(q.e, ans));
      }
      case 'eq': {
        const [a, op, b, r] = ans;
        if ([a, op, b, r].some((v) => v === null || v === undefined)) return false;
        if (op !== q.a[1] || r !== eqResult(q)) return false;
        const same = a === q.a[0] && b === q.a[2];
        const swapped = op === '+' && a === q.a[2] && b === q.a[0];
        return same || swapped;
      }
      default: return false;
    }
  }

  /* Đáp án mẫu để hiện khi giải giúp */
  function model(q) {
    switch (q.k) {
      case 'mcq': return q.a;
      case 'sign': return [signOf(q.e)];
      case 'sort': return sorted(q);
      case 'multi': return solutions(q).map((s) => s[0]);
      case 'fill': {
        if (q.distinct) {
          const n = targetOf(q);
          return n >= 3 ? [0, 1, n - 1] : solutions(q)[0];
        }
        return solutions(q)[0];
      }
      case 'eq': return [q.a[0], q.a[1], q.a[2], eqResult(q)];
      default: return null;
    }
  }

  const targetOf = (q) => +toks(q.e).slice(-1)[0];
  const isCalc = (e) => { const t = toks(e); return t[t.length - 1] === '_' && t[t.length - 2] === '='; };

  /* ---------- Lời giải ---------- */
  function sideSteps(side) {
    const out = [];
    let v = +side[0];
    for (let i = 1; i < side.length; i += 2) {
      const n = +side[i + 1];
      const r = side[i] === '+' ? v + n : v - n;
      out.push(`${v} ${side[i]} ${n} = ${r}.`);
      v = r;
    }
    return { out, v };
  }

  const NOT = { '<': 'không bé hơn', '>': 'không lớn hơn', '=': 'không bằng' };

  function tryLine(e, v) {
    const { sides, cmps } = split(sub(e, [v]));
    const lines = [];
    const vals = sides.map((s) => {
      const st = sideSteps(s);
      lines.push(...st.out);
      return evalSide(s);
    });
    const parts = cmps.map((c, i) => (rel(vals[i], c, vals[i + 1])
      ? `${vals[i]} ${c} ${vals[i + 1]}`
      : `${Number.isNaN(vals[i]) ? 'không tính được' : vals[i]} ${NOT[c]} ${Number.isNaN(vals[i + 1]) ? '' : vals[i + 1]}`.trim()));
    return { lines, verdict: parts.join(', ') + '.', ok: cmps.every((c, i) => rel(vals[i], c, vals[i + 1])) };
  }

  function explain(q) {
    if (q.why) return q.why.slice();
    if (q.k === 'mcq' && q.e) return explainExpr(q.e, q.c[q.a]);
    switch (q.k) {
      case 'fill': return q.distinct ? explainThree(q) : explainExpr(q.e);
      case 'sign': {
        const { sides } = split(toks(q.e));
        const l = sideSteps(sides[0]), r = sideSteps(sides[1]);
        const s = signOf(q.e);
        return [
          'Vế trái: ' + (l.out.join(' ') || `${l.v}.`),
          'Vế phải: ' + (r.out.join(' ') || `${r.v}.`),
          `${l.v} ${s} ${r.v}, nên điền dấu ${s}.`,
        ];
      }
      case 'sort': return [
        q.ord === 'asc' ? 'Từ bé đến lớn: số bé nhất viết trước.' : 'Từ lớn đến bé: số lớn nhất viết trước.',
        `Ta được: ${sorted(q).join(', ')}.`,
      ];
      case 'eq': {
        const r = eqResult(q);
        return [
          `“${q.kw}” là ${q.a[1] === '+' ? 'gộp lại, ta làm phép cộng' : 'bớt đi, ta làm phép trừ'}.`,
          `${q.a[0]} ${q.a[1]} ${q.a[2]} = ${r}.`,
        ];
      }
      case 'multi': {
        const ok = solutions(q).map((s) => s[0]);
        const last = Math.min(MAXN, Math.max(...ok) + 1);
        const lines = ['Thử lần lượt từng số, bắt đầu từ 0.'];
        for (let v = 0; v <= last; v++) {
          const t = tryLine(q.e, v);
          lines.push(`Thử ${v}: ${t.lines.join(' ')} ${t.verdict}`.replace(/\.\s*$/, '') + (t.ok ? '. Được.' : '. Không được.'));
        }
        lines.push(`Vậy các số cần điền là: ${ok.join(', ')}.`);
        return lines;
      }
      default: return [];
    }
  }

  function explainExpr(e, forced) {
    if (isCalc(e)) {
      const side = toks(e).slice(0, -2);
      const st = sideSteps(side);
      const head = side.length > 3 ? ['Tính lần lượt từ trái sang phải.'] : [];
      return head.concat(st.out, [`Vậy điền ${st.v}.`]);
    }
    const sols = solutions({ e }).map((s) => s[0]);
    const v = forced !== undefined ? forced : sols[0];
    const t = tryLine(e, v);
    const out = [`Thử số ${v}:`].concat(t.lines, [t.verdict + ' Đúng rồi!', `Vậy điền số ${v}.`]);
    if (forced === undefined && sols.length > 1) out.push(`Các số ${sols.join(', ')} đều đúng nhé.`);
    return out;
  }

  function explainThree(q) {
    const n = targetOf(q);
    const m = model(q);
    if (n >= 3) {
      return [
        'Bắt đầu với 0 và 1: 0 + 1 = 1.',
        `Còn thiếu: ${n} - 1 = ${n - 1}.`,
        `Vậy 0 + 1 + ${n - 1} = ${n}.`,
        `Ba số 0, 1, ${n - 1} khác nhau. Đúng yêu cầu!`,
      ];
    }
    return [`Ví dụ: ${m.join(' + ')} = ${n}.`];
  }

  /* Lời đọc đề */
  function ask(q) {
    switch (q.k) {
      case 'mcq': return `${q.q} ${q.e ? fmt(q.e) : ''}`.trim();
      case 'fill':
        if (q.distinct) return `Tìm 3 số khác nhau điền vào ô trống, cộng lại bằng ${targetOf(q)}.`;
        return (isCalc(q.e) ? 'Tính: ' : 'Điền số thích hợp: ') + fmt(q.e);
      case 'sign': {
        const [l, r] = q.e.split(' ? ');
        return `Điền dấu lớn hơn, bé hơn hoặc bằng: ${fmt(l)}, với ${fmt(r)}.`;
      }
      case 'sort': return `Xếp các số ${q.nums.join(', ')} theo thứ tự ${q.ord === 'asc' ? 'từ bé đến lớn' : 'từ lớn đến bé'}.`;
      case 'eq': return `${q.q} Con viết phép tính thích hợp nhé.`;
      case 'multi': return `Điền tất cả các số có thể: ${fmt(q.e)}`;
      default: return '';
    }
  }

  /* ---------- 9 dạng bài ---------- */
  const TOPICS = [
    { id: 'cong-tru', name: 'Cộng, trừ trong phạm vi 10', color: '#EE4B35', tip: 'Cộng là gộp lại, trừ là bớt đi. Phép tính có ba số thì tính lần lượt từ trái sang phải.' },
    { id: 'so-0', name: 'Số 0 và số còn thiếu', color: '#D47800', tip: 'Số nào cộng hay trừ 0 cũng bằng chính nó. Số nào trừ đi chính nó thì bằng 0.' },
    { id: 'lon-be', name: 'Số lớn nhất, số bé nhất', color: '#1E7FD6', tip: 'So từng cặp số, giữ lại số lớn hơn hoặc bé hơn, rồi so tiếp với số sau.' },
    { id: 'sap-xep', name: 'Sắp xếp thứ tự', color: '#0E9171', tip: 'Gạch chân chữ đứng trước. Từ bé đến lớn thì viết số bé nhất trước. Từ lớn đến bé thì viết số lớn nhất trước.' },
    { id: 'so-sanh', name: 'So sánh hai phép tính', color: '#2E862C', tip: 'Tính vế trái, tính vế phải, viết kết quả nhỏ ở dưới, so sánh rồi mới điền dấu.' },
    { id: 'chuoi', name: 'Tìm số trong chuỗi so sánh', color: '#6A4BD8', tip: 'Thử lần lượt từng số, tính phép tính ở giữa, rồi xem kết quả có nằm giữa hai số hai bên không.' },
    { id: 'o-trong', name: 'Điền số vào ô trống', color: '#D23C82', tip: 'Thử số 0 trước, rồi 1, 2. Điền xong phải tính lại một lần để kiểm tra.' },
    { id: 'loi-van', name: 'Bài toán có lời văn', color: '#00809F', tip: 'Thêm, tất cả, cả hai là phép cộng. Bay mất, ăn hết, bay đi, còn lại là phép trừ.' },
    { id: 'ba-so', name: 'Ba số khác nhau', color: '#D2601A', tip: 'Bắt đầu thử với 0 và 1. Kiểm tra tổng có đúng không, và không có hai số nào giống nhau.' },
  ];

  /* ---------- Câu hỏi: viết tắt ---------- */
  const F = (t, e, pt, why) => ({ k: 'fill', t, e, pt, why });
  const S = (e, pt) => ({ k: 'sign', t: 'so-sanh', e, pt });
  const SO = (nums, ord, pt) => ({ k: 'sort', t: 'sap-xep', nums, ord, pt });
  const T = (n, pt) => ({ k: 'fill', t: 'ba-so', e: `_ + _ + _ = ${n}`, distinct: true, pt });
  const EQ = (q, a, kw, pt) => ({ k: 'eq', t: 'loi-van', q, a, kw, pt });
  const M = (t, q, c, a, extra) => Object.assign({ k: 'mcq', t, q, c, a, pt: 0.5 }, extra || {});
  const MAXQ = (nums, choices, a) => M('lon-be', `Cho các số ${nums.join(', ')}. Số lớn nhất là:`, choices, a,
    { why: [`So từng cặp số và giữ lại số lớn hơn.`, `Số lớn nhất là ${Math.max(...nums)}.`] });
  const MINQ = (nums, choices, a) => M('lon-be', `Cho các số ${nums.join(', ')}. Số bé nhất là:`, choices, a,
    { why: [`So từng cặp số và giữ lại số bé hơn.`, `Số bé nhất là ${Math.min(...nums)}.`] });
  const ORDQ = (nums, ord, choices, a) => M('sap-xep', `Các số ${nums.join(', ')} được xếp theo thứ tự ${ord === 'asc' ? 'từ bé đến lớn' : 'từ lớn đến bé'} là:`, choices, a,
    { why: [ord === 'asc' ? 'Từ bé đến lớn: số bé nhất đứng đầu.' : 'Từ lớn đến bé: số lớn nhất đứng đầu.', `Đáp án đúng: ${choices[a]}.`] });
  const SIGNQ = (e, a) => M('so-sanh', 'Điền dấu vào chỗ chấm:', ['>', '<', '='], a, { e, why: explain({ k: 'sign', e }) });
  const CALCQ = (e, c, a, t) => M(t || 'cong-tru', 'Kết quả của phép tính là:', c, a, { e });
  const MISSQ = (e, c, a, why) => M('so-0', 'Số thích hợp để điền vào chỗ chấm là:', c, a, { e, why });
  const CHAINQ = (e, c, a) => M('chuoi', 'Số?', c, a, { e });

  /* ---------- 3 đề ôn (theo đúng phiếu) ---------- */
  function exam(no, b1, b2, b3, b4, b5, b6, n7) {
    return {
      no,
      title: `Đề ôn tập số ${no}`,
      sections: [
        { title: 'Bài 1. Khoanh vào chữ cái trước kết quả đúng', pt: 4, items: b1 },
        { title: 'Bài 2. Tính', pt: 2, items: b2.map((e) => F('cong-tru', e, 0.5)) },
        { title: 'Bài 3. Điền dấu >, <, = vào chỗ chấm', pt: 1, items: b3.map((e) => S(e, 0.25)) },
        { title: `Bài 4. Cho các số: ${b4[0].join(', ')}`, pt: 1, items: [SO(b4[0], b4[1], 0.5), SO(b4[0], b4[2], 0.5)] },
        { title: 'Bài 5. Điền số vào ô trống', pt: 0.5, items: b5.map((e) => F('o-trong', e, 0.25)) },
        { title: 'Bài 6. Viết phép tính thích hợp', pt: 1, items: b6.map((x) => EQ(x[0], x[1], x[2], 0.5)) },
        { title: 'Bài 7. Tìm 3 số khác nhau thích hợp điền vào ô trống', pt: 0.5, items: [T(n7, 0.5)] },
      ],
    };
  }

  const ZERO_SUB = (n) => [`${n} - 0 = ${n}: bớt đi 0 thì không mất gì.`, 'Vậy điền số 0.'];
  const EXAMS = [
    exam(1, [
      CALCQ('8 - 2 = _', [5, 6, 7, 10], 1),
      MAXQ([5, 2, 8, 6], [5, 2, 8, 6], 2),
      MINQ([7, 4, 9, 1, 6], [7, 1, 4, 9], 1),
      MISSQ('7 - _ = 7', [1, 7, 0, 6], 2, ZERO_SUB(7)),
      ORDQ([6, 1, 9, 4], 'desc', ['1, 4, 6, 9', '9, 6, 4, 1', '9, 4, 6, 1', '6, 1, 9, 4'], 1),
      SIGNQ('4 + 3 ? 9 - 1', 1),
      SIGNQ('10 - 4 ? 2 + 4', 2),
      CHAINQ('4 < 8 - _ < 8', [5, 0, 2, 4], 2),
    ], ['9 - 5 = _', '10 - 6 + 2 = _', '3 + 7 = _', '4 + 5 - 3 = _'],
    ['3 + 4 ? 9 - 3', '6 + 2 ? 10 - 1', '8 - 5 ? 1 + 2', '9 - 0 ? 4 + 4'],
    [[8, 2, 6, 9, 4], 'asc', 'desc'],
    ['_ + 5 < 6', '_ - 3 > 6'],
    [['Có 7 quả bóng bay, bay mất 3 quả. Còn lại bao nhiêu quả bóng bay?', [7, '-', 3], 'bay mất'],
      ['Có 4 bạn đang chơi, thêm 2 bạn chạy đến. Có tất cả bao nhiêu bạn?', [4, '+', 2], 'thêm']],
    6),
    exam(2, [
      CALCQ('10 - 7 = _', [2, 3, 4, 17], 1),
      MAXQ([3, 10, 7, 0], [3, 7, 0, 10], 3),
      MINQ([9, 5, 2, 8], [5, 2, 8, 9], 1),
      MISSQ('_ + 0 = 5', [0, 4, 5, 6], 2, ['Cộng thêm 0 thì số không thay đổi.', '5 + 0 = 5. Vậy điền số 5.']),
      ORDQ([7, 0, 5, 3], 'asc', ['7, 5, 3, 0', '0, 5, 3, 7', '0, 3, 5, 7', '3, 0, 5, 7'], 2),
      SIGNQ('9 - 4 ? 2 + 2', 0),
      SIGNQ('1 + 5 ? 10 - 3', 1),
      CHAINQ('3 < 7 - _ < 6', [1, 2, 4, 0], 1),
    ], ['6 + 3 = _', '5 + 4 - 6 = _', '10 - 8 = _', '9 - 2 - 5 = _'],
    ['5 + 3 ? 10 - 2', '9 - 6 ? 1 + 1', '7 - 4 ? 2 + 2', '4 + 6 ? 9 + 0'],
    [[5, 10, 1, 7, 3], 'desc', 'asc'],
    ['7 - _ > 6', '8 = _ - 2'],
    [['Có 9 cái kẹo, ăn hết 4 cái. Còn lại bao nhiêu cái kẹo?', [9, '-', 4], 'ăn hết'],
      ['Có 3 con gà trắng và 5 con gà đen. Có tất cả bao nhiêu con gà?', [3, '+', 5], 'tất cả']],
    7),
    exam(3, [
      CALCQ('5 + 4 = _', [8, 9, 10, 1], 1),
      MAXQ([6, 9, 2, 10, 4], [9, 6, 10, 4], 2),
      MINQ([5, 8, 3, 7], [3, 5, 7, 8], 0),
      MISSQ('9 - _ = 0', [0, 1, 9, 10], 2, ['Số nào trừ đi chính nó thì bằng 0.', '9 - 9 = 0. Vậy điền số 9.']),
      ORDQ([2, 9, 6, 4], 'desc', ['2, 4, 6, 9', '9, 6, 4, 2', '9, 4, 6, 2', '6, 9, 4, 2'], 1),
      SIGNQ('10 - 5 ? 3 + 2', 2),
      SIGNQ('6 - 4 ? 1 + 4', 1),
      CHAINQ('6 < 10 - _ < 9', [4, 1, 5, 2], 3),
    ], ['7 - 7 = _', '3 + 3 + 3 = _', '2 + 8 = _', '10 - 5 - 4 = _'],
    ['8 - 2 ? 3 + 2', '7 + 0 ? 9 - 2', '4 + 4 ? 10 - 1', '6 - 5 ? 0 + 2'],
    [[0, 9, 4, 6, 2], 'asc', 'desc'],
    ['_ + 3 < 4', '_ - 1 > 8'],
    [['Trên cành có 8 con chim, bay đi 2 con. Còn lại bao nhiêu con chim?', [8, '-', 2], 'bay đi'],
      ['Lan có 6 bông hoa, Mai có 3 bông hoa. Cả hai bạn có bao nhiêu bông hoa?', [6, '+', 3], 'cả hai']],
    8),
  ];

  /* ---------- Phiếu luyện thêm các dạng hay sai ---------- */
  const SHEET = [
    ...['5 < 8 - _ < 8', '2 < 6 - _ < 5', '4 < 10 - _ < 7', '1 < 5 - _ < 4', '6 < 9 - _ < 9',
      '3 < 4 + _ < 6', '7 < 2 + _ < 10', '5 < _ - 3 < 7', '0 < 7 - _ < 2', '8 < 5 + _ < 10'].map((e) => F('chuoi', e)),
    ...['3 + 5 ? 9 - 2', '10 - 6 ? 2 + 3', '4 + 2 ? 8 - 2', '9 - 7 ? 1 + 0', '6 + 3 ? 10 - 0', '7 - 2 ? 5 + 0',
      '2 + 4 ? 9 - 4', '8 - 6 ? 3 + 3', '5 + 5 ? 9 + 1', '10 - 3 ? 4 + 4', '6 - 1 ? 7 - 3', '1 + 2 + 3 ? 8 - 1'].map((e) => S(e)),
    SO([4, 9, 1, 6], 'asc'), SO([4, 9, 1, 6], 'desc'), SO([10, 3, 8, 0, 5], 'desc'),
    SO([7, 2, 10, 4, 9], 'asc'), SO([6, 0, 3, 8, 1], 'desc'), SO([5, 9, 2, 7, 10], 'asc'),
    M('sap-xep', 'Dãy số nào được xếp từ lớn đến bé?', ['1, 3, 6, 8', '8, 6, 3, 1', '8, 3, 6, 1'], 1,
      { why: ['Từ lớn đến bé: số đầu lớn nhất, càng về sau càng bé.', 'Dãy 8, 6, 3, 1 đúng.'] }),
    M('sap-xep', 'Dãy số nào được xếp từ bé đến lớn?', ['10, 7, 4, 2', '2, 7, 4, 10', '2, 4, 7, 10'], 2,
      { why: ['Từ bé đến lớn: số đầu bé nhất, càng về sau càng lớn.', 'Dãy 2, 4, 7, 10 đúng.'] }),
    ...['_ + 6 < 7', '_ - 2 > 7', '9 - _ > 8', '5 + _ < 6', '10 - _ < 1', '_ - 4 > 5', '3 = _ - 6', '5 = 9 - _'].map((e) => F('o-trong', e)),
    { k: 'multi', t: 'o-trong', e: '_ + 2 < 5' },
    { k: 'multi', t: 'o-trong', e: '7 - _ > 4' },
    ...[3, 4, 5, 6, 7, 9, 10].map((n) => T(n)),
    M('ba-so', 'Phép tính nào dùng 3 số khác nhau và có kết quả bằng 6?', ['2 + 2 + 2', '1 + 1 + 4', '1 + 2 + 3', '3 + 3 + 0'], 2,
      { why: ['2 + 2 + 2, 1 + 1 + 4 và 3 + 3 + 0 đều có số giống nhau.', '1 + 2 + 3 = 6, ba số khác nhau. Chọn C.'] }),
    Object.assign(T(5), { pre: 'Bạn Nam viết: 2 + 2 + 1 = 5. Bạn Nam chưa đúng yêu cầu “3 số khác nhau” vì có hai số 2. Em hãy sửa lại:' }),
  ];

  /* ---------- Bài thêm cho dạng có ít câu trong phiếu ---------- */
  const EXTRA = [
    F('cong-tru', '2 + 5 = _'), F('cong-tru', '8 - 3 = _'), F('cong-tru', '6 + 4 - 5 = _'), F('cong-tru', '10 - 2 - 3 = _'),
    F('so-0', '6 - _ = 6', ['6 - 0 = 6: bớt đi 0 thì không mất gì.', 'Vậy điền số 0.']),
    F('so-0', '4 - 4 = _', ['Số nào trừ đi chính nó thì bằng 0.', '4 - 4 = 0.']),
    F('so-0', '0 + _ = 8', ['Cộng với 0 thì số không thay đổi.', '0 + 8 = 8. Vậy điền số 8.']),
    F('so-0', '_ - 5 = 0', ['Số nào trừ đi chính nó thì bằng 0.', '5 - 5 = 0. Vậy điền số 5.']),
    F('so-0', '3 + _ = 3', ['3 + 0 = 3: thêm 0 thì không thay đổi.', 'Vậy điền số 0.']),
    MAXQ([4, 7, 1, 5], [4, 7, 1, 5], 1), MINQ([8, 3, 6, 10], [8, 3, 6, 10], 1),
    EQ('Có 5 con cá, mua thêm 3 con cá. Có tất cả bao nhiêu con cá?', [5, '+', 3], 'thêm'),
    EQ('Mẹ có 10 quả cam, mẹ cho bé 4 quả. Mẹ còn lại bao nhiêu quả cam?', [10, '-', 4], 'còn lại'),
  ];

  const ALL = [...EXAMS.flatMap((x) => x.sections.flatMap((s) => s.items)), ...SHEET, ...EXTRA];
  function practiceFor(id) {
    const fromSheet = SHEET.filter((q) => q.t === id);
    const fromExam = EXAMS.flatMap((x) => x.sections.flatMap((s) => s.items)).filter((q) => q.t === id);
    const fromExtra = EXTRA.filter((q) => q.t === id);
    return [...fromSheet, ...fromExam, ...fromExtra];
  }

  const PHRASES = {
    hello: 'Chào con! Mình là mèo Mướp. Con chọn một dạng bài để học, hoặc làm đề ôn nhé.',
    right: ['Đúng rồi! Giỏi quá!', 'Tuyệt vời!', 'Chính xác! Mướp thích lắm!', 'Con làm đúng rồi!'],
    wrong: ['Chưa đúng rồi. Con thử lại nhé!', 'Gần đúng rồi, thử lại lần nữa nào!'],
    reveal: 'Không sao, Mướp giải cho con xem nhé.',
    empty: 'Con điền đủ các ô rồi bấm kiểm tra nhé.',
    done: 'Con đã làm xong bài luyện tập. Giỏi lắm!',
    examStart: 'Con làm bài trong bốn mươi phút. Làm xong thì bấm nộp bài nhé.',
    timeUp: 'Hết giờ rồi! Mướp chấm bài cho con nhé.',
    score10: 'Xuất sắc! Con được điểm mười!',
    scoreHi: 'Giỏi lắm! Con xem lại vài câu sai nhé.',
    scoreMid: 'Khá lắm! Con xem cách làm các câu sai rồi luyện thêm nhé.',
    scoreLo: 'Không sao cả. Mình cùng ôn lại từng dạng bài rồi làm lại nhé.',
  };

  const API = { WORDS, fmt, speak, toks, truth, solutions, signOf, sorted, grade, model, explain, ask, isCalc, targetOf, blanks,
    TOPICS, EXAMS, SHEET, EXTRA, ALL, practiceFor, PHRASES };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.C = API;
})(typeof window !== 'undefined' ? window : globalThis);
