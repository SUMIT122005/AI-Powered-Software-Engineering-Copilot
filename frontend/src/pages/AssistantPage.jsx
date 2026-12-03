import { useState } from "react";
import axios from "axios";

import {
  Bot,
  Code2,
  Bug,
  ShieldCheck,
  Sparkles,
  FileText,
  Send,
  Copy,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Loader2,
  MessageSquare,
  Lightbulb,
  Terminal,
  Wand2,
} from "lucide-react";

const API_BASE_URL = "http://127.0.0.1:8000";

function AIAssistant() {
  const [code, setCode] = useState(`def calculate_total(price, quantity):
    subtotal = price * quantity
    tax = subtotal * 0.18
    return subtotal + tax

total = calculate_total(1000, 2)
print(total)`);

  const [language, setLanguage] = useState("python");
  const [question, setQuestion] = useState("");

  const [selectedAction, setSelectedAction] = useState("explain");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const actions = [
    {
      id: "explain",
      title: "Explain Code",
      description: "Understand what the code does",
      icon: Code2,
    },
    {
      id: "bugs",
      title: "Find Bugs",
      description: "Identify possible bugs",
      icon: Bug,
    },
    {
      id: "security",
      title: "Security Check",
      description: "Find security risks",
      icon: ShieldCheck,
    },
    {
      id: "improve",
      title: "Improve Code",
      description: "Get code improvement ideas",
      icon: Sparkles,
    },
    {
      id: "documentation",
      title: "Documentation",
      description: "Generate documentation",
      icon: FileText,
    },
  ];

  const selectedActionData =
    actions.find((action) => action.id === selectedAction) ||
    actions[0];

  const handleActionChange = (action) => {
    setSelectedAction(action);
    setResult(null);
    setError("");
  };

  const askAssistant = async () => {
    if (!code.trim()) {
      setError("Please enter some source code first.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/assistant`,
        {
          code,
          language,
          action: selectedAction,
          question: question.trim(),
        }
      );

      setResult(response.data);
    } catch (err) {
      console.error("AI Assistant error:", err);

      if (err.response) {
        setError(
          err.response.data?.message ||
            `AI Assistant returned an error (${err.response.status}).`
        );
      } else {
        setError(
          "Unable to connect to the AI Assistant. Make sure your FastAPI backend is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setCode("");
    setQuestion("");
    setResult(null);
    setError("");
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const copyResult = async () => {
    try {
      const text = getResultText();
      await navigator.clipboard.writeText(text);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch (err) {
      console.error("Copy result failed:", err);
    }
  };

  const getResultText = () => {
    if (!result) return "";

    if (typeof result === "string") {
      return result;
    }

    return (
      result.response ||
      result.answer ||
      result.result ||
      result.message ||
      result.documentation ||
      result.explanation ||
      JSON.stringify(result, null, 2)
    );
  };

  const renderResult = () => {
    if (!result) return null;

    const text = getResultText();

    if (typeof text === "string") {
      return text;
    }

    return JSON.stringify(text, null, 2);
  };

  const lineCount = code ? code.split("\n").length : 0;
  const characterCount = code.length;

  return (
    <div className="ai-assistant-page">

      {/* =====================================================
          PAGE STYLES
      ====================================================== */}

      <style>{`
        .ai-assistant-page {
          min-height: 100vh;
          padding: 28px 32px 50px;
          background:
            radial-gradient(
              circle at 80% 0%,
              rgba(99, 102, 241, 0.07),
              transparent 30%
            ),
            #f6f8fc;
          color: #172033;
          box-sizing: border-box;
        }

        .ai-assistant-container {
          max-width: 1500px;
          margin: 0 auto;
        }

        /* HEADER */

        .ai-page-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 24px;
          margin-bottom: 24px;
        }

        .ai-title-section {
          display: flex;
          align-items: flex-start;
          gap: 15px;
        }

        .ai-title-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #10182b;
          color: white;
          box-shadow: 0 8px 22px rgba(16, 24, 43, 0.18);
          flex-shrink: 0;
        }

        .ai-title-section h1 {
          margin: 0;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.5px;
        }

        .ai-title-section p {
          margin: 7px 0 0;
          color: #69758a;
          font-size: 14px;
        }

        .ai-clear-button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 15px;
          border: 1px solid #dce2ec;
          border-radius: 10px;
          background: white;
          color: #4c5870;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .ai-clear-button:hover {
          border-color: #c8d0df;
          background: #f9fafc;
        }

        /* ACTIONS */

        .ai-action-panel {
          background: white;
          border: 1px solid #e0e5ee;
          border-radius: 16px;
          padding: 18px;
          margin-bottom: 20px;
          box-shadow: 0 5px 18px rgba(20, 31, 56, 0.04);
        }

        .ai-panel-label {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 13px;
          color: #303c52;
          font-size: 13px;
          font-weight: 700;
        }

        .ai-action-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 10px;
        }

        .ai-action-card {
          border: 1px solid #e2e7f0;
          background: #fbfcfe;
          border-radius: 12px;
          padding: 13px;
          cursor: pointer;
          text-align: left;
          transition: all 0.2s ease;
          min-height: 82px;
        }

        .ai-action-card:hover {
          transform: translateY(-1px);
          border-color: #bfc9dc;
          box-shadow: 0 5px 15px rgba(30, 41, 59, 0.06);
        }

        .ai-action-card.active {
          border-color: #6366f1;
          background: linear-gradient(
            135deg,
            #f3f3ff,
            #f8f8ff
          );
          box-shadow:
            0 0 0 2px rgba(99, 102, 241, 0.08),
            0 5px 16px rgba(99, 102, 241, 0.08);
        }

        .ai-action-icon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eef1ff;
          color: #5961d8;
          margin-bottom: 8px;
        }

        .ai-action-card.active .ai-action-icon {
          background: #6366f1;
          color: white;
        }

        .ai-action-title {
          display: block;
          color: #1c2638;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 3px;
        }

        .ai-action-description {
          display: block;
          color: #7b879b;
          font-size: 10px;
          line-height: 1.35;
        }

        /* MAIN GRID */

        .ai-workspace {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 20px;
          align-items: stretch;
        }

        .ai-panel {
          background: white;
          border: 1px solid #e0e5ee;
          border-radius: 16px;
          box-shadow: 0 5px 18px rgba(20, 31, 56, 0.04);
          overflow: hidden;
        }

        .ai-panel-header {
          min-height: 58px;
          padding: 13px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid #e8ecf2;
          background: #ffffff;
        }

        .ai-panel-heading {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .ai-panel-heading-icon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f0f2f7;
          color: #48556d;
        }

        .ai-panel-heading strong {
          display: block;
          font-size: 13px;
          color: #202b3d;
        }

        .ai-panel-heading span {
          display: block;
          margin-top: 2px;
          font-size: 10px;
          color: #8993a5;
        }

        .ai-language-select {
          border: 1px solid #dce2eb;
          background: white;
          color: #39455b;
          border-radius: 8px;
          padding: 7px 10px;
          font-size: 11px;
          outline: none;
          cursor: pointer;
        }

        /* CODE EDITOR */

        .ai-editor-wrapper {
          height: 425px;
          display: flex;
          background: #0d1526;
          overflow: hidden;
        }

        .ai-line-numbers {
          width: 48px;
          padding: 16px 8px 16px 0;
          background: #0a1120;
          border-right: 1px solid #202b40;
          color: #526078;
          font-family: "Consolas", "Monaco", monospace;
          font-size: 12px;
          line-height: 1.65;
          text-align: right;
          user-select: none;
          overflow: hidden;
          flex-shrink: 0;
        }

        .ai-line-number {
          height: 19.8px;
        }

        .ai-code-textarea {
          flex: 1;
          width: 100%;
          height: 100%;
          resize: none;
          border: none;
          outline: none;
          padding: 16px;
          background: #0d1526;
          color: #dce6f5;
          font-family: "Consolas", "Monaco", monospace;
          font-size: 13px;
          line-height: 1.65;
          tab-size: 4;
          box-sizing: border-box;
        }

        .ai-code-textarea::selection {
          background: rgba(99, 102, 241, 0.35);
        }

        .ai-editor-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 14px;
          background: #0a1120;
          border-top: 1px solid #202b40;
          color: #71809a;
          font-size: 10px;
        }

        .ai-editor-footer-left,
        .ai-editor-footer-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ai-editor-status {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .ai-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #4ade80;
        }

        .ai-copy-button {
          display: flex;
          align-items: center;
          gap: 6px;
          border: none;
          background: transparent;
          color: #8491a9;
          cursor: pointer;
          font-size: 10px;
        }

        .ai-copy-button:hover {
          color: white;
        }

        /* QUESTION */

        .ai-question-section {
          padding: 14px 16px;
          border-top: 1px solid #e8ecf2;
          background: #fbfcfe;
        }

        .ai-question-label {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #4b5870;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .ai-question-input {
          width: 100%;
          min-height: 72px;
          box-sizing: border-box;
          resize: vertical;
          border: 1px solid #dce2eb;
          border-radius: 9px;
          padding: 10px 12px;
          outline: none;
          background: white;
          color: #29354a;
          font-family: inherit;
          font-size: 12px;
          line-height: 1.5;
        }

        .ai-question-input:focus {
          border-color: #8589e8;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.08);
        }

        /* ASK BUTTON */

        .ai-submit-area {
          display: flex;
          justify-content: flex-end;
          padding: 12px 16px 16px;
          background: #fbfcfe;
        }

        .ai-submit-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-width: 150px;
          border: none;
          border-radius: 9px;
          padding: 11px 18px;
          background: #111a2d;
          color: white;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .ai-submit-button:hover:not(:disabled) {
          background: #202c45;
          transform: translateY(-1px);
          box-shadow: 0 6px 15px rgba(17, 26, 45, 0.18);
        }

        .ai-submit-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .ai-spinner {
          animation: ai-spin 1s linear infinite;
        }

        @keyframes ai-spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        /* RESULT */

        .ai-result-panel {
          min-height: 100%;
          display: flex;
          flex-direction: column;
        }

        .ai-result-body {
          flex: 1;
          min-height: 425px;
          padding: 18px;
          background: #fbfcfe;
        }

        .ai-result-empty {
          min-height: 425px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 30px;
          box-sizing: border-box;
        }

        .ai-result-empty-icon {
          width: 62px;
          height: 62px;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eef1ff;
          color: #6366f1;
          margin-bottom: 16px;
        }

        .ai-result-empty h3 {
          margin: 0;
          color: #29354a;
          font-size: 16px;
        }

        .ai-result-empty p {
          max-width: 380px;
          margin: 8px 0 0;
          color: #7b879b;
          font-size: 12px;
          line-height: 1.6;
        }

        .ai-selected-action {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 9px;
          border-radius: 7px;
          background: #eef1ff;
          color: #5c61c9;
          font-size: 10px;
          font-weight: 700;
          margin-bottom: 13px;
        }

        .ai-answer-card {
          background: white;
          border: 1px solid #e0e5ee;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 3px 12px rgba(20, 31, 56, 0.04);
        }

        .ai-answer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 11px 13px;
          border-bottom: 1px solid #e8ecf2;
        }

        .ai-answer-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          color: #29354a;
        }

        .ai-answer-title-icon {
          color: #6366f1;
        }

        .ai-copy-result {
          display: flex;
          align-items: center;
          gap: 6px;
          border: 1px solid #dce2eb;
          background: white;
          color: #667287;
          border-radius: 7px;
          padding: 6px 9px;
          font-size: 10px;
          cursor: pointer;
        }

        .ai-copy-result:hover {
          background: #f6f7fa;
        }

        .ai-answer-content {
          padding: 16px;
          color: #3d485c;
          font-size: 12px;
          line-height: 1.7;
          white-space: pre-wrap;
          overflow-x: auto;
          max-height: 520px;
          overflow-y: auto;
        }

        /* LOADING */

        .ai-loading {
          min-height: 425px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
        }

        .ai-loading-icon {
          width: 58px;
          height: 58px;
          border-radius: 17px;
          background: #eef1ff;
          color: #6366f1;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 15px;
        }

        .ai-loading h3 {
          margin: 0;
          font-size: 15px;
          color: #2c374a;
        }

        .ai-loading p {
          margin: 7px 0 0;
          color: #7d889b;
          font-size: 11px;
        }

        /* ERROR */

        .ai-error {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px 14px;
          margin-bottom: 14px;
          border-radius: 9px;
          border: 1px solid #fecaca;
          background: #fff7f7;
          color: #b42318;
          font-size: 11px;
          line-height: 1.5;
        }

        /* QUICK PROMPTS */

        .ai-quick-section {
          margin-top: 20px;
          background: white;
          border: 1px solid #e0e5ee;
          border-radius: 16px;
          padding: 16px;
          box-shadow: 0 5px 18px rgba(20, 31, 56, 0.04);
        }

        .ai-quick-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          font-size: 12px;
          font-weight: 700;
          color: #39455b;
        }

        .ai-quick-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .ai-quick-button {
          border: 1px solid #e1e6ef;
          background: #fafbfc;
          color: #667287;
          border-radius: 8px;
          padding: 8px 11px;
          font-size: 10px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .ai-quick-button:hover {
          border-color: #bfc7d7;
          background: white;
          color: #39455b;
        }

        /* RESPONSIVE */

        @media (max-width: 1100px) {
          .ai-action-grid {
            grid-template-columns: repeat(3, 1fr);
          }

          .ai-workspace {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 700px) {
          .ai-assistant-page {
            padding: 18px;
          }

          .ai-page-header {
            flex-direction: column;
          }

          .ai-action-grid {
            grid-template-columns: 1fr 1fr;
          }

          .ai-title-section h1 {
            font-size: 23px;
          }
        }

        @media (max-width: 480px) {
          .ai-action-grid {
            grid-template-columns: 1fr;
          }

          .ai-editor-wrapper {
            height: 360px;
          }
        }
      `}</style>

      <div className="ai-assistant-container">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div className="ai-page-header">

          <div className="ai-title-section">

            <div className="ai-title-icon">
              <Bot size={25} />
            </div>

            <div>
              <h1>AI Assistant</h1>

              <p>
                Intelligent assistance for understanding,
                debugging, securing and improving your code.
              </p>
            </div>

          </div>

          <button
            className="ai-clear-button"
            onClick={clearAll}
            type="button"
          >
            <Trash2 size={15} />
            Clear Workspace
          </button>

        </div>

        {/* =====================================================
            AI ACTIONS
        ====================================================== */}

        <div className="ai-action-panel">

          <div className="ai-panel-label">
            <Wand2 size={15} />
            Choose an AI action
          </div>

          <div className="ai-action-grid">

            {actions.map((action) => {

              const Icon = action.icon;

              return (
                <button
                  key={action.id}
                  type="button"
                  className={`ai-action-card ${
                    selectedAction === action.id
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    handleActionChange(action.id)
                  }
                >

                  <div className="ai-action-icon">
                    <Icon size={16} />
                  </div>

                  <span className="ai-action-title">
                    {action.title}
                  </span>

                  <span className="ai-action-description">
                    {action.description}
                  </span>

                </button>
              );
            })}

          </div>
        </div>

        {/* =====================================================
            WORKSPACE
        ====================================================== */}

        <div className="ai-workspace">

          {/* ===================================================
              LEFT - CODE
          ==================================================== */}

          <div className="ai-panel">

            <div className="ai-panel-header">

              <div className="ai-panel-heading">

                <div className="ai-panel-heading-icon">
                  <Code2 size={16} />
                </div>

                <div>
                  <strong>Source Code</strong>

                  <span>
                    Enter or paste your code
                  </span>
                </div>

              </div>

              <select
                className="ai-language-select"
                value={language}
                onChange={(event) => {
                  setLanguage(event.target.value);
                  setResult(null);
                  setError("");
                }}
              >
                <option value="python">
                  Python
                </option>

                <option value="javascript">
                  JavaScript
                </option>

                <option value="typescript">
                  TypeScript
                </option>

                <option value="java">
                  Java
                </option>

                <option value="cpp">
                  C++
                </option>
              </select>

            </div>

            {/* CODE EDITOR */}

            <div className="ai-editor-wrapper">

              <div className="ai-line-numbers">
                {Array.from(
                  {
                    length: Math.max(lineCount, 1),
                  },
                  (_, index) => (
                    <div
                      key={index}
                      className="ai-line-number"
                    >
                      {index + 1}
                    </div>
                  )
                )}
              </div>

              <textarea
                className="ai-code-textarea"
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setResult(null);
                  setError("");
                }}
                spellCheck={false}
                placeholder="Paste your source code here..."
              />

            </div>

            {/* EDITOR FOOTER */}

            <div className="ai-editor-footer">

              <div className="ai-editor-footer-left">

                <div className="ai-editor-status">
                  <span className="ai-status-dot" />
                  Ready
                </div>

                <span>
                  {language.toUpperCase()}
                </span>

              </div>

              <div className="ai-editor-footer-right">

                <span>
                  {lineCount} lines
                </span>

                <span>
                  {characterCount} characters
                </span>

                <button
                  className="ai-copy-button"
                  type="button"
                  onClick={copyCode}
                >
                  {copied ? (
                    <CheckCircle size={13} />
                  ) : (
                    <Copy size={13} />
                  )}

                  {copied ? "Copied" : "Copy"}
                </button>

              </div>

            </div>

            {/* QUESTION */}

            <div className="ai-question-section">

              <div className="ai-question-label">
                <MessageSquare size={14} />
                Optional question
              </div>

              <textarea
                className="ai-question-input"
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                placeholder={
                  selectedAction === "explain"
                    ? "Example: Explain this function step by step..."
                    : selectedAction === "bugs"
                    ? "Example: What bugs could occur in this code?"
                    : selectedAction === "security"
                    ? "Example: Are there any security vulnerabilities?"
                    : selectedAction === "improve"
                    ? "Example: How can I improve this code?"
                    : "Example: Generate clear documentation for this code..."
                }
              />

            </div>

            {/* ASK BUTTON */}

            <div className="ai-submit-area">

              <button
                className="ai-submit-button"
                onClick={askAssistant}
                disabled={loading || !code.trim()}
                type="button"
              >

                {loading ? (
                  <>
                    <Loader2
                      size={16}
                      className="ai-spinner"
                    />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Ask AI Assistant
                  </>
                )}

              </button>

            </div>

          </div>

          {/* ===================================================
              RIGHT - RESULT
          ==================================================== */}

          <div className="ai-panel ai-result-panel">

            <div className="ai-panel-header">

              <div className="ai-panel-heading">

                <div className="ai-panel-heading-icon">
                  <Bot size={16} />
                </div>

                <div>
                  <strong>AI Response</strong>

                  <span>
                    {selectedActionData.title}
                  </span>
                </div>

              </div>

              {result && (
                <button
                  className="ai-copy-result"
                  type="button"
                  onClick={copyResult}
                >
                  {copied ? (
                    <CheckCircle size={12} />
                  ) : (
                    <Copy size={12} />
                  )}

                  {copied ? "Copied" : "Copy"}
                </button>
              )}

            </div>

            <div className="ai-result-body">

              {/* ERROR */}

              {error && (
                <div className="ai-error">
                  <AlertTriangle size={16} />

                  <span>{error}</span>
                </div>
              )}

              {/* LOADING */}

              {loading && !error && (
                <div className="ai-loading">

                  <div className="ai-loading-icon">
                    <Loader2
                      size={27}
                      className="ai-spinner"
                    />
                  </div>

                  <h3>
                    AI is analyzing your code
                  </h3>

                  <p>
                    Please wait while the assistant
                    prepares your response.
                  </p>

                </div>
              )}

              {/* EMPTY */}

              {!loading && !result && !error && (
                <div className="ai-result-empty">

                  <div className="ai-result-empty-icon">
                    <Bot size={30} />
                  </div>

                  <h3>
                    Ready to help
                  </h3>

                  <p>
                    Enter your code, choose an AI action,
                    and ask the assistant to analyze it.
                    Your response will appear here.
                  </p>

                </div>
              )}

              {/* RESULT */}

              {!loading && result && !error && (
                <>

                  <div className="ai-selected-action">
                    <selectedActionData.icon
                      size={13}
                    />

                    {selectedActionData.title}
                  </div>

                  <div className="ai-answer-card">

                    <div className="ai-answer-header">

                      <div className="ai-answer-title">

                        <Sparkles
                          size={15}
                          className="ai-answer-title-icon"
                        />

                        AI Analysis

                      </div>

                      <button
                        className="ai-copy-result"
                        type="button"
                        onClick={copyResult}
                      >
                        <Copy size={12} />
                        Copy Response
                      </button>

                    </div>

                    <div className="ai-answer-content">
                      {renderResult()}
                    </div>

                  </div>

                </>
              )}

            </div>

          </div>

        </div>

        {/* =====================================================
            QUICK PROMPTS
        ====================================================== */}

        <div className="ai-quick-section">

          <div className="ai-quick-heading">
            <Lightbulb size={15} />
            Quick prompts
          </div>

          <div className="ai-quick-grid">

            <button
              className="ai-quick-button"
              type="button"
              onClick={() => {
                setSelectedAction("explain");
                setQuestion(
                  "Explain this code step by step in simple terms."
                );
              }}
            >
              Explain this code simply
            </button>

            <button
              className="ai-quick-button"
              type="button"
              onClick={() => {
                setSelectedAction("bugs");
                setQuestion(
                  "Find possible bugs and explain how to fix them."
                );
              }}
            >
              Find possible bugs
            </button>

            <button
              className="ai-quick-button"
              type="button"
              onClick={() => {
                setSelectedAction("security");
                setQuestion(
                  "Check this code for security vulnerabilities."
                );
              }}
            >
              Check security
            </button>

            <button
              className="ai-quick-button"
              type="button"
              onClick={() => {
                setSelectedAction("improve");
                setQuestion(
                  "Suggest practical improvements for this code."
                );
              }}
            >
              Improve my code
            </button>

            <button
              className="ai-quick-button"
              type="button"
              onClick={() => {
                setSelectedAction("documentation");
                setQuestion(
                  "Generate clear documentation for this code."
                );
              }}
            >
              Generate documentation
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}

export default AIAssistant;