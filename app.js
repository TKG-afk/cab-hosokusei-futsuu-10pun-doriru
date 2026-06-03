const EXAM_SECONDS = 15 * 60;
const WARNING_SECONDS = 5 * 60;
const QUESTION_COUNT = 40;
const QUESTION_BANK_SIZE = 100;
const DIFFICULTIES = ["普通", "少し難しい"];
const QUESTION_TYPES = ["位置移動", "回転", "白黒反転", "形の循環", "個数増減", "複合変化", "対応関係", "二段変化"];

const POSITIONS = {
  tl: "left:28%;top:28%",
  tr: "left:72%;top:28%",
  br: "left:72%;top:72%",
  bl: "left:28%;top:72%",
  top: "left:50%;top:24%",
  right: "left:76%;top:50%",
  bottom: "left:50%;top:76%",
  left: "left:24%;top:50%",
  center: "left:50%;top:50%"
};

const POSITION_LABELS = {
  tl: "左上",
  tr: "右上",
  br: "右下",
  bl: "左下",
  top: "上",
  right: "右",
  bottom: "下",
  left: "左",
  center: "中央"
};

const SHAPE_LABELS = {
  circle: "丸",
  square: "四角",
  triangle: "三角"
};

const TONE_LABELS = {
  black: "黒",
  white: "白"
};

const ARROW_LABELS = {
  up: "上矢印",
  right: "右矢印",
  down: "下矢印",
  left: "左矢印"
};

const app = document.querySelector("#app");

const state = {
  current: 0,
  answers: {},
  startedAt: Date.now(),
  timerId: null
};

function card(content, extra = "") {
  return `<div class="rule-card ${extra}">${content}</div>`;
}

function missingCard() {
  return card('<span class="missing-mark">?</span>', "missing-card");
}

function dot(pos, tone = "black") {
  return `<span class="viz-dot ${tone}" style="${POSITIONS[pos]}"></span>`;
}

function shape(type, tone = "black", pos = "center") {
  return `<span class="viz-shape ${type} ${tone}" style="${POSITIONS[pos]}"></span>`;
}

function arrowShape(dir) {
  return `<span class="viz-arrow dir-${dir}">${{ up: "↑", right: "→", down: "↓", left: "←" }[dir]}</span>`;
}

function numberCard(value) {
  return card(`<span class="viz-number">${value}</span>`);
}

function countShapes(type, count, tone = "black") {
  return card(`<div class="shape-count">${Array.from({ length: count }, () => `<span class="mini-shape ${type} ${tone}"></span>`).join("")}</div>`);
}

function splitCard(top, bottom) {
  return `<div class="split-rule-card"><div>${renderCell(top, true)}</div><div>${renderCell(bottom, true)}</div></div>`;
}

function sequence(cells) {
  return `<div class="rule-sequence">${cells.map((cell, index) => `${index ? '<span class="rule-arrow">→</span>' : ""}${cell}`).join("")}</div>`;
}

function relation(left, right, lowerLeft, lowerRight) {
  return `<div class="relation-visual">
    <div class="relation-row"><span>A</span>${renderCell(left)}<span class="rule-arrow">→</span>${renderCell(right)}</div>
    <div class="relation-row"><span>B</span>${renderCell(lowerLeft)}<span class="rule-arrow">→</span>${renderCell(lowerRight)}</div>
  </div>`;
}

function renderCell(item, nested = false) {
  if (!item) return missingCard();
  if (item.kind === "missing") return missingCard();
  if (item.kind === "dot") return card(dot(item.pos, item.tone || "black"));
  if (item.kind === "shape") return card(shape(item.shape, item.tone || "black", item.pos || "center"));
  if (item.kind === "arrow") return card(arrowShape(item.dir));
  if (item.kind === "count") return countShapes(item.shape, item.count, item.tone || "black");
  if (item.kind === "number") return numberCard(item.value);
  if (item.kind === "split") return splitCard(item.top, item.bottom);
  if (nested && item.kind === "raw") return item.html;
  return card(`<span class="viz-label">${item.label || ""}</span>`);
}

