const EXAM_SECONDS = 10 * 60;
const WARNING_SECONDS = 5 * 60;

const baseQuestions = [
  {
    id: "q01",
    category: "位置移動",
    title: "点の時計回り移動",
    text: "次の並びの ? に入る図を選びなさい。\n左上の点 → 右上の点 → 右下の点 → ?",
    choices: ["左下の点", "中央の点", "右上の点", "左上の点"],
    answer: 0,
    explanation: "点は四隅を時計回りに1つずつ移動しています。右下の次は左下です。"
  },
  {
    id: "q02",
    category: "位置移動",
    title: "点の反時計回り移動",
    text: "次の並びの ? に入る図を選びなさい。\n右上の点 → 左上の点 → 左下の点 → ?",
    choices: ["右下の点", "中央の点", "右上の点", "左上の点"],
    answer: 0,
    explanation: "点は四隅を反時計回りに移動しています。左下の次は右下です。"
  },
  {
    id: "q03",
    category: "位置移動",
    title: "1つ飛ばしの移動",
    text: "次の並びの ? に入る図を選びなさい。\n左上の点 → 右下の点 → 左上の点 → ?",
    choices: ["右下の点", "右上の点", "左下の点", "中央の点"],
    answer: 0,
    explanation: "左上と右下を交互に移動しています。3番目が左上なので、次は右下です。"
  },
  {
    id: "q04",
    category: "回転",
    title: "矢印の90度回転",
    text: "次の並びの ? に入る記号を選びなさい。\n↑ → → → ↓ → ?",
    choices: ["←", "↑", "→", "↓"],
    answer: 0,
    explanation: "矢印は毎回90度ずつ時計回りに回転しています。↓の次は←です。"
  },
  {
    id: "q05",
    category: "回転",
    title: "矢印の反時計回り回転",
    text: "次の並びの ? に入る記号を選びなさい。\n→ → ↑ → ← → ?",
    choices: ["↓", "→", "↑", "←"],
    answer: 0,
    explanation: "矢印は毎回90度ずつ反時計回りに回転しています。←の次は↓です。"
  },
  {
    id: "q06",
    category: "白黒反転",
    title: "塗りの交互変化",
    text: "次の並びの ? に入る図形を選びなさい。\n● → ○ → ● → ?",
    choices: ["○", "●", "□", "■"],
    answer: 0,
    explanation: "塗りつぶしと白抜きが交互に出ています。●の次は○です。"
  },
  {
    id: "q07",
    category: "白黒反転",
    title: "形は同じで塗りだけ変化",
    text: "次の並びの ? に入る図形を選びなさい。\n■ → □ → ■ → □ → ?",
    choices: ["■", "□", "●", "△"],
    answer: 0,
    explanation: "四角形のまま、黒と白が交互に変わります。□の次は■です。"
  },
  {
    id: "q08",
    category: "形の変化",
    title: "丸と四角の交互変化",
    text: "次の並びの ? に入る図形を選びなさい。\n● → ■ → ● → ■ → ?",
    choices: ["●", "■", "▲", "◆"],
    answer: 0,
    explanation: "丸、四角、丸、四角と交互に並んでいます。次は丸です。"
  },
  {
    id: "q09",
    category: "形の変化",
    title: "3種類の循環",
    text: "次の並びの ? に入る図形を選びなさい。\n● → ▲ → ■ → ● → ▲ → ?",
    choices: ["■", "●", "▲", "◆"],
    answer: 0,
    explanation: "●、▲、■の3種類が同じ順番で繰り返されています。▲の次は■です。"
  },
  {
    id: "q10",
    category: "個数増減",
    title: "点の数が1つずつ増える",
    text: "次の並びの ? に入る図を選びなさい。\n● → ●● → ●●● → ?",
    choices: ["●●●●", "●●", "●●●●●", "●"],
    answer: 0,
    explanation: "点の数が1個、2個、3個と1つずつ増えています。次は4個です。"
  },
  {
    id: "q11",
    category: "個数増減",
    title: "点の数が1つずつ減る",
    text: "次の並びの ? に入る図を選びなさい。\n●●●●● → ●●●● → ●●● → ?",
    choices: ["●●", "●", "●●●●", "●●●"],
    answer: 0,
    explanation: "点の数が5個、4個、3個と1つずつ減っています。次は2個です。"
  },
  {
    id: "q12",
    category: "個数増減",
    title: "2つずつ増える",
    text: "次の並びの ? に入る図を選びなさい。\n● → ●●● → ●●●●● → ?",
    choices: ["●●●●●●●", "●●●●", "●●●●●●", "●●"],
    answer: 0,
    explanation: "点の数が1、3、5と2つずつ増えています。次は7個です。"
  },
  {
    id: "q13",
    category: "複合変化",
    title: "形と塗りが同時に変化",
    text: "次の並びの ? に入る図形を選びなさい。\n● → □ → ● → □ → ?",
    choices: ["●", "□", "○", "■"],
    answer: 0,
    explanation: "黒丸と白四角が交互に出ています。□の次は●です。"
  },
  {
    id: "q14",
    category: "複合変化",
    title: "形は循環、塗りは交互",
    text: "次の並びの ? に入る図形を選びなさい。\n● → △ → ■ → ○ → ▲ → ?",
    choices: ["□", "●", "△", "■"],
    answer: 0,
    explanation: "形は丸、三角、四角の順で循環し、塗りは黒、白、黒、白と交互です。6番目は白四角です。"
  },
  {
    id: "q15",
    category: "数列型",
    title: "差が一定の数列",
    text: "次の並びの ? に入る数を選びなさい。\n3 → 7 → 11 → 15 → ?",
    choices: ["19", "18", "20", "21"],
    answer: 0,
    explanation: "毎回4ずつ増えています。15 + 4 = 19です。"
  },
  {
    id: "q16",
    category: "数列型",
    title: "差が増える数列",
    text: "次の並びの ? に入る数を選びなさい。\n2 → 5 → 9 → 14 → ?",
    choices: ["20", "19", "21", "18"],
    answer: 0,
    explanation: "増え方が+3、+4、+5と1ずつ大きくなっています。次は+6なので20です。"
  },
  {
    id: "q17",
    category: "数列型",
    title: "2倍して1を足す",
    text: "次の並びの ? に入る数を選びなさい。\n1 → 3 → 7 → 15 → ?",
    choices: ["31", "30", "32", "29"],
    answer: 0,
    explanation: "前の数を2倍して1を足しています。15 × 2 + 1 = 31です。"
  },
  {
    id: "q18",
    category: "対応関係",
    title: "左右反転の対応",
    text: "AとBの関係と同じになるように、? に入るものを選びなさい。\nA: 左上の点 → 右上の点\nB: 左下の点 → ?",
    choices: ["右下の点", "左上の点", "右上の点", "中央の点"],
    answer: 0,
    explanation: "Aでは左から右へ水平移動しています。同じ関係なら左下は右下になります。"
  },
  {
    id: "q19",
    category: "対応関係",
    title: "上下反転の対応",
    text: "AとBの関係と同じになるように、? に入るものを選びなさい。\nA: 上の点 → 下の点\nB: 左上の点 → ?",
    choices: ["左下の点", "右上の点", "右下の点", "中央の点"],
    answer: 0,
    explanation: "Aでは上下が反転しています。左上を上下反転すると左下です。"
  },
  {
    id: "q20",
    category: "対応関係",
    title: "塗り反転の対応",
    text: "AとBの関係と同じになるように、? に入る図形を選びなさい。\nA: ● → ○\nB: ■ → ?",
    choices: ["□", "■", "○", "●"],
    answer: 0,
    explanation: "Aでは形は同じで、塗りが黒から白に反転しています。■は□になります。"
  },
  {
    id: "q21",
    category: "回転",
    title: "180度回転",
    text: "AとBの関係と同じになるように、? に入る矢印を選びなさい。\nA: ↑ → ↓\nB: → → ?",
    choices: ["←", "→", "↑", "↓"],
    answer: 0,
    explanation: "Aでは矢印が180度回転しています。→を180度回転すると←です。"
  },
  {
    id: "q22",
    category: "位置と塗り",
    title: "移動と反転の同時処理",
    text: "次の並びの ? に入る状態を選びなさい。\n左上の黒点 → 右上の白点 → 右下の黒点 → ?",
    choices: ["左下の白点", "左下の黒点", "中央の白点", "左上の白点"],
    answer: 0,
    explanation: "位置は時計回りに移動し、色は黒と白が交互に反転しています。次は左下の白点です。"
  },
  {
    id: "q23",
    category: "位置と形",
    title: "2つの規則を同時に見る",
    text: "次の並びの ? に入る状態を選びなさい。\n左上の● → 右上の▲ → 右下の■ → ?",
    choices: ["左下の●", "左下の▲", "中央の■", "左上の●"],
    answer: 0,
    explanation: "位置は時計回りに移動し、形は●、▲、■の順で循環しています。次は左下の●です。"
  },
  {
    id: "q24",
    category: "組み合わせ",
    title: "2列を別々に読む",
    text: "次の並びの ? に入る組み合わせを選びなさい。\n上段: ● → ○ → ● → ?\n下段: ▲ → ▲▲ → ▲▲▲ → ?",
    choices: ["上段○ / 下段▲▲▲▲", "上段● / 下段▲▲", "上段○ / 下段▲", "上段□ / 下段▲▲▲▲"],
    answer: 0,
    explanation: "上段は黒白が交互、下段は三角が1個ずつ増えています。次は上段○、下段4個です。"
  },
  {
    id: "q25",
    category: "総合",
    title: "循環と増減の複合",
    text: "次の並びの ? に入る図を選びなさい。\n● → ▲▲ → ■■■ → ●●●● → ?",
    choices: ["▲▲▲▲▲", "■■■■", "●●●●●", "▲▲▲"],
    answer: 0,
    explanation: "形は●、▲、■の順で循環し、個数は1、2、3、4と増えています。次は▲が5個です。"
  }
];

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

