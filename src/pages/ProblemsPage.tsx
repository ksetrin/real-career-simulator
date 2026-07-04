import { useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useGameStore } from "../shared/store/useGameStore";
import { useSessionStore } from "../shared/store/useSessionStore";
import { useSolveProblem } from "../features/solve-problem/model/useSolveProblem";
import { MAX_FOCUS_CAPACITY } from "../shared/constants/economy";
import { GRADE_LABELS, gradeFromTier } from "../shared/constants/gradeSystem";

const HIGHLIGHT_KEYWORDS = [
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "break",
  "continue",
  "true",
  "false",
  "null",
  "undefined",
  "class",
  "new",
  "async",
  "await",
  "try",
  "catch",
];

// Single linear-scan tokenizer: matches comments, strings, keywords and numbers
// in one pass so inserted <span> markup is never re-scanned by a later pass
// (a sequential multi-pass approach previously let the "numbers" pass match the
// literal "600" inside an already-inserted "font-weight: 600;" style, corrupting the tag).
const HIGHLIGHT_TOKEN_REGEX = new RegExp(
  `(?<comment>//.*)` +
    `|(?<quote>['"\`])(?<str>.*?)\\k<quote>` +
    `|\\b(?<keyword>${HIGHLIGHT_KEYWORDS.join("|")})\\b` +
    `|\\b(?<number>\\d+)\\b`,
  "g",
);

const highlightCode = (code: string) => {
  if (!code) return "";

  // Escape HTML characters safely
  const html = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return html.replace(HIGHLIGHT_TOKEN_REGEX, (match, ...args) => {
    const groups = args[args.length - 1] as Record<string, string | undefined>;
    if (groups.comment !== undefined) {
      return `<span style="color: var(--ink-04); font-style: italic;">${groups.comment}</span>`;
    }
    if (groups.quote !== undefined) {
      return `<span style="color: var(--amber);">${groups.quote}${groups.str}${groups.quote}</span>`;
    }
    if (groups.keyword !== undefined) {
      return `<span style="color: var(--orange-dim); font-weight: 600;">${groups.keyword}</span>`;
    }
    if (groups.number !== undefined) {
      return `<span style="color: var(--teal); font-weight: 600;">${groups.number}</span>`;
    }
    return match;
  });
};

