/* Bài giảng hoạt hình cho 9 dạng bài. Mỗi bước: lời Mướp đọc (say) + hoạt cảnh (run). */
(function (root) {
  'use strict';
  const A = root.ART;
  const RED = '#ff5a4e', GREEN = '#8bd346';
  const BAL = ['#ff6b57', '#ffc93c', '#2f9bea', '#16a884', '#e8559b', '#7b5ce6', '#ff9f2e', '#00b2d6'];

  const L = {};

  L['cong-tru'] = [
    { say: 'Chào con! Mình là mèo Mướp. Hôm nay mình cùng học phép cộng và phép trừ trong phạm vi 10 nhé.',
      run: async (s) => { s.set(`<div class="row big-syms"><span class="sym-ball pop" style="--c:#ff6b57">+</span><span class="sym-ball pop d2" style="--c:#2f9bea">−</span></div>`); } },
    { say: 'Phép cộng là gộp lại. Trên đĩa có 4 quả táo.',
      run: async (s) => { s.set(`<div class="col"><div class="plate-row" id="tr">${A.objs('apple', 4, RED, 'pop')}</div><div id="ex1"></div></div>`); } },
    { say: 'Mẹ cho thêm 2 quả táo nữa.',
      run: async (s) => { s.add(A.objs('apple', 2, GREEN, 'drop', 0), '#tr'); } },
    { say: 'Mình cùng đếm tất cả: 1, 2, 3, 4, 5, 6. Vậy 4 + 2 = 6.',
      run: async (s) => {
        await s.wait(1700);
        await s.count('#tr .ob', 520);
        s.q('#ex1').innerHTML = A.ex('4 + 2 = 6', '', 'pop');
      } },
    { say: 'Phép trừ là bớt đi. Có 8 quả bóng bay.',
      run: async (s) => { s.set(`<div class="col"><div class="sky-row" id="sky">${A.objs('balloon', 8, BAL, 'pop float')}</div><div id="ex2"></div></div>`); } },
    { say: 'Gió thổi mạnh, bay mất 2 quả bóng.',
      run: async (s) => { await s.wait(1200); s.qa('#sky .ob').slice(-2).forEach((b) => s.on(b, 'fly')); } },
    { say: 'Còn lại 6 quả bóng. Vậy 8 − 2 = 6.',
      run: async (s) => { await s.count('#sky .ob:not(.fly)', 380); s.q('#ex2').innerHTML = A.ex('8 - 2 = 6', '', 'pop'); } },
    { say: 'Phép tính có ba số thì tính lần lượt từ trái sang phải. Ví dụ: 10 − 6 + 2.',
      run: async (s) => { s.set(`<div class="col">${A.ex('10 - 6 + 2 = _', 'e3', 'pop xl')}</div>`); } },
    { say: 'Bước một: 10 − 6 = 4. Viết số 4 nhỏ ở dưới.',
      run: async (s) => { s.hi('#e3', [0, 1, 2]); await s.wait(1800); s.sub('#e3', 0, 2, 4); } },
    { say: 'Bước hai: lấy 4 + 2 = 6. Vậy 10 − 6 + 2 = 6. Con giỏi lắm!',
      run: async (s) => { s.hi('#e3', [3, 4]); s.on('#e3 .sub', 'hi'); await s.wait(2200); s.fill('#e3', 6, 6, 'ok'); s.hi('#e3', []); s.cheer(); } },
  ];

  L['so-0'] = [
    { say: 'Số 0 nghĩa là không có gì cả. Cái đĩa này trống trơn, không có cái kẹo nào.',
      run: async (s) => { s.set(`<div class="row"><div class="dish" id="d1"></div><span class="huge pop d2">0</span></div>`); } },
    { say: 'Bây giờ đĩa có 7 cái kẹo. Bớt đi 0 cái, nghĩa là không lấy cái nào.',
      run: async (s) => { s.set(`<div class="col"><div class="dish wide" id="d1">${A.objs('candy', 7, BAL, 'pop')}</div>${A.ex('7 - 0 = _', 'e1', 'pop')}</div>`); await s.wait(2600); s.on('#d1', 'nudge'); } },
    { say: 'Vẫn còn nguyên 7 cái. 7 − 0 = 7. Số nào trừ đi 0 cũng bằng chính nó.',
      run: async (s) => { s.fill('#e1', 4, 7, 'ok'); await s.wait(1800); s.add(`<p class="rule pop">Số nào trừ 0 cũng bằng chính nó</p>`, '.col'); } },
    { say: 'Cộng thêm 0 cũng vậy: 5 + 0 = 5.',
      run: async (s) => { s.set(`<div class="col"><div class="dish wide">${A.objs('candy', 5, BAL, 'pop')}</div>${A.ex('5 + 0 = 5', '', 'pop d3')}</div>`); } },
    { say: 'Có 9 cái kẹo. Mướp ăn hết cả 9 cái.',
      run: async (s) => {
        s.set(`<div class="col"><div class="dish wide" id="d2">${A.objs('candy', 9, BAL, 'pop')}</div><div id="e2w"></div></div>`);
        await s.wait(1500);
        for (const c of s.qa('#d2 .ob')) { s.on(c, 'eat'); await s.wait(170); }
      } },
    { say: 'Không còn cái nào. 9 − 9 = 0. Số nào trừ đi chính nó cũng bằng 0.',
      run: async (s) => { s.q('#e2w').innerHTML = A.ex('9 - 9 = 0', '', 'pop'); await s.wait(2000); s.add(`<p class="rule pop">Số nào trừ chính nó thì bằng 0</p>`, '.col'); } },
    { say: 'Bài này: 7 − ... = 7. 7 bớt đi mấy mà vẫn còn 7? Không bớt gì cả, tức là bớt 0. Vậy điền số 0.',
      run: async (s) => { s.set(`<div class="col">${A.ex('7 - _ = 7', 'e3', 'pop xl')}</div>`); s.on('#e3 .bx', 'pulse'); await s.wait(4600); s.fill('#e3', 2, 0, 'ok'); } },
    { say: 'Còn bài ... + 0 = 5. Cộng thêm 0 thì số vẫn giữ nguyên, nên số cần điền là 5.',
      run: async (s) => { s.set(`<div class="col">${A.ex('_ + 0 = 5', 'e4', 'pop xl')}</div>`); s.on('#e4 .bx', 'pulse'); await s.wait(3600); s.fill('#e4', 0, 5, 'ok'); s.cheer(); } },
  ];

  L['lon-be'] = [
    { say: 'Mỗi số giống như một cái tháp. Số càng lớn thì tháp càng cao.',
      run: async (s) => { s.set(`<div class="towers" id="tw">${[5, 2, 8, 6].map((n, i) => A.tower(n, BAL[i], n, i)).join('')}</div>`); } },
    { say: 'Cho các số 5, 2, 8, 6. Tháp nào cao nhất nhỉ?',
      run: async (s) => { await s.wait(1600); for (const t of s.qa('#tw .tower')) { s.on(t, 'look'); await s.wait(420); t.classList.remove('look'); } } },
    { say: 'Tháp số 8 cao nhất. Vậy 8 là số lớn nhất.',
      run: async (s) => { const t = s.q('#tw [data-n="8"]'); t.classList.add('win'); t.insertAdjacentHTML('afterbegin', `<svg class="crown pop" viewBox="0 0 100 70"><use href="#i-crown"/></svg>`); } },
    { say: 'Tháp số 2 thấp nhất. Vậy 2 là số bé nhất.',
      run: async (s) => { const t = s.q('#tw [data-n="2"]'); t.classList.add('low'); t.insertAdjacentHTML('afterbegin', `<span class="tag pop">bé nhất</span>`); } },
    { say: 'Mẹo: so từng cặp số. 5 với 2, giữ lại 5. 5 với 8, giữ lại 8. 8 với 6, vẫn giữ 8.',
      run: async (s) => {
        s.set(`<div class="col"><div class="cards" id="cd">${[5, 2, 8, 6].map((n) => `<span class="card">${n}</span>`).join('')}</div><div class="keep">Giữ lại: <b id="kp">?</b></div></div>`);
        const c = s.qa('#cd .card');
        const pairs = [[0, 1, 0], [0, 2, 2], [2, 3, 2]];
        await s.wait(900);
        for (const [a, b, k] of pairs) {
          c.forEach((x) => x.classList.remove('hi', 'win'));
          c[a].classList.add('hi'); c[b].classList.add('hi');
          await s.wait(900);
          c[k].classList.add('win'); s.q('#kp').textContent = c[k].textContent;
          await s.wait(1300);
        }
      } },
    { say: 'Nhớ nhé: trong các số từ 0 đến 10, số 0 bé nhất, số 10 lớn nhất.',
      run: async (s) => { s.set(`<div class="col">${A.numline(0, 10, 'n1')}</div>`); await s.wait(2800); s.on('#n1 [data-v="0"]', 'lo'); await s.wait(900); s.on('#n1 [data-v="10"]', 'hi2'); s.cheer(); } },
  ];

  L['sap-xep'] = [
    { say: 'Đọc kỹ đề trước nhé. Gạch chân chữ đứng trước: từ bé đến lớn, hay từ lớn đến bé.',
      run: async (s) => { s.set(`<div class="col phr"><p>Từ <u class="ul">bé</u> đến lớn</p><p>Từ <u class="ul d2">lớn</u> đến bé</p></div>`); } },
    { say: 'Bài: xếp 8, 2, 6, 9, 4 theo thứ tự từ bé đến lớn. Số bé nhất phải đứng đầu tiên.',
      run: async (s) => {
        s.set(`<div class="col"><div class="cards" id="pool">${[8, 2, 6, 9, 4].map((n, i) => `<span class="card pop" style="--i:${i}" data-n="${n}">${n}</span>`).join('')}</div>
        <div class="slots" id="sl">${'<span class="slot"></span>'.repeat(5)}</div></div>`);
      } },
    { say: 'Tìm số bé nhất: đó là số 2. Đưa số 2 vào ô đầu tiên.',
      run: async (s) => { await s.wait(1500); await s.move(s.q('#pool [data-n="2"]'), s.qa('#sl .slot')[0]); } },
    { say: 'Tiếp theo là 4, rồi 6, rồi 8, cuối cùng là 9.',
      run: async (s) => { const sl = s.qa('#sl .slot'); let k = 1; for (const n of [4, 6, 8, 9]) { await s.move(s.q(`#pool [data-n="${n}"]`), sl[k++]); await s.wait(700); } } },
    { say: 'Ta được 2, 4, 6, 8, 9. Các số đi lên dần như bậc thang.',
      run: async (s) => { s.on('#sl', 'stairs-up'); } },
    { say: 'Từ lớn đến bé thì ngược lại: số lớn nhất đứng đầu. Ta được 9, 8, 6, 4, 2.',
      run: async (s) => { s.set(`<div class="col"><div class="slots stairs-down">${[9, 8, 6, 4, 2].map((n, i) => `<span class="slot"><span class="card pop" style="--i:${i}">${n}</span></span>`).join('')}</div></div>`); } },
    { say: 'Xếp xong, con đếm lại xem đủ 5 số chưa. Không thiếu, không thừa số nào.',
      run: async (s) => { await s.wait(900); for (const sl of s.qa('.slot')) { sl.insertAdjacentHTML('beforeend', A.mark(true)); await s.wait(380); } s.cheer(); } },
  ];

  L['so-sanh'] = [
    { say: 'Dấu lớn hơn và bé hơn giống miệng chú cá sấu. Cá sấu tham ăn luôn há miệng về phía số lớn hơn.',
      run: async (s) => { s.set(`<div class="row">${A.croc('<', 'big chomp')}</div>`); } },
    { say: 'Ví dụ 7 và 5. Cá sấu há miệng về phía số 7. Ta viết 7 > 5.',
      run: async (s) => { s.set(`<div class="col"><div class="row cmp"><span class="huge pop">7</span><span class="croc-w pop d2">${A.croc('>', 'chomp')}</span><span class="huge pop">5</span></div><div id="w"></div></div>`); await s.wait(3200); s.q('#w').innerHTML = A.ex('7 > 5', '', 'pop'); } },
    { say: 'Bây giờ bài khó hơn: 3 + 4 với 9 − 3. Không được đoán nhé! Phải tính từng vế.',
      run: async (s) => { s.set(`<div class="col">${A.ex('3 + 4 ? 9 - 3', 'e1', 'pop xl')}</div>`); } },
    { say: 'Vế trái: 3 + 4 = 7. Viết số 7 nhỏ ở dưới.',
      run: async (s) => { s.hi('#e1', [0, 1, 2]); await s.wait(1700); s.sub('#e1', 0, 2, 7); } },
    { say: 'Vế phải: 9 − 3 = 6. Viết số 6 nhỏ ở dưới.',
      run: async (s) => { s.hi('#e1', [4, 5, 6]); await s.wait(1700); s.sub('#e1', 4, 6, 6); } },
    { say: 'So sánh 7 và 6. 7 lớn hơn, cá sấu há miệng về phía 7. Điền dấu >.',
      run: async (s) => { s.hi('#e1', []); await s.wait(2600); s.fill('#e1', 3, '>', 'ok'); s.cheer(); } },
    { say: 'Nếu hai vế bằng nhau thì điền dấu bằng. Như 10 − 4 với 2 + 4, cả hai đều bằng 6, nên điền dấu =.',
      run: async (s) => {
        s.set(`<div class="col">${A.ex('10 - 4 ? 2 + 4', 'e2', 'pop xl')}</div>`);
        await s.wait(3600); s.sub('#e2', 0, 2, 6); await s.wait(500); s.sub('#e2', 4, 6, 6); await s.wait(1600); s.fill('#e2', 3, '=', 'ok');
      } },
  ];

  L['chuoi'] = [
    { say: 'Bài: 4 < 8 − ... < 8. Nghĩa là kết quả của 8 − ... phải lớn hơn 4 và bé hơn 8.',
      run: async (s) => { s.set(`<div class="col">${A.ex('4 < 8 - _ < 8', 'e1', 'pop')}${A.numline(0, 10, 'n1')}</div>`); s.hi('#e1', [2, 3, 4]); await s.wait(3200); s.fence('#n1', 4); s.fence('#n1', 8); } },
    { say: 'Bước 1: tìm kết quả. Trên tia số, các số lớn hơn 4 và bé hơn 8 là 5, 6 và 7.',
      run: async (s) => { s.hi('#e1', []); s.add(`<span class="step-tag pop">Bước 1: tìm kết quả</span>`, '.col'); await s.wait(2600); for (const v of [5, 6, 7]) { s.on(`#n1 [data-v="${v}"]`, 'zone'); await s.wait(500); } } },
    { say: 'Bước 2: tìm ô trống. 8 bớt đi mấy thì còn 5? Lấy 8 − 5 = 3. Vậy 8 − 3 = 5.',
      run: async (s) => {
        s.set(`<div class="col">${A.ex('4 < 8 - _ < 8', 'e1', '')}<span class="step-tag pop">Bước 2: tìm ô trống</span><div class="ways" id="w"></div></div>`);
        s.add(A.ex('8 - _ = 5', 'w5', 'sm pop'), '#w'); s.on('#w5 .bx', 'pulse');
        await s.wait(4200); s.fill('#w5', 2, 3, 'ok');
      } },
    { say: 'Làm tương tự: 8 − 2 = 6, và 8 − 1 = 7. Vậy ô trống có thể là 3, 2 hoặc 1.',
      run: async (s) => {
        s.add(A.ex('8 - _ = 6', 'w6', 'sm pop'), '#w'); await s.wait(1200); s.fill('#w6', 2, 2, 'ok');
        await s.wait(900); s.add(A.ex('8 - _ = 7', 'w7', 'sm pop'), '#w'); await s.wait(1200); s.fill('#w7', 2, 1, 'ok');
      } },
    { say: 'Bước 3: chọn đáp án. Đề cho các số 5, 0, 2, 4. Chỉ có số 2 nằm trong các số 3, 2, 1. Vậy chọn 2.',
      run: async (s) => {
        const tag = s.q('.step-tag'); if (tag) tag.textContent = 'Bước 3: chọn đáp án';
        s.add(`<div class="chips" id="ch">${[5, 0, 2, 4].map((n) => `<span class="chip pop" data-v="${n}">${n}</span>`).join('')}</div>`, '.col');
        await s.wait(4600);
        for (const v of [5, 0, 4]) { s.on(`#ch [data-v="${v}"]`, 'bad'); await s.wait(350); }
        s.on('#ch [data-v="2"]', 'ok'); s.fill('#e1', 4, 2, 'ok');
      } },
    { say: 'Bước 4: kiểm tra lại. 8 − 2 = 6. Số 6 lớn hơn 4 và bé hơn 8. Đúng rồi!',
      run: async (s) => {
        s.set(`<div class="col">${A.ex('4 < 8 - 2 < 8', 'e2', 'pop')}${A.numline(0, 10, 'n2')}</div>`);
        s.fence('#n2', 4); s.fence('#n2', 8);
        await s.wait(1600); s.sub('#e2', 2, 4, 6); await s.wait(900); s.hop('#n2', 6, true); s.cheer();
      } },
    { say: 'Nhớ 3 bước nhé: tìm các số ở giữa, tìm ô trống, rồi tính lại để kiểm tra.',
      run: async (s) => { s.add(`<p class="rule pop">① Tìm các số ở giữa → ② Tìm ô trống → ③ Tính lại kiểm tra</p>`, '.col'); } },
    { say: 'Mẹo cuối: nếu bí quá, con có thể thay từng đáp án vào rồi tính. Nhưng làm theo 3 bước thì chắc chắn hơn nhiều.',
      run: async (s) => { s.add(`<p class="rule soft pop">Mẹo cuối: thay từng đáp án vào rồi tính</p>`, '.col'); } },
  ];

  L['o-trong'] = [
    { say: 'Ô trống là số mình cần tìm. Trước hết là bài có dấu bằng: ... + 3 = 7.',
      run: async (s) => { s.set(`<div class="col">${A.ex('_ + 3 = 7', 'e0', 'pop xl')}<div class="row" id="ap"></div></div>`); s.on('#e0 .bx', 'pulse'); } },
    { say: '7 gồm 3 và mấy? Có 7 quả táo, tách ra 3 quả. Phần còn lại là 4 quả. Vậy 7 − 3 = 4, điền số 4.',
      run: async (s) => {
        s.q('#ap').innerHTML = `<div class="plate-row">${A.objs('apple', 3, RED, 'pop')}</div><div class="plate-row" id="g4">${A.objs('apple', 4, GREEN, 'pop', 3)}</div>`;
        await s.wait(3600); await s.count('#g4 .ob', 450); await s.wait(500); s.fill('#e0', 0, 4, 'ok');
      } },
    { say: 'Bài có dấu trừ: 9 − ... = 5. 9 bớt đi mấy thì còn 5? Lấy 9 − 5 = 4. Điền số 4.',
      run: async (s) => { s.set(`<div class="col">${A.ex('9 - _ = 5', 'e5', 'pop xl')}</div>`); s.on('#e5 .bx', 'pulse'); await s.wait(5200); s.fill('#e5', 2, 4, 'ok'); } },
    { say: 'Bây giờ là bài có dấu bé hơn: ... + 5 < 6. Mình làm theo 3 bước nhé.',
      run: async (s) => { s.set(`<div class="col">${A.ex('_ + 5 < 6', 'e1', 'pop xl')}</div>`); s.on('#e1 .bx', 'pulse'); } },
    { say: 'Bước 1: coi như dấu bằng. ... + 5 = 6. 6 gồm 5 và 1, vậy số đó là 1.',
      run: async (s) => { s.add(`<span class="step-tag pop">Bước 1: coi như dấu bằng</span>`, '.col'); s.add(A.ex('_ + 5 = 6', 'e1b', 'sm pop'), '.col'); await s.wait(4200); s.fill('#e1b', 0, 1, 'try'); } },
    { say: 'Bước 2: đề cần kết quả bé hơn 6. Ô trống càng bé thì kết quả càng bé, nên ô trống phải bé hơn 1. Số bé hơn 1 là 0.',
      run: async (s) => { s.add(`<span class="step-tag pop">Bước 2: bé hơn 1</span>`, '.col'); await s.wait(7400); s.fill('#e1', 0, 0, 'ok'); } },
    { say: 'Bước 3: kiểm tra. 0 + 5 = 5. 5 bé hơn 6. Đúng rồi!',
      run: async (s) => { await s.wait(900); s.sub('#e1', 0, 2, 5); await s.wait(1800); s.add(A.mark(true), '#e1'); s.cheer(); } },
    { say: 'Bài ... − 3 > 6. Bước 1: coi như dấu bằng: ... − 3 = 6. Số nào bớt đi 3 thì còn 6? Lấy 6 + 3 = 9.',
      run: async (s) => { s.set(`<div class="col">${A.ex('_ - 3 > 6', 'e2', 'pop xl')}${A.ex('_ - 3 = 6', 'e2b', 'sm pop d3')}</div>`); await s.wait(6200); s.fill('#e2b', 0, 9, 'try'); } },
    { say: 'Bước 2: đề cần kết quả lớn hơn 6, nên ô trống phải lớn hơn 9. Trong phạm vi 10, đó là số 10. Kiểm tra: 10 − 3 = 7, lớn hơn 6. Đúng!',
      run: async (s) => { await s.wait(5200); s.fill('#e2', 0, 10, 'ok'); await s.wait(2000); s.sub('#e2', 0, 2, 7); await s.wait(1400); s.add(A.mark(true), '#e2'); } },
    { say: 'Chú ý bài có ô trống đứng sau dấu trừ: 7 − ... > 4. Coi như dấu bằng: 7 − 3 = 4, vậy số đó là 3.',
      run: async (s) => {
        s.set(`<div class="col">${A.ex('7 - _ > 4', 'e3', 'pop')}${A.ex('7 - _ = 4', 'e3b', 'sm pop d3')}<div class="chips" id="ch">${[0, 1, 2, 3, 4, 5].map((n) => `<span class="chip" data-v="${n}">${n}</span>`).join('')}</div></div>`);
        await s.wait(5400); s.fill('#e3b', 2, 3, 'try');
      } },
    { say: 'Muốn còn lại nhiều hơn 4 thì phải bớt đi ít hơn 3. Vậy các số cần điền là 0, 1 và 2.',
      run: async (s) => {
        await s.wait(3400);
        for (const v of [0, 1, 2]) { s.on(`#ch [data-v="${v}"]`, 'ok'); await s.wait(600); }
        for (const v of [3, 4, 5]) s.on(`#ch [data-v="${v}"]`, 'bad');
        s.cheer();
      } },
    { say: 'Nhớ 3 bước: coi như dấu bằng để tìm số, xem đề cần lớn hơn hay bé hơn, rồi tính lại để kiểm tra.',
      run: async (s) => { s.set(`<div class="col"><p class="rule pop">① Coi như dấu bằng → tìm số</p><p class="rule pop d2">② Cần lớn hơn hay bé hơn số đó?</p><p class="rule pop d3">③ Tính lại để kiểm tra</p></div>`); } },
    { say: 'Mẹo cuối: nếu bí quá, con có thể thay từng số vào rồi tính. Nhưng làm theo 3 bước thì nhanh và chắc hơn nhiều.',
      run: async (s) => { s.add(`<p class="rule soft pop">Mẹo cuối: thay từng số vào rồi tính</p>`, '.col'); } },
  ];

  L['loi-van'] = [
    { say: 'Bài toán có lời văn: đọc kỹ đề và tìm chữ quan trọng. Thêm, tất cả, cả hai là phép cộng.',
      run: async (s) => { s.set(`<div class="col"><div class="kw-row"><span class="op-badge plus pop">+</span>${['thêm', 'tất cả', 'cả hai', 'gộp lại'].map((w, i) => `<span class="kw plus pop" style="--i:${i + 1}">${w}</span>`).join('')}</div><div class="kw-row" id="kr2"></div></div>`); } },
    { say: 'Bay mất, ăn hết, bay đi, còn lại là phép trừ.',
      run: async (s) => { s.q('#kr2').innerHTML = `<span class="op-badge minus pop">−</span>${['bay mất', 'ăn hết', 'bay đi', 'còn lại'].map((w, i) => `<span class="kw minus pop" style="--i:${i + 1}">${w}</span>`).join('')}`; } },
    { say: 'Đề bài: có 7 quả bóng bay, bay mất 3 quả. Còn lại bao nhiêu quả bóng bay?',
      run: async (s) => {
        s.set(`<div class="col"><p class="story">Có 7 quả bóng bay, <mark>bay mất</mark> 3 quả. Còn lại bao nhiêu quả bóng bay?</p><div class="sky-row" id="sky">${A.objs('balloon', 7, BAL, 'pop float')}</div><div id="eqw"></div></div>`);
        await s.wait(2600); s.qa('#sky .ob').slice(-3).forEach((b) => s.on(b, 'fly'));
      } },
    { say: 'Bay mất là bớt đi, ta làm phép trừ. Số lớn viết trước: 7 − 3 = 4.',
      run: async (s) => { s.q('#eqw').innerHTML = eqBoxes(); await s.wait(2600); await s.eqFill('#eqw', [7, '−', 3, '=', 4]); } },
    { say: 'Đề bài: có 4 bạn đang chơi, thêm 2 bạn chạy đến. Có tất cả bao nhiêu bạn?',
      run: async (s) => {
        s.set(`<div class="col"><p class="story">Có 4 bạn đang chơi, <mark class="plus">thêm</mark> 2 bạn chạy đến. Có tất cả bao nhiêu bạn?</p><div class="plate-row" id="kids">${A.objs('kid', 4, ['#ff6b57', '#2f9bea', '#16a884', '#ffc93c'], 'pop')}</div><div id="eqw"></div></div>`);
        await s.wait(2400); s.add(A.objs('kid', 2, ['#e8559b', '#7b5ce6'], 'run-in'), '#kids');
      } },
    { say: 'Thêm là gộp lại, ta làm phép cộng: 4 + 2 = 6. Có tất cả 6 bạn.',
      run: async (s) => { s.q('#eqw').innerHTML = eqBoxes(); await s.wait(2200); await s.eqFill('#eqw', [4, '+', 2, '=', 6]); } },
    { say: 'Nhớ viết đủ 5 ô: số, dấu, số, dấu bằng và kết quả nhé.',
      run: async (s) => { s.set(`<div class="col">${eqBoxes([4, '+', 2, '=', 6])}<div class="eq-labels">${['số', 'dấu', 'số', 'bằng', 'kết quả'].map((w, i) => `<span class="pop" style="--i:${i}">${w}</span>`).join('')}</div></div>`); s.cheer(); } },
  ];

  L['ba-so'] = [
    { say: 'Bài: tìm 3 số khác nhau điền vào ô trống, cộng lại bằng 6. Khác nhau nghĩa là không có hai số nào giống nhau.',
      run: async (s) => { s.set(`<div class="col">${A.ex('_ + _ + _ = 6', 'e1', 'pop xl')}</div>`); s.on('#e1 .bx', 'pulse'); } },
    { say: 'Bước 1: chọn hai số nhỏ, khác nhau là 0 và 1. Điền 0 vào ô thứ nhất, 1 vào ô thứ hai.',
      run: async (s) => { await s.wait(2400); s.fill('#e1', 0, 0, 'ok'); await s.wait(1400); s.fill('#e1', 2, 1, 'ok'); } },
    { say: 'Bước 2: 0 + 1 = 1. Còn thiếu bao nhiêu để được 6? 6 − 1 = 5. Điền 5 vào ô cuối.',
      run: async (s) => { s.hi('#e1', [0, 1, 2]); await s.wait(800); s.sub('#e1', 0, 2, 1); await s.wait(4200); s.hi('#e1', []); s.fill('#e1', 4, 5, 'ok'); } },
    { say: 'Bước 3: kiểm tra hai việc. Một: 0 + 1 + 5 = 6, tổng đúng. Hai: 0, 1, 5 là ba số khác nhau. Tuyệt!',
      run: async (s) => { s.add(`<div class="checks"><span class="pop d3">${A.mark(true)} Tổng bằng 6</span><span class="pop" style="--i:12">${A.mark(true)} 0, 1, 5 khác nhau</span></div>`, '.col'); s.cheer(); } },
    { say: 'Cách khác cũng đúng, ví dụ 1 + 2 + 3 = 6.',
      run: async (s) => { s.set(`<div class="col">${A.ex('1 + 2 + 3 = 6', '', 'pop xl')}</div>`); } },
    { say: 'Bạn Nam viết 2 + 2 + 1 = 5. Tổng đúng, nhưng có hai số 2 giống nhau. Chưa đúng yêu cầu!',
      run: async (s) => { s.set(`<div class="col">${A.ex('2 + 2 + 1 = 5', 'e2', 'pop xl')}</div>`); await s.wait(3800); s.on('#e2 [data-i="0"]', 'dup'); s.on('#e2 [data-i="2"]', 'dup'); } },
    { say: 'Sửa lại: 0 + 1 + 4 = 5. Ba số khác nhau rồi. Con nhớ kiểm tra cả hai việc nhé!',
      run: async (s) => { s.set(`<div class="col">${A.ex('0 + 1 + 4 = 5', '', 'pop xl')}</div>`); s.cheer(); } },
  ];

  function eqBoxes(vals) {
    return `<div class="eqb">${[0, 1, 2, 3, 4].map((i) => `<span class="eqc ${i % 2 ? 'opc' : ''}">${vals ? vals[i] : ''}</span>`).join('')}</div>`;
  }

  root.LESSONS = L;
})(typeof window !== 'undefined' ? window : globalThis);