function card(content, extra = "") {
  return `<div class="rule-card ${extra}">${content}</div>`;
}

function missingCard() {
  return card("<span class=\"missing-mark\">?</span>", "missing-card");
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
  return `<div class="split-rule-card"><div>${top}</div><div>${bottom}</div></div>`;
}

function sequence(cells) {
  return `<div class="rule-sequence">${cells.map((cell, index) => `${index ? "<span class=\"rule-arrow\">→</span>" : ""}${cell}`).join("")}</div>`;
}

function relation(left, right, lowerLeft, lowerRight) {
  return `<div class="relation-visual">
    <div class="relation-row"><span>A</span>${left}<span class="rule-arrow">→</span>${right}</div>
    <div class="relation-row"><span>B</span>${lowerLeft}<span class="rule-arrow">→</span>${lowerRight}</div>
  </div>`;
}

function choiceVisual(text) {
  if (text.includes("左上")) return card(dot("tl"));
  if (text.includes("右上")) return card(dot("tr"));
  if (text.includes("右下")) return card(dot("br"));
  if (text.includes("左下")) return card(dot("bl"));
  if (text.includes("中央")) return card(dot("center"));
  if (text === "←") return card(arrowShape("left"));
  if (text === "→") return card(arrowShape("right"));
  if (text === "↑") return card(arrowShape("up"));
  if (text === "↓") return card(arrowShape("down"));
  if (text === "●") return card(shape("circle", "black"));
  if (text === "○") return card(shape("circle", "white"));
  if (text === "■") return card(shape("square", "black"));
  if (text === "□") return card(shape("square", "white"));
  if (text === "▲") return card(shape("triangle", "black"));
  if (text === "△") return card(shape("triangle", "white"));
  if (/^●+$/.test(text)) return countShapes("circle", text.length, "black");
  if (/^▲+$/.test(text)) return countShapes("triangle", text.length, "black");
  if (/^■+$/.test(text)) return countShapes("square", text.length, "black");
  if (/^\d+$/.test(text)) return numberCard(text);
  return card(`<span class="viz-label">${text}</span>`);
}