export const ProblemsPage = () => {
  const setCurrentView = useGameStore((s) => s.actions.setCurrentView);
  const problemEvaluations = useSessionStore((s) => s.problemEvaluations);

  const {
    problem,
    setProblem,
    availableProblems,
    userCode,
    setUserCode,
    isAnalyzing,
    evaluation,
    error,
    currentFocus,
    handleEvaluate,
    handleClaim,
    nextProblem,
    totalProblems,
    selectedTier,
    changeTier,
    maxUnlockedTier,
    consoleOutput,
    setConsoleOutput,
    handleRunCode,
    testResults,
    activeTab,
    setActiveTab,
  } = useSolveProblem();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (textareaRef.current && preRef.current && gutterRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // 1. Support Tab key indentation
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const val = e.currentTarget.value;
      const newValue = val.substring(0, start) + "  " + val.substring(end);
      setUserCode(newValue);

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart =
            textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }

    // 2. Keyboard shortcuts
    // Ctrl + Enter to run local test suite
    if (e.key === "Enter" && e.ctrlKey) {
      e.preventDefault();
      handleRunCode();
    }
    // Cmd + Enter (Mac) or Ctrl + Shift + Enter (non-Mac) to submit to Oracle
    if (e.key === "Enter" && (e.metaKey || (e.ctrlKey && e.shiftKey))) {
      e.preventDefault();
      handleEvaluate();
    }
  };

  return (
    <div
      className="layout"
      style={{ overflow: "hidden", gridTemplateColumns: "1fr" }}
    >
      <main
        className="panel center"
        style={{
          padding: 0,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div className="panel-head">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setCurrentView("studio")}
            style={{ marginRight: 6 }}
          >
            ← Studio
          </button>
          <span className="label">Live Code Arena</span>
          <span className="sub">· Monaco sandbox · JS · TS</span>
          <span className="grow"></span>
          <span className={`pill-tag${currentFocus < 5 ? " rust" : " amber"}`}>
            {currentFocus}/{MAX_FOCUS_CAPACITY} ep
          </span>
        </div>

        <div className="code-layout">
          {/* Problem list */}
          <div className="prob-list">
            <div className="prob-head">
              <span className="label">Набор задач</span>
              <span className="pill">{totalProblems} задач</span>
            </div>
            <div className="prob-filters">
              {(["all", 1, 2, 3, 4] as const).map((tier) => {
                const tierLocked = tier !== "all" && tier > maxUnlockedTier;
                const requiredGrade = tier !== "all" ? gradeFromTier(tier - 1) : null;
                const lockTitle = requiredGrade
                  ? `Открывается на ранге ${GRADE_LABELS[requiredGrade]}`
                  : undefined;
                return (
                  <button
                    key={tier}
                    className={selectedTier === tier ? "active" : ""}
                    onClick={() => changeTier(tier)}
                    disabled={isAnalyzing || tierLocked}
                    title={tierLocked ? lockTitle : undefined}
                    style={
                      tierLocked
                        ? { opacity: 0.35, cursor: "not-allowed", filter: "grayscale(1)" }
                        : undefined
                    }
                  >
                    {tier === "all" ? "Все" : `T${tier}`}
                    {tierLocked && " 🔒"}
                  </button>
                );
              })}
            </div>
            <div style={{ flex: 1, overflowY: "auto" }}>
              {availableProblems.map((p) => {
                const savedEval = problemEvaluations?.[p.id];
                const isActive = problem.id === p.id;
                const isLocked = p.minLevel > maxUnlockedTier;
                const requiredGrade = gradeFromTier(p.minLevel - 1);
                const lockTitle = requiredGrade
                  ? `Открывается на ранге ${GRADE_LABELS[requiredGrade]}`
                  : undefined;

                let diffClass = "easy";
                if (p.minLevel === 2) diffClass = "medium";
                if (p.minLevel === 3) diffClass = "hard";
                if (p.minLevel >= 4) diffClass = "expert";

                return (
                  <div
                    key={p.id}
                    className={`prob-item ${isActive ? "active" : ""}`}
                    onClick={() => {
                      if (!isAnalyzing) setProblem(p);
                    }}
                    title={isLocked ? lockTitle : undefined}
                    style={
                      isLocked
                        ? { opacity: 0.35, cursor: "not-allowed", filter: "grayscale(1)" }
                        : undefined
                    }
                  >
                    <div className={`diff ${diffClass}`}>T{p.minLevel}</div>
                    <div className="info">
                      <div className="name">
                        {p.topic || "Алгоритмическая задача"}
                      </div>
                      <div className="tags">{p.category}</div>
                    </div>
                    {isLocked && (
                      <div className="solved-mark" style={{ color: "var(--ink-05)" }}>
                        🔒
                      </div>
                    )}
                    {!isLocked && savedEval && (
                      <div
                        className="solved-mark"
                        style={{
                          color:
                            savedEval.score >= 75
                              ? "var(--teal)"
                              : "var(--rust)",
                        }}
                      >
                        {savedEval.score >= 75 ? "✓" : "✗"}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Code arena */}
          <div className="arena-panel" style={{ position: "relative" }}>
            <div className="arena-head">
              <span className="pill-tag teal">{problem.category}</span>
              <span className="pill-tag">Уровень {problem.minLevel}</span>
              <span style={{ flex: 1 }} />
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setCurrentView("dashboard")}
              >
                ← Назад
              </button>
            </div>

            <div className="arena-body">
              <div className="problem-pane">
                <h2>{problem.topic || "Задача"}</h2>
                <div className="desc">{problem.question}</div>
                {problem.answer && (
                  <div className="example">
                    <div className="em-label">Ожидаемый подход</div>
                    {problem.answer}
                  </div>
                )}
              </div>

              <div
                className="editor-pane"
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div className="editor-toolbar">
                  <button className="lang-btn active">JS</button>
                  <button className="lang-btn">TS</button>
                  <span style={{ flex: 1 }} />
                  <button
                    onClick={() => {
                      if (
                        window.confirm(
                          "Сбросить код к шаблону? Прогресс по этой задаче будет удалён.",
                        )
                      ) {
                        setUserCode("");
                      }
                    }}
                    className="btn btn-ghost btn-sm"
                  >
                    ⟲ Сбросить код
                  </button>
                </div>

                <div
                  className="editor-wrap"
                  style={{
                    display: "flex",
                    flex: 1,
                    position: "relative",
                    minHeight: 280,
                  }}
                >
                  {/* Line Numbers Gutter */}
                  <div
                    ref={gutterRef}
                    style={{
                      width: 42,
                      background: "var(--bg-00)",
                      borderRight: "1px solid var(--line)",
                      color: "var(--ink-05)",
                      fontFamily: "var(--font-mono)",
                      fontSize: 12.5,
                      lineHeight: "20px",
                      padding: "14px 0",
                      textAlign: "center",
                      userSelect: "none",
                      overflow: "hidden",
                    }}
                  >
                    {Array.from(
                      { length: Math.max(userCode.split("\n").length, 1) },
                      (_, idx) => (
                        <div key={idx} style={{ height: 20 }}>
                          {String(idx + 1).padStart(2, "0")}
                        </div>
                      ),
                    )}
                  </div>

                  {/* Code Area Wrapper */}
                  <div
                    style={{ position: "relative", flex: 1, height: "100%" }}
                  >
                    {/* Syntax Highlight Overlay */}
                    <pre
                      ref={preRef}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        margin: 0,
                        padding: 14,
                        fontFamily: "var(--font-mono)",
                        fontSize: 12.5,
                        lineHeight: "20px",
                        color: "var(--teal)",
                        whiteSpace: "pre",
                        overflow: "hidden",
                        pointerEvents: "none",
                        background: "transparent",
                      }}
                    >
                      <code
                        dangerouslySetInnerHTML={{
                          __html: highlightCode(userCode) + "\n",
                        }}
                      />
                    </pre>

                    {/* Transparent Interactive Textarea */}
                    <textarea
                      ref={textareaRef}
                      value={userCode}
                      onChange={(e) => setUserCode(e.target.value)}
                      onScroll={handleScroll}
                      onKeyDown={handleKeyDown}
                      placeholder="// Напиши решение здесь...&#10;// Добавь вызовы тестов внизу, например console.log(твояФункция()), и нажми 'Run Code' для выполнения!"
                      disabled={isAnalyzing}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        width: "100%",
                        height: "100%",
                        margin: 0,
                        padding: 14,
                        fontFamily: "var(--font-mono)",
                        fontSize: 12.5,
                        lineHeight: "20px",
                        color: "transparent",
                        caretColor: "var(--teal)",
                        background: "transparent",
                        border: "none",
                        outline: "none",
                        resize: "none",
                        whiteSpace: "pre",
                        overflow: "auto",
                        tabSize: 2,
                      }}
                    />
                  </div>
                </div>

                {error && (
                  <div className="verdict-box crit">
                    <div className="k">Ошибка</div>
                    <div className="v rust" style={{ fontSize: 12 }}>
                      {error}
                    </div>
                  </div>
                )}

                {/* Console & Test Cases Panel */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    background: "var(--bg-00)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-sm)",
                    overflow: "hidden",
                    marginBottom: 12,
                    boxShadow: "inset 0 2px 6px rgba(0,0,0,0.5)",
                  }}
                >
                  {/* Tab Header */}
                  <div
                    style={{
                      display: "flex",
                      background: "var(--bg-01)",
                      borderBottom: "1px solid var(--line)",
                      padding: "0 6px",
                    }}
                  >
                    <button
                      onClick={() => setActiveTab("tests")}
                      style={{
                        appearance: "none",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        padding: "8px 12px",
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        fontWeight: 700,
                        color:
                          activeTab === "tests"
                            ? "var(--teal)"
                            : "var(--ink-04)",
                        borderBottom:
                          activeTab === "tests"
                            ? "2px solid var(--teal)"
                            : "2px solid transparent",
                        transition: "color 100ms ease",
                      }}
                    >
                      ТЕСТ-КЕЙСЫ{" "}
                      {testResults &&
                        `(${testResults.filter((t) => t.passed).length}/${testResults.length})`}
                    </button>
                    <button
                      onClick={() => setActiveTab("console")}
                      style={{
                        appearance: "none",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        padding: "8px 12px",
                        fontFamily: "var(--font-mono)",
                        fontSize: 10,
                        fontWeight: 700,
                        color:
                          activeTab === "console"
                            ? "var(--teal)"
                            : "var(--ink-04)",
                        borderBottom:
                          activeTab === "console"
                            ? "2px solid var(--teal)"
                            : "2px solid transparent",
                        transition: "color 100ms ease",
                      }}
                    >
                      ВЫВОД КОНСОЛИ
                    </button>
                    <span style={{ flex: 1 }} />
                    {consoleOutput && (
                      <button
                        onClick={() => setConsoleOutput(null)}
                        style={{
                          appearance: "none",
                          background: "transparent",
                          border: "none",
                          color: "var(--ink-05)",
                          cursor: "pointer",
                          fontSize: 9,
                          fontFamily: "var(--font-mono)",
                          padding: "0 8px",
                        }}
                      >
                        Очистить лог
                      </button>
                    )}
                  </div>

                  {/* Tab Body */}
                  <div
                    style={{
                      padding: "12px 14px",
                      maxHeight: 180,
                      overflowY: "auto",
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                    }}
                  >
                    {activeTab === "tests" && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 10,
                        }}
                      >
                        {!testResults && (
                          <div
                            style={{
                              color: "var(--ink-04)",
                              fontSize: 11,
                              fontStyle: "italic",
                              textAlign: "center",
                              padding: "10px 0",
                            }}
                          >
                            Тесты ещё не запускались. Нажми 'Run Code' или
                            Ctrl+Enter, чтобы выполнить набор тестов.
                          </div>
                        )}
                        {testResults &&
                          testResults.map((tr, i: number) => (
                            <div
                              key={i}
                              style={{
                                borderBottom:
                                  i < testResults.length - 1
                                    ? "1px dashed var(--bg-01)"
                                    : "none",
                                paddingBottom:
                                  i < testResults.length - 1 ? 8 : 0,
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  marginBottom: 4,
                                }}
                              >
                                <span
                                  style={{
                                    color: "var(--ink-02)",
                                    fontWeight: 600,
                                  }}
                                >
                                  {tr.description}
                                </span>
                                <span
                                  style={{
                                    color: tr.passed
                                      ? "var(--teal)"
                                      : "var(--rust)",
                                    fontSize: 9,
                                    fontWeight: 700,
                                    background: tr.passed
                                      ? "var(--teal-bed)"
                                      : "var(--rust-bed)",
                                    padding: "2px 6px",
                                    borderRadius: 3,
                                    border: `1px solid ${tr.passed ? "var(--teal)" : "var(--rust)"}`,
                                  }}
                                >
                                  {tr.passed ? "✓ ПРОЙДЕН" : "✗ ПРОВАЛЕН"}
                                </span>
                              </div>
                              <div
                                style={{
                                  color: "var(--ink-04)",
                                  fontSize: 9,
                                  marginBottom: 2,
                                }}
                              >
                                Выражение:{" "}
                                <code style={{ color: "var(--ink-03)" }}>
                                  {tr.expression}
                                </code>
                              </div>
                              {!tr.passed && (
                                <div
                                  style={{
                                    background: "rgba(255, 0, 0, 0.05)",
                                    padding: "4px 6px",
                                    borderRadius: 3,
                                    marginTop: 4,
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 2,
                                  }}
                                >
                                  <div
                                    style={{
                                      color: "var(--rust)",
                                      fontSize: 9,
                                    }}
                                  >
                                    Ожидалось: {JSON.stringify(tr.expected)}
                                  </div>
                                  <div
                                    style={{
                                      color: "var(--rust)",
                                      fontSize: 9,
                                    }}
                                  >
                                    Получено: {JSON.stringify(tr.got)}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                      </div>
                    )}

                    {activeTab === "console" && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                          whiteSpace: "pre-wrap",
                        }}
                      >
                        {!consoleOutput && (
                          <div
                            style={{
                              color: "var(--ink-04)",
                              fontSize: 11,
                              fontStyle: "italic",
                              textAlign: "center",
                              padding: "10px 0",
                            }}
                          >
                            Консоль пуста. Используй console.log() для вывода
                            отладочных значений.
                          </div>
                        )}
                        {consoleOutput &&
                          consoleOutput.map((line, i) => {
                            let color = "var(--teal)";
                            if (line.startsWith("[ERR]")) color = "var(--rust)";
                            else if (line.startsWith("[WARN]"))
                              color = "var(--amber)";
                            return (
                              <div key={i} style={{ color, lineHeight: 1.4 }}>
                                {line}
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="editor-footer">
                  <button
                    onClick={handleRunCode}
                    disabled={!userCode.trim() || isAnalyzing}
                    style={{
                      appearance: "none",
                      background: "var(--bg-01)",
                      border: "1px solid var(--line)",
                      borderRadius: "var(--r-sm)",
                      padding: "0 18px",
                      color: "var(--ink-02)",
                      fontFamily: "var(--font-mono)",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor:
                        !userCode.trim() || isAnalyzing
                          ? "not-allowed"
                          : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      height: 48,
                      boxShadow: "0 2px 4px rgba(0,0,0,0.25)",
                      transition: "120ms ease",
                      opacity: !userCode.trim() || isAnalyzing ? 0.4 : 1,
                    }}
                  >
                    ▶ Запустить код
                  </button>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      marginLeft: "auto",
                    }}
                  >
                    <button
                      className="btn btn-ghost"
                      onClick={nextProblem}
                      style={{
                        height: 48,
                        padding: "0 20px",
                        display: "flex",
                        alignItems: "center",
                        fontFamily: "var(--font-sans)",
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      Пропустить
                    </button>
                    <button
                      className="cta-jumbo"
                      onClick={handleEvaluate}
                      disabled={isAnalyzing || !userCode.trim()}
                      style={{
                        opacity: isAnalyzing || !userCode.trim() ? 0.4 : 1,
                      }}
                    >
                      {isAnalyzing ? "Анализ..." : "Отправить Oracle"}{" "}
                      <span className="arrow">›</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Verdict Panel Overlay */}
            {evaluation && (
              <div className="verdict-panel" style={{ display: "flex" }}>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    width: "100%",
                  }}
                >
                  <div
                    className={`verdict-box${evaluation.score >= 75 ? "" : " crit"}`}
                    style={{
                      position: "relative",
                      boxShadow:
                        evaluation.score >= 75
                          ? "0 0 12px var(--teal-bed), inset 0 0 4px var(--teal-bed)"
                          : "0 0 12px var(--rust-bed), inset 0 0 4px var(--rust-bed)",
                      border: `1px solid ${evaluation.score >= 75 ? "var(--teal)" : "var(--rust)"}`,
                      overflow: "hidden",
                    }}
                  >
                    {/* Holographic Scanline Effect */}
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 2,
                        background:
                          evaluation.score >= 75
                            ? "var(--teal)"
                            : "var(--rust)",
                        opacity: 0.15,
                        animation: "holographic-scan 4s linear infinite",
                      }}
                    />
                    <div
                      className="pct"
                      style={{
                        color:
                          evaluation.score >= 75
                            ? "var(--teal)"
                            : "var(--rust)",
                      }}
                    >
                      {evaluation.score}
                    </div>
                    <div
                      className="v"
                      style={{ fontSize: 12, lineHeight: 1.5 }}
                    >
                      {evaluation.feedback}
                    </div>
                  </div>
                  {evaluation.mentorExplanation && (
                    <div className="instruction">
                      <div className="lbl">Анализ Oracle</div>
                      <div className="body">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {evaluation.mentorExplanation}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="cta-jumbo" onClick={handleClaim}>
                      Забрать EXP и дальше <span className="arrow">›</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
