
let allQuestions = [];
let d = [];
let i = 0;
let s = 0;
let lock = false;
let wrongNotes = [];
let mode = "전체 문제";

fetch('questions.json').then(r => r.json()).then(x => {
  allQuestions = x;
  startFullQuiz();
});

function startFullQuiz() {
  d = shuffle([...allQuestions]);
  i = 0;
  s = 0;
  lock = false;
  wrongNotes = [];
  mode = "전체 문제";
  restoreQuizScreen();
  show();
}

function startWrongQuiz() {
  if (wrongNotes.length === 0) return;

  d = wrongNotes.map(w => w.originalQuestion);
  i = 0;
  s = 0;
  lock = false;
  wrongNotes = [];
  mode = "틀린 문제 다시 풀기";
  restoreQuizScreen();
  show();
}

function restoreQuizScreen() {
  document.body.innerHTML = `
    <div class="wrap">
      <div class="card">
        <h1>화재대응 1급 필기</h1>
        <div id="status"></div>
        <div class="bar"><div id="bar"></div></div>

        <img id="img" class="img">

        <div class="qbox">
          <div id="qnum"></div>
          <div id="qtext"></div>
        </div>

        <div id="opts"></div>
        <div id="res"></div>
        <button id="next">다음</button>
      </div>
    </div>
  `;

  document.getElementById('next').onclick = () => {
    i++;
    if (i >= d.length) {
      showResult();
    } else {
      show();
    }
  };
}

function shuffle(arr) {
  for (let j = arr.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [arr[j], arr[k]] = [arr[k], arr[j]];
  }
  return arr;
}

function show() {
  lock = false;
  let q = d[i];

  document.getElementById('status').innerText =
    mode + ' | ' + (i + 1) + '/' + d.length + ' | 현재 점수: ' + s;

  document.getElementById('bar').style.width = (i / d.length * 100) + '%';

  document.getElementById('qnum').innerText = q.number + '.';
  document.getElementById('qtext').innerText = q.question;

  let im = document.getElementById('img');
  if (q.image) {
    im.src = 'images/' + q.image;
    im.style.display = 'block';
  } else {
    im.style.display = 'none';
  }

  let html = '';
  q.options.forEach((o, idx) => {
    html += `<button class="opt" onclick="ans(this, ${idx + 1})">${idx + 1}. ${escapeHtml(o)}</button>`;
  });

  document.getElementById('opts').innerHTML = html;
  document.getElementById('res').innerHTML = '';
}

function norm(a) {
  return String(a).match(/[1-4]/)?.[0];
}

function ans(btn, n) {
  if (lock) return;
  lock = true;

  let q = d[i];
  let a = norm(q.answer);

  if (String(n) == a) {
    s++;
    btn.classList.add('correct');
    document.getElementById('res').innerText = '정답 (정답: ' + a + '번)';
  } else {
    btn.classList.add('wrong');
    document.getElementById('res').innerText = '오답 (정답: ' + a + '번)';

    wrongNotes.push({
      originalQuestion: q,
      number: q.number,
      question: q.question,
      options: q.options,
      selected: n,
      answer: a,
      image: q.image
    });
  }

  document.querySelectorAll('.opt').forEach((b, idx) => {
    if (String(idx + 1) == a) b.classList.add('correct');
    b.disabled = true;
  });

  document.getElementById('status').innerText =
    mode + ' | ' + (i + 1) + '/' + d.length + ' | 현재 점수: ' + s;
}

function showResult() {
  let rate = Math.round((s / d.length) * 100);

  let retryButton = '';
  if (wrongNotes.length > 0) {
    retryButton = `<button class="retryWrong" onclick="startWrongQuiz()">틀린 문제만 다시 풀기 (${wrongNotes.length}문제)</button>`;
  } else {
    retryButton = `<p class="ok">틀린 문제가 없습니다.</p>`;
  }

  let wrongHtml = '';
  if (wrongNotes.length > 0) {
    wrongHtml = `
      <div class="wrongList">
        <h2>이번 회차 오답 (${wrongNotes.length}개)</h2>
        ${wrongNotes.map((w, idx) => `
          <div class="wrongItem">
            <div class="wrongTitle">${idx + 1}. ${escapeHtml(w.number)}번</div>
            ${w.image ? `<img class="wrongImg" src="images/${escapeHtml(w.image)}">` : ''}
            <div class="wrongQ">${escapeHtml(w.question)}</div>
            <div class="wrongOptions">
              ${w.options.map((o, oi) => `
                <div class="${String(oi + 1) === String(w.answer) ? 'answerLine' : ''}">
                  ${oi + 1}. ${escapeHtml(o)}
                </div>
              `).join('')}
            </div>
            <div class="wrongAnswer">내 답: ${escapeHtml(w.selected)}번 / 정답: ${escapeHtml(w.answer)}번</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  document.body.innerHTML = `
    <div class="wrap">
      <div class="card">
        <h1>화재대응 1급 필기</h1>
        <div class="resultBox">
          <h2>${escapeHtml(mode)} 결과</h2>
          <div class="score">${s}/${d.length}</div>
          <div>정답률 ${rate}%</div>
        </div>

        ${retryButton}
        <button class="restart" onclick="startFullQuiz()">전체 248문제 다시 풀기</button>

        ${wrongHtml}
      </div>
    </div>
  `;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