function itemLabel(item) {
  if (!item) return "?";
  if (item.kind === "dot") return `${POSITION_LABELS[item.pos]}の${TONE_LABELS[item.tone || "black"]}点`;
  if (item.kind === "shape") return `${item.pos ? `${POSITION_LABELS[item.pos]}の` : ""}${TONE_LABELS[item.tone || "black"]}${SHAPE_LABELS[item.shape]}`;
  if (item.kind === "arrow") return ARROW_LABELS[item.dir];
  if (item.kind === "count") return `${TONE_LABELS[item.tone || "black"]}${SHAPE_LABELS[item.shape]}${item.count}個`;
  if (item.kind === "number") return String(item.value);
  if (item.kind === "split") return `上段:${itemLabel(item.top)} / 下段:${itemLabel(item.bottom)}`;
  return item.label || "?";
}

function signature(item) {
  if (!item) return "missing";
  return JSON.stringify(item);
}

function rotateList(list, index) {
  return list[((index % list.length) + list.length) % list.length];
}

function shuffleRandom(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makeChoices(correct, candidates) {
  const seen = new Set([signature(correct)]);
  const picked = [correct];

  candidates.forEach((candidate) => {
    const sig = signature(candidate);
    if (picked.length < 5 && !seen.has(sig)) {
      picked.push(candidate);
      seen.add(sig);
    }
  });

  const fallback = [
    { kind: "shape", shape: "circle", tone: "black" },
    { kind: "shape", shape: "circle", tone: "white" },
    { kind: "shape", shape: "square", tone: "black" },
    { kind: "shape", shape: "triangle", tone: "black" },
    { kind: "dot", pos: "center", tone: "black" },
    { kind: "arrow", dir: "right" },
    { kind: "count", shape: "circle", count: 4, tone: "black" }
  ];

  fallback.forEach((candidate) => {
    const sig = signature(candidate);
    if (picked.length < 5 && !seen.has(sig)) {
      picked.push(candidate);
      seen.add(sig);
    }
  });

  return shuffleRandom(picked);
}

function buildQuestion(id, type, difficulty, visual, correct, candidates, title, explanation) {
  const choices = makeChoices(correct, candidates);
  return {
    id: `q${String(id).padStart(3, "0")}`,
    category: `${type} / ${difficulty}`,
    type,
    difficulty,
    title,
    text: "下の並びを見て、? に入るものを選びなさい。",
    visual,
    choices: choices.map(itemLabel),
    choiceVisuals: choices.map(renderCell),
    answer: choices.findIndex((choice) => signature(choice) === signature(correct)),
    explanation
  };
}

function buildPositionQuestion(id, difficulty, n) {
  const corners = ["tl", "tr", "br", "bl"];
  const step = difficulty === "少し難しい" ? 2 : 1;
  const toneFlip = difficulty === "少し難しい";
  const start = n % corners.length;
  const items = [0, 1, 2, 3].map((i) => ({
    kind: "dot",
    pos: rotateList(corners, start + i * step),
    tone: toneFlip && i % 2 ? "white" : "black"
  }));
  const correct = {
    kind: "dot",
    pos: rotateList(corners, start + 4 * step),
    tone: toneFlip && 4 % 2 ? "white" : "black"
  };
  const candidates = corners.flatMap((pos) => [
    { kind: "dot", pos, tone: "black" },
    { kind: "dot", pos, tone: "white" }
  ]);
  const visual = sequence([...items.map(renderCell), missingCard()]);
  const title = difficulty === "少し難しい" ? "位置移動と白黒の同時変化" : "点の位置移動";
  const explanation = difficulty === "少し難しい"
    ? "点の位置が一定間隔で移動し、色も黒と白で交互に変わります。位置と色を別々に追うと見抜きやすいです。"
    : "点が四隅を一定方向に1つずつ移動しています。次の位置を同じ方向に進めます。";
  return buildQuestion(id, "位置移動", difficulty, visual, correct, candidates, title, explanation);
}

function buildRotationQuestion(id, difficulty, n) {
  const dirs = ["up", "right", "down", "left"];
  const step = difficulty === "少し難しい" ? -1 : 1;
  const start = n % dirs.length;
  const items = [0, 1, 2, 3].map((i) => ({ kind: "arrow", dir: rotateList(dirs, start + i * step) }));
  const correct = { kind: "arrow", dir: rotateList(dirs, start + 4 * step) };
  const candidates = dirs.map((dir) => ({ kind: "arrow", dir }));
  const visual = sequence([...items.map(renderCell), missingCard()]);
  const title = difficulty === "少し難しい" ? "反時計回りの回転" : "90度ずつ回転";
  const explanation = "矢印の向きが毎回90度ずつ回転しています。回転方向を決めて、次の向きを選びます。";
  return buildQuestion(id, "回転", difficulty, visual, correct, candidates, title, explanation);
}

function buildColorQuestion(id, difficulty, n) {
  const shapes = difficulty === "少し難しい" ? ["circle", "square", "triangle"] : ["circle"];
  const start = n % shapes.length;
  const items = [0, 1, 2, 3].map((i) => ({
    kind: "shape",
    shape: rotateList(shapes, start + i),
    tone: i % 2 ? "white" : "black"
  }));
  const correct = {
    kind: "shape",
    shape: rotateList(shapes, start + 4),
    tone: 4 % 2 ? "white" : "black"
  };
  const candidates = ["circle", "square", "triangle"].flatMap((shapeName) => [
    { kind: "shape", shape: shapeName, tone: "black" },
    { kind: "shape", shape: shapeName, tone: "white" }
  ]);
  const visual = sequence([...items.map(renderCell), missingCard()]);
  const title = difficulty === "少し難しい" ? "形の循環と白黒反転" : "白黒の交互変化";
  const explanation = difficulty === "少し難しい"
    ? "形は丸・四角・三角で循環し、色は黒白で交互に変わります。2つの法則を分けて見ます。"
    : "同じ形のまま、色だけが黒と白で交互に変わっています。";
  return buildQuestion(id, "白黒反転", difficulty, visual, correct, candidates, title, explanation);
}

function buildShapeCycleQuestion(id, difficulty, n) {
  const cycle = difficulty === "少し難しい" ? ["circle", "triangle", "square", "triangle"] : ["circle", "triangle", "square"];
  const start = n % cycle.length;
  const items = [0, 1, 2, 3, 4].map((i) => ({ kind: "shape", shape: rotateList(cycle, start + i), tone: "black" }));
  const correct = { kind: "shape", shape: rotateList(cycle, start + 5), tone: "black" };
  const candidates = ["circle", "square", "triangle"].map((shapeName) => ({ kind: "shape", shape: shapeName, tone: "black" }));
  const visual = sequence([...items.map(renderCell), missingCard()]);
  const title = difficulty === "少し難しい" ? "4拍の形の循環" : "形の循環";
  const explanation = "図形の種類が一定の順番で繰り返されています。何番目の形が次に来るかを数えます。";
  return buildQuestion(id, "形の循環", difficulty, visual, correct, candidates, title, explanation);
}

function buildCountQuestion(id, difficulty, n) {
  const shapeName = rotateList(["circle", "square", "triangle"], n);
  const delta = difficulty === "少し難しい" ? 2 : 1;
  const start = difficulty === "少し難しい" ? 1 + (n % 2) : 1;
  const items = [0, 1, 2, 3].map((i) => ({ kind: "count", shape: shapeName, count: start + i * delta, tone: "black" }));
  const correct = { kind: "count", shape: shapeName, count: start + 4 * delta, tone: "black" };
  const candidates = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((count) => ({ kind: "count", shape: shapeName, count, tone: "black" }));
  const visual = sequence([...items.map(renderCell), missingCard()]);
  const title = difficulty === "少し難しい" ? "個数が2個ずつ増える" : "個数が1個ずつ増える";
  const explanation = `図形の個数が毎回${delta}個ずつ増えています。次の個数を同じ増え方で求めます。`;
  return buildQuestion(id, "個数増減", difficulty, visual, correct, candidates, title, explanation);
}

function buildCompositeQuestion(id, difficulty, n) {
  const positions = ["tl", "tr", "br", "bl"];
  const shapes = ["circle", "square", "triangle"];
  const items = [0, 1, 2, 3].map((i) => ({
    kind: "shape",
    shape: rotateList(shapes, n + i),
    tone: difficulty === "少し難しい" && i % 2 ? "white" : "black",
    pos: rotateList(positions, n + i)
  }));
  const correct = {
    kind: "shape",
    shape: rotateList(shapes, n + 4),
    tone: difficulty === "少し難しい" && 4 % 2 ? "white" : "black",
    pos: rotateList(positions, n + 4)
  };
  const candidates = positions.flatMap((pos) => shapes.map((shapeName) => ({
    kind: "shape",
    shape: shapeName,
    tone: difficulty === "少し難しい" && pos === "tr" ? "white" : "black",
    pos
  })));
  const visual = sequence([...items.map(renderCell), missingCard()]);
  const title = difficulty === "少し難しい" ? "位置・形・色の複合変化" : "位置と形の複合変化";
  const explanation = difficulty === "少し難しい"
    ? "位置、形、色が同時に変化します。位置は四隅を進み、形は循環し、色は交互に変わります。"
    : "位置は四隅を移動し、形も一定の順番で変わります。2つの法則を別々に追います。";
  return buildQuestion(id, "複合変化", difficulty, visual, correct, candidates, title, explanation);
}

function buildRelationQuestion(id, difficulty, n) {
  const baseShape = rotateList(["circle", "square", "triangle"], n);
  const otherShape = rotateList(["square", "triangle", "circle"], n);
  const leftA = { kind: "shape", shape: baseShape, tone: "black", pos: "left" };
  const rightA = difficulty === "少し難しい"
    ? { kind: "shape", shape: otherShape, tone: "white", pos: "right" }
    : { kind: "shape", shape: baseShape, tone: "black", pos: "right" };
  const leftB = { kind: "shape", shape: otherShape, tone: "black", pos: "left" };
  const correct = difficulty === "少し難しい"
    ? { kind: "shape", shape: baseShape, tone: "white", pos: "right" }
    : { kind: "shape", shape: otherShape, tone: "black", pos: "right" };
  const candidates = ["circle", "square", "triangle"].flatMap((shapeName) => [
    { kind: "shape", shape: shapeName, tone: "black", pos: "right" },
    { kind: "shape", shape: shapeName, tone: "white", pos: "right" }
  ]);
  const visual = relation(leftA, rightA, leftB, { kind: "missing" });
  const title = difficulty === "少し難しい" ? "対応関係の形と色" : "対応関係の位置移動";
  const explanation = difficulty === "少し難しい"
    ? "Aの変化と同じように、位置を右へ移し、形を入れ替え、色を白にします。"
    : "Aでは図形が左から右へ移動しています。Bにも同じ関係を当てはめます。";
  return buildQuestion(id, "対応関係", difficulty, visual, correct, candidates, title, explanation);
}

function buildSplitQuestion(id, difficulty, n) {
  const topShapes = ["circle", "square", "triangle"];
  const bottomShape = rotateList(["circle", "square", "triangle"], n + 1);
  const items = [0, 1, 2].map((i) => ({
    kind: "split",
    top: { kind: "shape", shape: rotateList(topShapes, n + i), tone: i % 2 ? "white" : "black" },
    bottom: { kind: "count", shape: bottomShape, count: difficulty === "少し難しい" ? 2 + i * 2 : 1 + i, tone: "black" }
  }));
  const correct = {
    kind: "split",
    top: { kind: "shape", shape: rotateList(topShapes, n + 3), tone: 3 % 2 ? "white" : "black" },
    bottom: { kind: "count", shape: bottomShape, count: difficulty === "少し難しい" ? 8 : 4, tone: "black" }
  };
  const candidates = [
    correct,
    { kind: "split", top: { kind: "shape", shape: rotateList(topShapes, n + 2), tone: "black" }, bottom: { kind: "count", shape: bottomShape, count: 4, tone: "black" } },
    { kind: "split", top: { kind: "shape", shape: rotateList(topShapes, n + 3), tone: "black" }, bottom: { kind: "count", shape: bottomShape, count: 5, tone: "black" } },
    { kind: "split", top: { kind: "shape", shape: rotateList(topShapes, n + 1), tone: "white" }, bottom: { kind: "count", shape: bottomShape, count: 3, tone: "black" } },
    { kind: "split", top: { kind: "shape", shape: rotateList(topShapes, n + 3), tone: "white" }, bottom: { kind: "count", shape: bottomShape, count: difficulty === "少し難しい" ? 6 : 2, tone: "black" } }
  ];
  const visual = sequence([...items.map(renderCell), missingCard()]);
  const title = difficulty === "少し難しい" ? "二段の複合法則" : "二段の法則";
  const explanation = difficulty === "少し難しい"
    ? "上段は形と白黒が変化し、下段は個数が2個ずつ増えています。上下を別々に処理します。"
    : "上段は形が循環し、下段は個数が1個ずつ増えます。二段を別々に読むと解きやすいです。";
  return buildQuestion(id, "二段変化", difficulty, visual, correct, candidates, title, explanation);
}

function buildQuestionBank() {
  const builders = {
    位置移動: buildPositionQuestion,
    回転: buildRotationQuestion,
    白黒反転: buildColorQuestion,
    形の循環: buildShapeCycleQuestion,
    個数増減: buildCountQuestion,
    複合変化: buildCompositeQuestion,
    対応関係: buildRelationQuestion,
    二段変化: buildSplitQuestion
  };
  const bank = [];

  for (let i = 0; i < QUESTION_BANK_SIZE; i += 1) {
    const id = i + 1;
    const difficulty = i < QUESTION_BANK_SIZE / 2 ? "普通" : "少し難しい";
    const type = QUESTION_TYPES[i % QUESTION_TYPES.length];
    bank.push(builders[type](id, difficulty, i + 5));
  }

  return bank;
}

function selectBalancedQuestions(bank) {
  const perDifficulty = QUESTION_COUNT / DIFFICULTIES.length;
  const selected = [];

  DIFFICULTIES.forEach((difficulty) => {
    const categories = shuffleRandom(QUESTION_TYPES);
    const baseCount = Math.floor(perDifficulty / categories.length);
    const remainder = perDifficulty % categories.length;
    const bucket = [];

    categories.forEach((type, index) => {
      const take = baseCount + (index < remainder ? 1 : 0);
      const candidates = bank.filter((question) => question.difficulty === difficulty && question.type === type);
      bucket.push(...shuffleRandom(candidates).slice(0, take));
    });

    selected.push(...bucket);
  });

  return shuffleRandom(selected).slice(0, QUESTION_COUNT);
}

const questionBank = buildQuestionBank();
let questions = selectBalancedQuestions(questionBank);

function cloneTemplate(selector) {
  return document.querySelector(selector).content.cloneNode(true);
}

function route() {
  const hash = window.location.hash || "#exam";
  clearInterval(state.timerId);

  if (hash.startsWith("#review")) {
    renderReview();
    return;
  }

  if (hash === "#result") {
    renderResult();
    return;
  }

  renderExam();
}

function renderExam() {
  app.replaceChildren(cloneTemplate("#exam-template"));
  state.timerId = setInterval(updateTimer, 1000);
  paintQuestion();
  updateTimer();

  app.querySelector("[data-choice-form]").addEventListener("change", (event) => {
    state.answers[questions[state.current].id] = Number(event.target.value);
  });
  app.querySelector("[data-prev]").addEventListener("click", goPrev);
  app.querySelector("[data-next]").addEventListener("click", goNext);
  app.querySelector("[data-reset]").addEventListener("click", resetExam);
}

function paintQuestion() {
  const question = questions[state.current];
  app.querySelector("[data-current-question]").textContent = state.current + 1;
  app.querySelector("[data-progress-text]").textContent = `${state.current + 1} / ${questions.length}`;
  app.querySelector("[data-progress-bar]").style.width = `${((state.current + 1) / questions.length) * 100}%`;
  app.querySelector("[data-question-text]").textContent = question.text;
  const visual = app.querySelector("[data-question-visual]");
  visual.innerHTML = question.visual || "";
  visual.hidden = !question.visual;

  const form = app.querySelector("[data-choice-form]");
  form.replaceChildren();

  question.choices.forEach((choice, index) => {
    const id = `${question.id}-${index}`;
    const label = document.createElement("label");
    label.className = question.choiceVisuals ? "choice visual-choice" : "choice";
    label.htmlFor = id;
    label.innerHTML = `
      <input id="${id}" type="radio" name="answer" value="${index}" />
      <span class="choice-content">
        <strong>${String.fromCharCode(65 + index)}</strong>
        ${question.choiceVisuals ? question.choiceVisuals[index] : ""}
        ${question.choiceVisuals ? "" : `<span>${choice}</span>`}
      </span>
    `;
    form.append(label);
  });

  const selected = state.answers[question.id];
  if (selected !== undefined) {
    form.querySelector(`input[value="${selected}"]`).checked = true;
  }

  app.querySelector("[data-prev]").disabled = state.current === 0;
  app.querySelector("[data-next]").textContent =
    state.current === questions.length - 1 ? "回答して終了する" : "次へ進む";
}

function goNext() {
  if (state.current >= questions.length - 1) {
    window.location.hash = "#result";
    return;
  }
  state.current += 1;
  paintQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goPrev() {
  if (state.current === 0) return;
  state.current -= 1;
  paintQuestion();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetExam() {
  questions = selectBalancedQuestions(questionBank);
  state.current = 0;
  state.answers = {};
  state.startedAt = Date.now();
  window.location.hash = "#exam";
  if (app.querySelector("[data-choice-form]")) {
    paintQuestion();
    updateTimer();
  }
}

function updateTimer() {
  const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
  const left = EXAM_SECONDS - elapsed;
  const absLeft = Math.max(0, left);
  const minutes = String(Math.floor(absLeft / 60)).padStart(2, "0");
  const seconds = String(absLeft % 60).padStart(2, "0");
  const timer = app.querySelector(".floating-timer");
  const timeTarget = app.querySelector("[data-time-left]");
  const statusTarget = app.querySelector("[data-time-status]");

  if (!timer || !timeTarget || !statusTarget) return;

  timeTarget.textContent = `${minutes}:${seconds}`;
  if (left <= 0) {
    timer.dataset.timerState = "over";
    statusTarget.textContent = "終了してください";
  } else if (left <= WARNING_SECONDS) {
    timer.dataset.timerState = "warning";
    statusTarget.textContent = "残り5分以内";
  } else {
    timer.dataset.timerState = "safe";
    statusTarget.textContent = "";
  }
}

function getScore() {
  const correct = questions.filter((question) => state.answers[question.id] === question.answer).length;
  return {
    correct,
    total: questions.length,
    percent: Math.round((correct / questions.length) * 100)
  };
}

function renderResult() {
  app.replaceChildren(cloneTemplate("#result-template"));
  const score = getScore();
  const meter = app.querySelector(".score-meter");
  meter.style.setProperty("--score-deg", `${score.percent * 3.6}deg`);
  app.querySelector("[data-score-percent]").textContent = `${score.percent}%`;
  app.querySelector("[data-result-message]").textContent = `${score.correct} / ${score.total}問正解。${resultMessage(score.percent)}`;

  const list = app.querySelector("[data-result-list]");
  questions.forEach((question, index) => {
    const selected = state.answers[question.id];
    const isCorrect = selected === question.answer;
    const row = document.createElement("article");
    row.className = "result-row";
    row.innerHTML = `
      <span class="result-badge ${isCorrect ? "correct" : "wrong"}">${isCorrect ? "正解" : "復習"}</span>
      <div>
        <h3>問${index + 1} ${question.title}</h3>
        <p>${question.category} / あなたの回答: ${selectedText(question, selected)}</p>
      </div>
      <a class="primary-link" href="#review-${question.id}">解説</a>
    `;
    list.append(row);
  });

  app.querySelector("[data-review-all]").addEventListener("click", () => {
    window.location.hash = "#review";
  });
  app.querySelector("[data-retry]").addEventListener("click", resetExam);
}

function resultMessage(percent) {
  if (percent >= 80) return "CAB法則性をかなり安定して読めています。複合法則もこの調子で反復しましょう。";
  if (percent >= 60) return "基本の見方はできています。位置、形、色、個数を別々に追う練習を続けると安定します。";
  return "まずは1つの変化だけを見つける練習から始めましょう。解説で、どの要素が変化しているか確認してください。";
}

function renderReview() {
  app.replaceChildren(cloneTemplate("#review-template"));
  const list = app.querySelector("[data-review-list]");
  questions.forEach((question, index) => {
    const selected = state.answers[question.id];
    const isCorrect = selected === question.answer;
    const card = document.createElement("article");
    card.className = "review-card";
    card.id = `review-${question.id}`;
    card.innerHTML = `
      <div class="review-meta">
        <span>問${index + 1}</span>
        <span>${question.category}</span>
        <span class="${isCorrect ? "correct-text" : "wrong-text"}">${isCorrect ? "正解" : "要復習"}</span>
      </div>
      <h2>${question.title}</h2>
      <p class="question-text">${question.text}</p>
      <div class="rule-visual">${question.visual || ""}</div>
      <div class="answer-block">
        <div class="answer-box">
          <span class="answer-label">あなたの回答</span>
          <p>${selectedText(question, selected)}</p>
        </div>
        <div class="answer-box">
          <span class="answer-label">正解</span>
          <p class="correct-text">${question.choices[question.answer]}</p>
        </div>
        <div class="answer-box">
          <span class="answer-label">解説</span>
          <p>${question.explanation}</p>
        </div>
      </div>
    `;
    list.append(card);
  });

  const targetId = window.location.hash.replace("#", "");
  if (targetId.startsWith("review-")) {
    requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

function selectedText(question, selected) {
  return selected === undefined ? "未回答" : question.choices[selected];
}

window.addEventListener("hashchange", route);
route();
