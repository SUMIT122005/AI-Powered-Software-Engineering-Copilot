import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  Bug,
  Play,
  Copy,
  Trash2,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  ShieldAlert,
  Code2,
  ChevronDown,
  Loader2,
  Sparkles,
  FileWarning,
  Info,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const LANGUAGE_OPTIONS = [
  {
    value: "python",
    label: "Python",
    extension: "py",
    sample: `def divide(a, b):
    return a / 0

def add_item(item, items=[]):
    items.append(item)
    return items

value = eval("2 + 2")

try:
    print("testing")
except:
    pass`,
  },
  {
    value: "javascript",
    label: "JavaScript",
    extension: "js",
    sample: `function divide(a, b) {
  return a / 0;
}

const password = "admin123";

function process(input) {
  return eval(input);
}

console.log("testing");`,
  },
  {
    value: "java",
    label: "Java",
    extension: "java",
    sample: `public class Example {
    public static void main(String[] args) {
        String password = "admin123";

        int value = 10 / 0;

        System.out.println(value);
    }
}`,
  },
  {
    value: "cpp",
    label: "C++",
    extension: "cpp",
    sample: `#include <iostream>
#include <cstdlib>

int main() {
    int value = 10 / 0;

    char *buffer = new char[100];

    strcpy(buffer, "testing");

    std::cout << value << std::endl;

    return 0;
}`,
  },
];

function getLanguageLabel(language) {
  return (
    LANGUAGE_OPTIONS.find((item) => item.value === language)?.label ||
    language ||
    "Unknown"
  );
}

function normalizeSeverity(severity) {
  const value = String(severity || "").toLowerCase();

  if (
    value.includes("critical") ||
    value.includes("high") ||
    value.includes("error")
  ) {
    return "high";
  }

  if (
    value.includes("medium") ||
    value.includes("warning") ||
    value.includes("warn")
  ) {
    return "medium";
  }

  return "low";
}

function SeverityBadge({ severity }) {
  const level = normalizeSeverity(severity);

  const config = {
    high: {
      label: "High",
      className: "bug-severity bug-severity-high",
      icon: XCircle,
    },
    medium: {
      label: "Medium",
      className: "bug-severity bug-severity-medium",
      icon: AlertTriangle,
    },
    low: {
      label: "Low",
      className: "bug-severity bug-severity-low",
      icon: Info,
    },
  };

  const item = config[level];
  const Icon = item.icon;

  return (
    <span className={item.className}>
      <Icon size={13} />
      {item.label}
    </span>
  );
}

