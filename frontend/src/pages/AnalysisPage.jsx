import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  FileCode2,
  Info,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  XCircle,
  Zap,
} from "lucide-react";

const API_BASE_URL = "http://127.0.0.1:8000";

const LANGUAGE_OPTIONS = [
  { value: "python", label: "Python", extension: "py" },
  { value: "javascript", label: "JavaScript", extension: "js" },
  { value: "typescript", label: "TypeScript", extension: "ts" },
  { value: "java", label: "Java", extension: "java" },
  { value: "cpp", label: "C++", extension: "cpp" },
  { value: "c", label: "C", extension: "c" },
  { value: "go", label: "Go", extension: "go" },
];

const DEFAULT_CODE = {
  python: `def calculate_average(numbers):
    total = 0

    for number in numbers:
        total += number

    return total / len(numbers)


numbers = [10, 20, 30, 40, 50]

result = calculate_average(numbers)

print(result)
`,
  javascript: `function calculateAverage(numbers) {
  let total = 0;

  for (const number of numbers) {
    total += number;
  }

  return total / numbers.length;
}

const numbers = [10, 20, 30, 40, 50];
const result = calculateAverage(numbers);

console.log(result);
`,
  typescript: `function calculateAverage(numbers: number[]): number {
  let total = 0;

  for (const number of numbers) {
    total += number;
  }

  return total / numbers.length;
}

const numbers: number[] = [10, 20, 30, 40, 50];
const result = calculateAverage(numbers);

console.log(result);
`,
  java: `public class Main {
    public static double calculateAverage(int[] numbers) {
        int total = 0;

        for (int number : numbers) {
            total += number;
        }

        return (double) total / numbers.length;
    }

    public static void main(String[] args) {
        int[] numbers = {10, 20, 30, 40, 50};

        double result = calculateAverage(numbers);

        System.out.println(result);
    }
}
`,
  cpp: `#include <iostream>
#include <vector>

double calculateAverage(const std::vector<int>& numbers) {
    int total = 0;

    for (int number : numbers) {
        total += number;
    }

    return static_cast<double>(total) / numbers.size();
}

int main() {
    std::vector<int> numbers = {10, 20, 30, 40, 50};

    double result = calculateAverage(numbers);

    std::cout << result << std::endl;

    return 0;
}
`,
  c: `#include <stdio.h>

double calculateAverage(int numbers[], int size) {
    int total = 0;

    for (int i = 0; i < size; i++) {
        total += numbers[i];
    }

    return (double) total / size;
}

int main() {
    int numbers[] = {10, 20, 30, 40, 50};

    double result = calculateAverage(numbers, 5);

    printf("%f\\n", result);

    return 0;
}
`,
  go: `package main

import "fmt"

func calculateAverage(numbers []int) float64 {
    total := 0

    for _, number := range numbers {
        total += number
    }

    return float64(total) / float64(len(numbers))
}

func main() {
    numbers := []int{10, 20, 30, 40, 50}

    result := calculateAverage(numbers)

    fmt.Println(result)
}
`,
};

function getLanguageLabel(language) {
  const item = LANGUAGE_OPTIONS.find((option) => option.value === language);
  return item ? item.label : language;
}

function normalizeNumber(value, fallback = 0) {
  const number = Number(value);

  if (Number.isFinite(number)) {
    return number;
  }

  return fallback;
}

function normalizeIssue(issue, index = 0) {
  if (!issue || typeof issue !== "object") {
    return {
      id: index,
      title: "Code issue",
      description: String(issue || "An issue was detected."),
      line: null,
      severity: "warning",
    };
  }

  return {
    id: issue.id ?? index,
    title:
      issue.title ||
      issue.name ||
      issue.type ||
      issue.rule ||
      "Code issue",
    description:
      issue.description ||
      issue.message ||
      issue.details ||
      "Review this section of the code.",
    line:
      issue.line ??
      issue.line_number ??
      issue.lineNumber ??
      null,
    severity:
      String(issue.severity || issue.level || "warning").toLowerCase(),
  };
}