function addVisuals() {
  const byId = Object.fromEntries(baseQuestions.map((question) => [question.id, question]));
  const set = (id, visual, choiceVisuals = null, text = "下の並びを見て、? に入るものを選びなさい。") => {
    byId[id].text = text;
    byId[id].visual = visual;
    byId[id].choiceVisuals = choiceVisuals || byId[id].choices.map(choiceVisual);
  };

  set("q01", sequence([card(dot("tl")), card(dot("tr")), card(dot("br")), missingCard()]));
  set("q02", sequence([card(dot("tr")), card(dot("tl")), card(dot("bl")), missingCard()]));
  set("q03", sequence([card(dot("tl")), card(dot("br")), card(dot("tl")), missingCard()]));
  set("q04", sequence([card(arrowShape("up")), card(arrowShape("right")), card(arrowShape("down")), missingCard()]));
  set("q05", sequence([card(arrowShape("right")), card(arrowShape("up")), card(arrowShape("left")), missingCard()]));
  set("q06", sequence([card(shape("circle", "black")), card(shape("circle", "white")), card(shape("circle", "black")), missingCard()]));
  set("q07", sequence([card(shape("square", "black")), card(shape("square", "white")), card(shape("square", "black")), card(shape("square", "white")), missingCard()]));
  set("q08", sequence([card(shape("circle", "black")), card(shape("square", "black")), card(shape("circle", "black")), card(shape("square", "black")), missingCard()]));
  set("q09", sequence([card(shape("circle", "black")), card(shape("triangle", "black")), card(shape("square", "black")), card(shape("circle", "black")), card(shape("triangle", "black")), missingCard()]));
  set("q10", sequence([countShapes("circle", 1), countShapes("circle", 2), countShapes("circle", 3), missingCard()]));
  set("q11", sequence([countShapes("circle", 5), countShapes("circle", 4), countShapes("circle", 3), missingCard()]));
  set("q12", sequence([countShapes("circle", 1), countShapes("circle", 3), countShapes("circle", 5), missingCard()]));
  set("q13", sequence([card(shape("circle", "black")), card(shape("square", "white")), card(shape("circle", "black")), card(shape("square", "white")), missingCard()]));
  set("q14", sequence([card(shape("circle", "black")), card(shape("triangle", "white")), card(shape("square", "black")), card(shape("circle", "white")), card(shape("triangle", "black")), missingCard()]));
  set("q15", sequence([numberCard(3), numberCard(7), numberCard(11), numberCard(15), missingCard()]));
  set("q16", sequence([numberCard(2), numberCard(5), numberCard(9), numberCard(14), missingCard()]));
  set("q17", sequence([numberCard(1), numberCard(3), numberCard(7), numberCard(15), missingCard()]));
  set("q18", relation(card(dot("tl")), card(dot("tr")), card(dot("bl")), missingCard()), null, "AとBが同じ関係になるように、? に入るものを選びなさい。");
  set("q19", relation(card(dot("top")), card(dot("bottom")), card(dot("tl")), missingCard()), null, "AとBが同じ関係になるように、? に入るものを選びなさい。");
  set("q20", relation(card(shape("circle", "black")), card(shape("circle", "white")), card(shape("square", "black")), missingCard()), null, "AとBが同じ関係になるように、? に入るものを選びなさい。");
  set("q21", relation(card(arrowShape("up")), card(arrowShape("down")), card(arrowShape("right")), missingCard()), null, "AとBが同じ関係になるように、? に入るものを選びなさい。");
  set("q22", sequence([card(dot("tl", "black")), card(dot("tr", "white")), card(dot("br", "black")), missingCard()]), [
    card(dot("bl", "white")),
    card(dot("bl", "black")),
    card(dot("center", "white")),
    card(dot("tl", "white"))
  ]);
  set("q23", sequence([card(shape("circle", "black", "tl")), card(shape("triangle", "black", "tr")), card(shape("square", "black", "br")), missingCard()]), [
    card(shape("circle", "black", "bl")),
    card(shape("triangle", "black", "bl")),
    card(shape("square", "black", "center")),
    card(shape("circle", "black", "tl"))
  ]);
  set("q24", sequence([
    splitCard(card(shape("circle", "black")), countShapes("triangle", 1)),
    splitCard(card(shape("circle", "white")), countShapes("triangle", 2)),
    splitCard(card(shape("circle", "black")), countShapes("triangle", 3)),
    splitCard(missingCard(), missingCard())
  ]), [
    splitCard(card(shape("circle", "white")), countShapes("triangle", 4)),
    splitCard(card(shape("circle", "black")), countShapes("triangle", 2)),
    splitCard(card(shape("circle", "white")), countShapes("triangle", 1)),
    splitCard(card(shape("square", "white")), countShapes("triangle", 4))
  ]);
  set("q25", sequence([countShapes("circle", 1), countShapes("triangle", 2), countShapes("square", 3), countShapes("circle", 4), missingCard()]), [
    countShapes("triangle", 5),
    countShapes("square", 4),
    countShapes("circle", 5),
    countShapes("triangle", 3)
  ]);
}

addVisuals();

function shuffleQuestions(source) {
  const result = [...source];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

let questions = shuffleQuestions(baseQuestions);

const app = document.querySelector("#app");

const state = {
  current: 0,
  answers: {},
  startedAt: Date.now(),
  timerId: null
};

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
  questions = shuffleQuestions(baseQuestions);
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
  if (percent >= 80) return "普通レベルのCAB法則性をかなり安定して読めています。複合変化も同じ調子で反復しましょう。";
  if (percent >= 60) return "基本の見分け方はできています。位置、形、塗り、個数を別々に見るとさらに安定します。";
  return "まずは1つの規則だけを素早く見つける練習から始めましょう。解説でどの要素が変化しているか確認してください。";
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