function SummaryCard({ icon: Icon, label, value, type }) {
  return (
    <div className={`bug-summary-card ${type || ""}`}>
      <div className="bug-summary-icon">
        <Icon size={18} />
      </div>

      <div className="bug-summary-content">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

export default function BugDetectionPage() {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(LANGUAGE_OPTIONS[0].sample);
  const [bugs, setBugs] = useState([]);
  const [hasScanned, setHasScanned] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const textareaRef = useRef(null);
  const lineNumberRef = useRef(null);

  const currentLanguage = useMemo(
    () =>
      LANGUAGE_OPTIONS.find((item) => item.value === language) ||
      LANGUAGE_OPTIONS[0],
    [language]
  );

  const lineCount = Math.max(code.split("\n").length, 1);

  const lineNumbers = useMemo(
    () => Array.from({ length: lineCount }, (_, index) => index + 1),
    [lineCount]
  );

  const totalBugs = bugs.length;

  const highCount = bugs.filter(
    (bug) => normalizeSeverity(bug.severity) === "high"
  ).length;

  const mediumCount = bugs.filter(
    (bug) => normalizeSeverity(bug.severity) === "medium"
  ).length;

  const lowCount = bugs.filter(
    (bug) => normalizeSeverity(bug.severity) === "low"
  ).length;

  useEffect(() => {
    const textarea = textareaRef.current;
    const numbers = lineNumberRef.current;

    if (!textarea || !numbers) return;

    numbers.scrollTop = textarea.scrollTop;
  }, [code]);

  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value;

    setLanguage(selectedLanguage);
    setBugs([]);
    setHasScanned(false);
    setError("");

    const selected = LANGUAGE_OPTIONS.find(
      (item) => item.value === selectedLanguage
    );

    if (selected) {
      setCode(selected.sample);
    }
  };

  const handleCodeChange = (event) => {
    setCode(event.target.value);

    if (hasScanned) {
      setHasScanned(false);
      setBugs([]);
    }

    if (error) {
      setError("");
    }
  };

  const handleEditorScroll = () => {
    if (!textareaRef.current || !lineNumberRef.current) return;

    lineNumberRef.current.scrollTop = textareaRef.current.scrollTop;
  };

  const handleCopyCode = async () => {
    if (!code.trim()) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch (err) {
      console.error("Unable to copy code:", err);
    }
  };

  const handleClear = () => {
    setCode("");
    setBugs([]);
    setHasScanned(false);
    setError("");
  };

  const handleScan = async () => {
    if (!code.trim()) {
      setError("Please enter source code before starting bug detection.");
      return;
    }

    setIsScanning(true);
    setError("");
    setHasScanned(false);
    setBugs([]);

    try {
      const response = await axios.post(`${API_URL}/api/bugs`, {
        code,
        language,
      });

      const data = response.data || {};

      const receivedBugs = Array.isArray(data.bugs) ? data.bugs : [];

      setBugs(receivedBugs);
      setHasScanned(true);
    } catch (err) {
      console.error("Bug detection error:", err);

      let message =
        "Unable to connect to the bug detection server. Please make sure the backend is running.";

      if (err.response?.data?.detail) {
        message = err.response.data.detail;
      } else if (err.response?.data?.message) {
        message = err.response.data.message;
      }

      setError(message);
    } finally {
      setIsScanning(false);
    }
  };

  const getBugTitle = (bug) => {
    return bug.type || bug.title || bug.name || "Potential Bug";
  };

  const getBugMessage = (bug) => {
    return (
      bug.message ||
      bug.description ||
      bug.detail ||
      "A potential programming issue was detected."
    );
  };

  const getBugLine = (bug) => {
    return bug.line || bug.line_number || bug.lineNumber || null;
  };

  return (
    <div className="bug-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .bug-page {
          min-height: 100vh;
          background:
            radial-gradient(circle at top right, rgba(99, 102, 241, 0.05), transparent 32%),
            #f5f7fb;
          color: #0f172a;
          padding: 34px 36px 48px;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        .bug-container {
          max-width: 1500px;
          margin: 0 auto;
        }

        .bug-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 24px;
          margin-bottom: 30px;
        }

        .bug-header-left {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .bug-header-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #111827;
          color: white;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12);
          flex-shrink: 0;
        }

        .bug-eyebrow {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #64748b;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .bug-title {
          margin: 0;
          font-size: clamp(30px, 3vw, 42px);
          line-height: 1.05;
          letter-spacing: -0.035em;
          font-weight: 800;
          color: #0f172a;
        }

        .bug-subtitle {
          margin: 10px 0 0;
          color: #64748b;
          font-size: 15px;
          line-height: 1.6;
          max-width: 650px;
        }

        .bug-scan-button {
          border: 0;
          border-radius: 11px;
          padding: 13px 18px;
          min-height: 46px;
          background: #0f172a;
          color: white;
          font-weight: 700;
          font-size: 13px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          cursor: pointer;
          box-shadow: 0 8px 18px rgba(15, 23, 42, 0.14);
          transition:
            transform 0.18s ease,
            box-shadow 0.18s ease,
            opacity 0.18s ease;
        }

        .bug-scan-button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 11px 24px rgba(15, 23, 42, 0.18);
        }

        .bug-scan-button:disabled {
          cursor: not-allowed;
          opacity: 0.58;
          box-shadow: none;
        }

        .bug-workspace {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(440px, 0.9fr);
          gap: 24px;
          align-items: start;
        }

        .bug-panel {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          overflow: hidden;
          box-shadow:
            0 1px 2px rgba(15, 23, 42, 0.03),
            0 8px 30px rgba(15, 23, 42, 0.035);
        }

        .bug-panel-header {
          min-height: 82px;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 1px solid #e8edf3;
          background: #ffffff;
        }

        .bug-panel-title {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .bug-panel-title-icon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background: #f1f5f9;
          color: #475569;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bug-panel-title h2 {
          margin: 0;
          font-size: 15px;
          font-weight: 800;
          color: #0f172a;
        }

        .bug-panel-title p {
          margin: 3px 0 0;
          color: #94a3b8;
          font-size: 11px;
        }

        .bug-editor-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .bug-icon-button {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          border: 1px solid #dbe3ec;
          background: #ffffff;
          color: #475569;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.18s ease;
        }

        .bug-icon-button:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }

        .bug-icon-button.danger:hover {
          color: #dc2626;
          border-color: #fecaca;
          background: #fef2f2;
        }

        .bug-language {
          position: relative;
          display: inline-flex;
          align-items: center;
        }

        .bug-language select {
          appearance: none;
          min-width: 126px;
          padding: 8px 32px 8px 11px;
          border: 1px solid #dbe3ec;
          border-radius: 8px;
          background: #ffffff;
          color: #334155;
          font-size: 12px;
          font-weight: 700;
          outline: none;
          cursor: pointer;
        }

        .bug-language select:focus {
          border-color: #818cf8;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .bug-language svg {
          position: absolute;
          right: 9px;
          pointer-events: none;
          color: #64748b;
        }

        .bug-editor {
          height: 580px;
          display: grid;
          grid-template-columns: 58px minmax(0, 1fr);
          background: #171717;
          overflow: hidden;
        }

        .bug-line-numbers {
          overflow: hidden;
          padding: 20px 12px 20px 0;
          background: #141414;
          border-right: 1px solid #2a2a2a;
          color: #64748b;
          text-align: right;
          font: 13px/1.65 "SFMono-Regular", Consolas, "Liberation Mono", monospace;
          user-select: none;
        }

        .bug-line-number {
          height: 21.45px;
        }

        .bug-code-area {
          position: relative;
          overflow: hidden;
        }

        .bug-code-textarea {
          width: 100%;
          height: 100%;
          display: block;
          resize: none;
          border: 0;
          outline: none;
          padding: 20px;
          background: #171717;
          color: #e5e7eb;
          caret-color: #a5b4fc;
          font: 13px/1.65 "SFMono-Regular", Consolas, "Liberation Mono", monospace;
          tab-size: 4;
          white-space: pre;
          overflow: auto;
        }

        .bug-code-textarea::selection {
          background: rgba(99, 102, 241, 0.35);
        }

        .bug-editor-footer {
          min-height: 52px;
          padding: 0 20px;
          border-top: 1px solid #e8edf3;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          color: #64748b;
          font-size: 12px;
          background: #ffffff;
        }

        .bug-editor-meta {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .bug-editor-meta span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .bug-editor-language {
          font-weight: 700;
          color: #475569;
        }

        .bug-editor-footer .bug-scan-button {
          min-height: 38px;
          padding: 9px 14px;
          font-size: 12px;
          box-shadow: none;
        }

        .bug-results {
          min-height: 714px;
        }

        .bug-results-count {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #0f172a;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 800;
        }

        .bug-summary {
          padding: 20px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          border-bottom: 1px solid #e8edf3;
        }

        .bug-summary-card {
          min-height: 84px;
          padding: 13px;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
          display: flex;
          align-items: center;
          gap: 11px;
          background: #ffffff;
        }

        .bug-summary-icon {
          width: 36px;
          height: 36px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8fafc;
          color: #64748b;
          flex-shrink: 0;
        }

        .bug-summary-card.high .bug-summary-icon {
          color: #dc2626;
          background: #fef2f2;
        }

        .bug-summary-card.medium .bug-summary-icon {
          color: #d97706;
          background: #fffbeb;
        }

        .bug-summary-card.low .bug-summary-icon {
          color: #2563eb;
          background: #eff6ff;
        }

        .bug-summary-content {
          min-width: 0;
        }

        .bug-summary-content span {
          display: block;
          color: #94a3b8;
          font-size: 10px;
          margin-bottom: 3px;
        }

        .bug-summary-content strong {
          display: block;
          font-size: 20px;
          line-height: 1.1;
          color: #0f172a;
        }

        .bug-findings {
          padding: 20px;
        }

        .bug-findings-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }

        .bug-findings-heading h3 {
          margin: 0;
          font-size: 14px;
          font-weight: 800;
        }

        .bug-findings-heading span {
          color: #94a3b8;
          font-size: 11px;
        }

        .bug-finding-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .bug-finding {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #ffffff;
          padding: 15px;
          transition:
            border-color 0.18s ease,
            box-shadow 0.18s ease,
            transform 0.18s ease;
        }

        .bug-finding:hover {
          border-color: #cbd5e1;
          box-shadow: 0 7px 18px rgba(15, 23, 42, 0.045);
          transform: translateY(-1px);
        }

        .bug-finding-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }

        .bug-finding-title-wrap {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          min-width: 0;
        }

        .bug-finding-icon {
          width: 31px;
          height: 31px;
          border-radius: 8px;
          background: #fef2f2;
          color: #dc2626;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .bug-finding-title {
          margin: 0;
          font-size: 13px;
          font-weight: 800;
          color: #0f172a;
        }

        .bug-finding-description {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 11px;
          line-height: 1.55;
        }

        .bug-line {
          flex-shrink: 0;
          padding: 5px 8px;
          border-radius: 6px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          color: #64748b;
          font: 10px "SFMono-Regular", Consolas, monospace;
        }

        .bug-finding-bottom {
          margin-top: 11px;
          padding-top: 10px;
          border-top: 1px solid #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .bug-finding-type {
          color: #94a3b8;
          font-size: 10px;
        }

        .bug-severity {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 7px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 800;
        }

        .bug-severity-high {
          color: #b91c1c;
          background: #fef2f2;
          border: 1px solid #fecaca;
        }

        .bug-severity-medium {
          color: #b45309;
          background: #fffbeb;
          border: 1px solid #fde68a;
        }

        .bug-severity-low {
          color: #1d4ed8;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
        }

        .bug-empty {
          min-height: 460px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 50px 30px;
          text-align: center;
        }

        .bug-empty-inner {
          max-width: 390px;
        }

        .bug-empty-icon {
          width: 58px;
          height: 58px;
          border-radius: 16px;
          margin: 0 auto 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f1f5f9;
          color: #64748b;
        }

        .bug-empty h3 {
          margin: 0;
          font-size: 17px;
          font-weight: 800;
          color: #0f172a;
        }

        .bug-empty p {
          margin: 8px 0 18px;
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.6;
        }

        .bug-empty-features {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 7px;
        }

        .bug-empty-feature {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 9px;
          border-radius: 7px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #64748b;
          font-size: 10px;
        }

        .bug-success {
          margin: 0 20px 20px;
          padding: 11px 13px;
          border: 1px solid #bbf7d0;
          border-radius: 9px;
          background: #f0fdf4;
          color: #15803d;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 600;
        }

        .bug-error {
          margin: 0 20px 20px;
          padding: 11px 13px;
          border: 1px solid #fecaca;
          border-radius: 9px;
          background: #fef2f2;
          color: #b91c1c;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          line-height: 1.45;
        }

        .bug-spinner {
          animation: bug-spin 0.9s linear infinite;
        }

        @keyframes bug-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1180px) {
          .bug-workspace {
            grid-template-columns: 1fr;
          }

          .bug-results {
            min-height: auto;
          }

          .bug-empty {
            min-height: 320px;
          }
        }

        @media (max-width: 700px) {
          .bug-page {
            padding: 22px 16px 35px;
          }

          .bug-header {
            flex-direction: column;
          }

          .bug-scan-button {
            width: 100%;
          }

          .bug-summary {
            grid-template-columns: 1fr;
          }

          .bug-editor {
            height: 460px;
            grid-template-columns: 46px minmax(0, 1fr);
          }

          .bug-line-numbers {
            padding-right: 8px;
            font-size: 11px;
          }

          .bug-code-textarea {
            padding: 16px;
            font-size: 12px;
          }

          .bug-panel-header {
            align-items: flex-start;
          }

          .bug-panel-header,
          .bug-editor-actions {
            flex-wrap: wrap;
          }

          .bug-finding-top {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="bug-container">
        {/* HEADER */}
        <header className="bug-header">
          <div className="bug-header-left">
            <div className="bug-header-icon">
              <Bug size={24} />
            </div>

            <div>
              <div className="bug-eyebrow">
                <Sparkles size={13} />
                AI Bug Intelligence
              </div>

              <h1 className="bug-title">Bug Detection</h1>

              <p className="bug-subtitle">
                Detect potential programming bugs and receive actionable
                recommendations before they become production issues.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="bug-scan-button"
            onClick={handleScan}
            disabled={isScanning || !code.trim()}
          >
            {isScanning ? (
              <>
                <Loader2 size={16} className="bug-spinner" />
                Scanning...
              </>
            ) : (
              <>
                <Play size={16} />
                Detect Bugs
              </>
            )}
          </button>
        </header>

        <main className="bug-workspace">
          {/* SOURCE CODE PANEL */}
          <section className="bug-panel">
            <div className="bug-panel-header">
              <div className="bug-panel-title">
                <div className="bug-panel-title-icon">
                  <Code2 size={17} />
                </div>

                <div>
                  <h2>Source Code</h2>
                  <p>Enter or paste code for static analysis</p>
                </div>
              </div>

              <div className="bug-editor-actions">
                <div className="bug-language">
                  <select
                    value={language}
                    onChange={handleLanguageChange}
                    aria-label="Programming language"
                  >
                    {LANGUAGE_OPTIONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown size={14} />
                </div>

                <button
                  type="button"
                  className="bug-icon-button"
                  onClick={handleCopyCode}
                  title="Copy source code"
                  aria-label="Copy source code"
                >
                  {copied ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <Copy size={16} />
                  )}
                </button>

                <button
                  type="button"
                  className="bug-icon-button danger"
                  onClick={handleClear}
                  title="Clear source code"
                  aria-label="Clear source code"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="bug-editor">
              <div
                ref={lineNumberRef}
                className="bug-line-numbers"
                aria-hidden="true"
              >
                {lineNumbers.map((number) => (
                  <div className="bug-line-number" key={number}>
                    {number}
                  </div>
                ))}
              </div>

              <div className="bug-code-area">
                <textarea
                  ref={textareaRef}
                  className="bug-code-textarea"
                  value={code}
                  onChange={handleCodeChange}
                  onScroll={handleEditorScroll}
                  spellCheck="false"
                  autoCapitalize="off"
                  autoCorrect="off"
                  placeholder={`Paste your ${currentLanguage.label} source code here...`}
                  aria-label="Source code editor"
                />
              </div>
            </div>

            <div className="bug-editor-footer">
              <div className="bug-editor-meta">
                <span className="bug-editor-language">
                  <Code2 size={13} />
                  {getLanguageLabel(language)}
                </span>

                <span>
                  {lineCount} {lineCount === 1 ? "line" : "lines"}
                </span>

                <span>{code.length} characters</span>
              </div>

              <button
                type="button"
                className="bug-scan-button"
                onClick={handleScan}
                disabled={isScanning || !code.trim()}
              >
                {isScanning ? (
                  <>
                    <Loader2 size={14} className="bug-spinner" />
                    Analyzing
                  </>
                ) : (
                  <>
                    <Play size={14} />
                    Run Bug Detection
                  </>
                )}
              </button>
            </div>
          </section>

          {/* RESULTS PANEL */}
          <section className="bug-panel bug-results">
            <div className="bug-panel-header">
              <div className="bug-panel-title">
                <div className="bug-panel-title-icon">
                  <ShieldAlert size={17} />
                </div>

                <div>
                  <h2>Bug Detection Results</h2>
                  <p>
                    {hasScanned
                      ? `Static analysis completed for ${getLanguageLabel(
                          language
                        )}.`
                      : "Run a scan to inspect your source code."}
                  </p>
                </div>
              </div>

              <div className="bug-results-count">{totalBugs}</div>
            </div>

            {hasScanned && (
              <>
                <div className="bug-summary">
                  <SummaryCard
                    icon={FileWarning}
                    label="Total Bugs"
                    value={totalBugs}
                  />

                  <SummaryCard
                    icon={XCircle}
                    label="High Severity"
                    value={highCount}
                    type="high"
                  />

                  <SummaryCard
                    icon={AlertTriangle}
                    label="Medium Severity"
                    value={mediumCount}
                    type="medium"
                  />
                </div>

                {error && (
                  <div className="bug-error">
                    <XCircle size={16} />
                    {error}
                  </div>
                )}

                {totalBugs > 0 ? (
                  <div className="bug-findings">
                    <div className="bug-findings-heading">
                      <h3>Potential Bugs</h3>
                      <span>
                        {totalBugs}{" "}
                        {totalBugs === 1 ? "issue" : "issues"} detected
                      </span>
                    </div>

                    <div className="bug-finding-list">
                      {bugs.map((bug, index) => {
                        const line = getBugLine(bug);
                        const severity = bug.severity;

                        return (
                          <article
                            className="bug-finding"
                            key={`${getBugTitle(bug)}-${line || index}-${index}`}
                          >
                            <div className="bug-finding-top">
                              <div className="bug-finding-title-wrap">
                                <div className="bug-finding-icon">
                                  <Bug size={15} />
                                </div>

                                <div>
                                  <h4 className="bug-finding-title">
                                    {getBugTitle(bug)}
                                  </h4>

                                  <p className="bug-finding-description">
                                    {getBugMessage(bug)}
                                  </p>
                                </div>
                              </div>

                              {line && (
                                <span className="bug-line">
                                  Line {line}
                                </span>
                              )}
                            </div>

                            <div className="bug-finding-bottom">
                              <span className="bug-finding-type">
                                Static analysis finding
                              </span>

                              <SeverityBadge severity={severity} />
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="bug-empty">
                    <div className="bug-empty-inner">
                      <div className="bug-empty-icon">
                        <CheckCircle2 size={30} />
                      </div>

                      <h3>No bugs detected</h3>

                      <p>
                        The static analysis scan did not identify any
                        potential programming bugs in the submitted source
                        code.
                      </p>

                      <div className="bug-empty-features">
                        <span className="bug-empty-feature">
                          <CheckCircle2 size={12} />
                          Code scanned
                        </span>

                        <span className="bug-empty-feature">
                          <CheckCircle2 size={12} />
                          No findings
                        </span>

                        <span className="bug-empty-feature">
                          <CheckCircle2 size={12} />
                          Analysis complete
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {!error && (
                  <div className="bug-success">
                    <CheckCircle2 size={15} />
                    Bug detection completed successfully.
                  </div>
                )}
              </>
            )}

            {!hasScanned && !error && (
              <div className="bug-empty">
                <div className="bug-empty-inner">
                  <div className="bug-empty-icon">
                    <ShieldAlert size={30} />
                  </div>

                  <h3>Ready for bug detection</h3>

                  <p>
                    Select your programming language, review the source code,
                    and run a scan to identify potential programming issues.
                  </p>

                  <div className="bug-empty-features">
                    <span className="bug-empty-feature">
                      <Bug size={12} />
                      Bug detection
                    </span>

                    <span className="bug-empty-feature">
                      <AlertTriangle size={12} />
                      Risk analysis
                    </span>

                    <span className="bug-empty-feature">
                      <Sparkles size={12} />
                      Actionable insights
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}