function normalizeAnalysisResponse(data, code) {
  const summary = data?.summary || data?.metrics || {};

  const rawIssues =
    data?.issues ||
    data?.findings ||
    data?.warnings ||
    data?.results ||
    [];

  const issues = Array.isArray(rawIssues)
    ? rawIssues.map(normalizeIssue)
    : [];

  const totalLines =
    summary.total_lines ??
    data?.total_lines ??
    data?.totalLines ??
    code.split("\n").length;

  const codeLines =
    summary.code_lines ??
    data?.code_lines ??
    data?.codeLines ??
    code
      .split("\n")
      .filter((line) => line.trim().length > 0).length;

  const warningCount =
    summary.warnings ??
    data?.warning_count ??
    data?.warnings_count ??
    issues.filter((item) => item.severity === "warning").length;

  const issueCount =
    summary.issues ??
    data?.issue_count ??
    data?.errors ??
    issues.filter(
      (item) =>
        item.severity === "error" ||
        item.severity === "critical"
    ).length;

  return {
    totalLines: normalizeNumber(totalLines),
    codeLines: normalizeNumber(codeLines),
    issues: normalizeNumber(issueCount),
    warnings: normalizeNumber(warningCount),
    findings: issues,
    raw: data,
  };
}

export default function AnalysisPage() {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(DEFAULT_CODE.python);

  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => {
    return code.split("\n");
  }, [code]);

  const lineCount = lines.length;

  const selectedLanguage = useMemo(() => {
    return LANGUAGE_OPTIONS.find(
      (option) => option.value === language
    );
  }, [language]);

  const handleLanguageChange = (event) => {
    const nextLanguage = event.target.value;

    setLanguage(nextLanguage);
    setCode(DEFAULT_CODE[nextLanguage] || "");
    setAnalysis(null);
    setError("");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setError("Unable to copy the source code.");
    }
  };

  const handleClear = () => {
    setCode("");
    setAnalysis(null);
    setError("");
  };

  const handleReset = () => {
    setCode(DEFAULT_CODE[language] || "");
    setAnalysis(null);
    setError("");
  };

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError("Please enter some source code before starting the analysis.");
      return;
    }

    setIsAnalyzing(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          language,
        }),
      });

      if (!response.ok) {
        let message = `Analysis server returned ${response.status}.`;

        try {
          const errorData = await response.json();

          if (errorData?.detail) {
            message =
              typeof errorData.detail === "string"
                ? errorData.detail
                : JSON.stringify(errorData.detail);
          }
        } catch {
          // Keep default error message.
        }

        throw new Error(message);
      }

      const data = await response.json();

      setAnalysis(normalizeAnalysisResponse(data, code));
    } catch (requestError) {
      console.error("Code analysis error:", requestError);

      setError(
        requestError?.message ||
          "Unable to connect to the analysis server."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>
      <style>{`
        .analysis-page {
          min-height: 100vh;
          background: #f6f8fc;
          color: #0f172a;
          padding: 32px 36px 48px;
          box-sizing: border-box;
        }

        .analysis-container {
          max-width: 1500px;
          margin: 0 auto;
        }

        .analysis-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 28px;
        }

        .analysis-header-left {
          min-width: 0;
        }

        .analysis-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #334155;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          margin-bottom: 9px;
        }

        .analysis-eyebrow-icon {
          width: 17px;
          height: 17px;
        }

        .analysis-title {
          margin: 0;
          font-size: clamp(32px, 4vw, 46px);
          line-height: 1.05;
          letter-spacing: -0.035em;
          font-weight: 800;
          color: #0b1730;
        }

        .analysis-subtitle {
          margin: 12px 0 0;
          color: #64748b;
          font-size: 16px;
          line-height: 1.6;
          max-width: 720px;
        }

        .analysis-main-button {
          border: 0;
          background: #101a31;
          color: white;
          min-height: 46px;
          padding: 0 19px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          font-size: 13px;
          font-weight: 750;
          cursor: pointer;
          box-shadow: 0 8px 22px rgba(15, 23, 42, 0.14);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          white-space: nowrap;
        }

        .analysis-main-button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 12px 28px rgba(15, 23, 42, 0.2);
        }

        .analysis-main-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .analysis-workspace {
          display: grid;
          grid-template-columns: minmax(0, 1.55fr) minmax(390px, 0.85fr);
          gap: 24px;
          align-items: start;
        }

        .analysis-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          box-shadow: 0 8px 30px rgba(15, 23, 42, 0.045);
          overflow: hidden;
        }

        .analysis-card-header {
          min-height: 82px;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 1px solid #e8edf4;
          box-sizing: border-box;
        }

        .source-heading {
          min-width: 0;
        }

        .source-title {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 0;
          color: #0f172a;
          font-size: 16px;
          font-weight: 800;
        }

        .source-title-icon {
          color: #4f46e5;
        }

        .source-meta {
          margin-top: 5px;
          color: #64748b;
          font-size: 12px;
        }

        .source-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .language-wrapper {
          position: relative;
          display: inline-flex;
          align-items: center;
        }

        .language-select {
          appearance: none;
          border: 1px solid #dbe3ee;
          background: #f8fafc;
          color: #334155;
          min-width: 130px;
          height: 38px;
          border-radius: 9px;
          padding: 0 34px 0 12px;
          outline: none;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
        }

        .language-select:focus {
          border-color: #818cf8;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
        }

        .language-chevron {
          position: absolute;
          right: 10px;
          pointer-events: none;
          color: #64748b;
        }

        .icon-button {
          width: 38px;
          height: 38px;
          border: 1px solid #dbe3ee;
          border-radius: 9px;
          background: white;
          color: #475569;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.16s ease;
        }

        .icon-button:hover {
          background: #f8fafc;
          color: #111827;
          border-color: #cbd5e1;
        }

        .icon-button.danger:hover {
          color: #dc2626;
          border-color: #fecaca;
          background: #fff7f7;
        }

        .editor-shell {
          background: #181a1f;
          min-height: 550px;
          max-height: 650px;
          overflow: auto;
          display: flex;
          font-family:
            "JetBrains Mono",
            "Cascadia Code",
            "SFMono-Regular",
            Consolas,
            monospace;
        }

        .line-numbers {
          flex: 0 0 62px;
          padding: 20px 13px 20px 0;
          text-align: right;
          color: #64748b;
          background: #13151a;
          border-right: 1px solid #282c34;
          user-select: none;
          font-size: 13px;
          line-height: 24px;
          box-sizing: border-box;
        }

        .line-number {
          height: 24px;
          box-sizing: border-box;
        }

        .code-editor {
          flex: 1;
          width: 100%;
          min-width: 0;
          min-height: 550px;
          resize: none;
          border: 0;
          outline: none;
          background: transparent;
          color: #e5e7eb;
          padding: 20px 22px;
          font-family:
            "JetBrains Mono",
            "Cascadia Code",
            "SFMono-Regular",
            Consolas,
            monospace;
          font-size: 13px;
          line-height: 24px;
          tab-size: 4;
          white-space: pre;
          overflow: auto;
          box-sizing: border-box;
        }

        .code-editor::selection {
          background: rgba(99, 102, 241, 0.35);
        }

        .editor-footer {
          min-height: 58px;
          padding: 0 18px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-top: 1px solid #e2e8f0;
          background: white;
          box-sizing: border-box;
        }

        .editor-stats {
          display: flex;
          align-items: center;
          gap: 16px;
          color: #64748b;
          font-size: 12px;
        }

        .editor-stat {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .editor-footer-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .secondary-button {
          height: 38px;
          padding: 0 13px;
          border: 1px solid #dbe3ee;
          background: white;
          color: #334155;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
        }

        .secondary-button:hover {
          background: #f8fafc;
        }

        .run-button {
          height: 38px;
          padding: 0 15px;
          border: 0;
          background: #101a31;
          color: white;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 750;
        }

        .run-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .results-card {
          min-height: 100%;
        }

        .results-header {
          min-height: 82px;
          padding: 18px 20px;
          border-bottom: 1px solid #e8edf4;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          box-sizing: border-box;
        }

        .results-title {
          margin: 0;
          font-size: 16px;
          font-weight: 800;
          color: #0f172a;
        }

        .results-subtitle {
          margin: 5px 0 0;
          font-size: 12px;
          color: #64748b;
        }

        .results-count {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #111b33;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 800;
          flex: 0 0 auto;
        }

        .results-body {
          padding: 20px;
        }

        .metric-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 22px;
        }

        .metric-card {
          min-height: 84px;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
          padding: 14px;
          box-sizing: border-box;
          background: #fbfcfe;
        }

        .metric-label {
          color: #64748b;
          font-size: 11px;
          margin-bottom: 7px;
        }

        .metric-value {
          color: #0f172a;
          font-size: 22px;
          line-height: 1;
          font-weight: 800;
        }

        .findings-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 11px;
        }

        .findings-title {
          margin: 0;
          font-size: 14px;
          font-weight: 800;
          color: #0f172a;
        }

        .findings-count {
          color: #64748b;
          font-size: 11px;
        }

        .finding-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-height: 430px;
          overflow: auto;
          padding-right: 2px;
        }

        .finding {
          border: 1px solid #e2e8f0;
          border-left: 3px solid #f59e0b;
          border-radius: 10px;
          padding: 13px 14px;
          background: white;
        }

        .finding.error {
          border-left-color: #ef4444;
        }

        .finding.critical {
          border-left-color: #dc2626;
        }

        .finding.info {
          border-left-color: #3b82f6;
        }

        .finding-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }

        .finding-title {
          margin: 0;
          font-size: 13px;
          font-weight: 800;
          color: #172033;
        }

        .finding-description {
          margin: 6px 0 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.55;
        }

        .finding-line {
          flex: 0 0 auto;
          background: #f1f5f9;
          color: #64748b;
          border-radius: 6px;
          padding: 4px 7px;
          font-size: 10px;
          font-weight: 700;
        }

        .empty-results {
          min-height: 430px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 30px;
          box-sizing: border-box;
        }

        .empty-icon {
          width: 58px;
          height: 58px;
          margin: 0 auto 16px;
          border-radius: 16px;
          background: #eef2ff;
          color: #4f46e5;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .empty-title {
          margin: 0;
          font-size: 17px;
          font-weight: 800;
          color: #172033;
        }

        .empty-description {
          max-width: 360px;
          margin: 8px auto 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.6;
        }

        .error-banner {
          margin-top: 14px;
          border: 1px solid #fecaca;
          background: #fff7f7;
          color: #991b1b;
          border-radius: 10px;
          padding: 11px 13px;
          display: flex;
          align-items: flex-start;
          gap: 9px;
          font-size: 12px;
          line-height: 1.5;
        }

        .success-banner {
          margin-top: 16px;
          border: 1px solid #bbf7d0;
          background: #f0fdf4;
          color: #166534;
          border-radius: 10px;
          padding: 11px 13px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
        }

        .analysis-tip {
          margin-top: 18px;
          padding: 13px 14px;
          border: 1px solid #e0e7ff;
          background: #f8faff;
          border-radius: 10px;
          display: flex;
          gap: 10px;
          color: #475569;
          font-size: 11px;
          line-height: 1.55;
        }

        .analysis-tip strong {
          color: #334155;
        }

        .spin {
          animation: analysis-spin 0.9s linear infinite;
        }

        @keyframes analysis-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1100px) {
          .analysis-workspace {
            grid-template-columns: 1fr;
          }

          .results-card {
            min-height: auto;
          }

          .empty-results {
            min-height: 300px;
          }
        }

        @media (max-width: 700px) {
          .analysis-page {
            padding: 22px 16px 35px;
          }

          .analysis-header {
            flex-direction: column;
          }

          .analysis-main-button {
            width: 100%;
          }

          .analysis-card-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .source-actions {
            width: 100%;
          }

          .language-wrapper {
            flex: 1;
          }

          .language-select {
            width: 100%;
          }

          .editor-shell {
            min-height: 420px;
          }

          .code-editor {
            min-height: 420px;
          }

          .editor-footer {
            align-items: flex-start;
            flex-direction: column;
            padding: 12px 15px;
          }

          .editor-footer-actions {
            width: 100%;
          }

          .editor-footer-actions button {
            flex: 1;
          }

          .metric-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <main className="analysis-page">
        <div className="analysis-container">
          {/* HEADER */}
          <header className="analysis-header">
            <div className="analysis-header-left">
              <div className="analysis-eyebrow">
                <Code2 className="analysis-eyebrow-icon" />
                AI Code Intelligence
              </div>

              <h1 className="analysis-title">Code Analysis</h1>

              <p className="analysis-subtitle">
                Analyze your source code for bugs, quality issues,
                complexity, and code smells.
              </p>
            </div>

            <button
              type="button"
              className="analysis-main-button"
              onClick={handleAnalyze}
              disabled={isAnalyzing || !code.trim()}
            >
              {isAnalyzing ? (
                <>
                  <RotateCcw size={16} className="spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Play size={16} />
                  Analyze Code
                </>
              )}
            </button>
          </header>

          {/* WORKSPACE */}
          <section className="analysis-workspace">
            {/* SOURCE CODE */}
            <div className="analysis-card">
              <div className="analysis-card-header">
                <div className="source-heading">
                  <h2 className="source-title">
                    <FileCode2
                      size={17}
                      className="source-title-icon"
                    />
                    Source Code
                  </h2>

                  <div className="source-meta">
                    {selectedLanguage?.label || "Source"} •{" "}
                    {selectedLanguage?.extension
                      ? `.${selectedLanguage.extension}`
                      : "code"}
                  </div>
                </div>

                <div className="source-actions">
                  <div className="language-wrapper">
                    <select
                      className="language-select"
                      value={language}
                      onChange={handleLanguageChange}
                      aria-label="Select programming language"
                    >
                      {LANGUAGE_OPTIONS.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={15}
                      className="language-chevron"
                    />
                  </div>

                  <button
                    type="button"
                    className="icon-button"
                    onClick={handleCopy}
                    title="Copy code"
                    aria-label="Copy code"
                  >
                    <Copy size={16} />
                  </button>

                  <button
                    type="button"
                    className="icon-button danger"
                    onClick={handleClear}
                    title="Clear code"
                    aria-label="Clear code"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* CODE EDITOR */}
              <div className="editor-shell">
                <div className="line-numbers" aria-hidden="true">
                  {lines.map((_, index) => (
                    <div
                      className="line-number"
                      key={`line-${index + 1}`}
                    >
                      {index + 1}
                    </div>
                  ))}
                </div>

                <textarea
                  className="code-editor"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setAnalysis(null);
                    setError("");
                  }}
                  spellCheck={false}
                  wrap="off"
                  aria-label="Source code editor"
                  placeholder="Paste your source code here..."
                />
              </div>

              {/* EDITOR FOOTER */}
              <div className="editor-footer">
                <div className="editor-stats">
                  <span className="editor-stat">
                    <BarChart3 size={14} />
                    {lineCount}{" "}
                    {lineCount === 1 ? "line" : "lines"}
                  </span>

                  <span className="editor-stat">
                    <Code2 size={14} />
                    {code.length} characters
                  </span>

                  <span className="editor-stat">
                    <Zap size={14} />
                    {getLanguageLabel(language)}
                  </span>
                </div>

                <div className="editor-footer-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={handleReset}
                  >
                    <RotateCcw size={14} />
                    Reset
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={handleCopy}
                  >
                    <Copy size={14} />
                    {copied ? "Copied" : "Copy"}
                  </button>

                  <button
                    type="button"
                    className="run-button"
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !code.trim()}
                  >
                    {isAnalyzing ? (
                      <>
                        <RotateCcw size={14} className="spin" />
                        Running
                      </>
                    ) : (
                      <>
                        <Play size={14} />
                        Run Analysis
                      </>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="error-banner">
                  <XCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {copied && !error && (
                <div className="success-banner">
                  <CheckCircle2 size={15} />
                  Source code copied to clipboard.
                </div>
              )}

              <div className="analysis-tip">
                <Info size={16} />

                <div>
                  <strong>Analysis tip:</strong>{" "}
                  Use the language selector to choose the language
                  that matches your source code. Then run the analysis
                  to detect quality issues and warnings.
                </div>
              </div>
            </div>

            {/* RESULTS */}
            <div className="analysis-card results-card">
              <div className="results-header">
                <div>
                  <h2 className="results-title">
                    Analysis Results
                  </h2>

                  <p className="results-subtitle">
                    AI-powered code quality assessment
                  </p>
                </div>

                <div className="results-count">
                  {analysis
                    ? analysis.issues + analysis.warnings
                    : 0}
                </div>
              </div>

              {analysis ? (
                <div className="results-body">
                  <div className="metric-grid">
                    <div className="metric-card">
                      <div className="metric-label">
                        Total Lines
                      </div>
                      <div className="metric-value">
                        {analysis.totalLines}
                      </div>
                    </div>

                    <div className="metric-card">
                      <div className="metric-label">
                        Code Lines
                      </div>
                      <div className="metric-value">
                        {analysis.codeLines}
                      </div>
                    </div>

                    <div className="metric-card">
                      <div className="metric-label">
                        Issues
                      </div>
                      <div className="metric-value">
                        {analysis.issues}
                      </div>
                    </div>

                    <div className="metric-card">
                      <div className="metric-label">
                        Warnings
                      </div>
                      <div className="metric-value">
                        {analysis.warnings}
                      </div>
                    </div>
                  </div>

                  <div className="findings-heading">
                    <h3 className="findings-title">
                      Findings
                    </h3>

                    <span className="findings-count">
                      {analysis.findings.length} detected
                    </span>
                  </div>

                  {analysis.findings.length > 0 ? (
                    <div className="finding-list">
                      {analysis.findings.map((finding, index) => (
                        <div
                          className={`finding ${finding.severity}`}
                          key={`${finding.id}-${index}`}
                        >
                          <div className="finding-top">
                            <div>
                              <h4 className="finding-title">
                                {finding.title}
                              </h4>

                              <p className="finding-description">
                                {finding.description}
                              </p>
                            </div>

                            {finding.line !== null &&
                              finding.line !== undefined && (
                                <span className="finding-line">
                                  Line {finding.line}
                                </span>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-results">
                      <div>
                        <div className="empty-icon">
                          <CheckCircle2 size={27} />
                        </div>

                        <h3 className="empty-title">
                          No issues detected
                        </h3>

                        <p className="empty-description">
                          The analysis did not identify any
                          reported issues or warnings in the
                          submitted source code.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="success-banner">
                    <CheckCircle2 size={15} />
                    Code analysis completed successfully.
                  </div>
                </div>
              ) : (
                <div className="empty-results">
                  <div>
                    <div className="empty-icon">
                      <Sparkles size={27} />
                    </div>

                    <h3 className="empty-title">
                      Ready to analyze
                    </h3>

                    <p className="empty-description">
                      Select your programming language, review
                      your source code, and run the analysis to
                      detect potential quality issues.
                    </p>

                    <div className="analysis-tip">
                      <AlertTriangle size={15} />
                      <div>
                        Your source code is sent to the local
                        analysis API at{" "}
                        <strong>127.0.0.1:8000</strong>.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}