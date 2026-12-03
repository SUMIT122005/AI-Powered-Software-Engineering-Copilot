import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  FileText,
  Play,
  Copy,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Code2,
  Box,
  BookOpen,
  ChevronDown,
  Loader2,
  Info,
  Braces,
  Terminal,
} from "lucide-react";

const LANGUAGE_OPTIONS = [
  {
    value: "python",
    label: "Python",
    extension: ".py",
    sample: `class Calculator:
    def add(self, a, b):
        return a + b

    def multiply(self, a, b):
        return a * b

def calculate_square(x):
    return x * x`,
  },
  {
    value: "javascript",
    label: "JavaScript",
    extension: ".js",
    sample: `class Calculator {
    add(a, b) {
        return a + b;
    }

    multiply(a, b) {
        return a * b;
    }
}

function calculateSquare(x) {
    return x * x;
}`,
  },
  {
    value: "typescript",
    label: "TypeScript",
    extension: ".ts",
    sample: `class Calculator {
    add(a: number, b: number): number {
        return a + b;
    }

    multiply(a: number, b: number): number {
        return a * b;
    }
}

function calculateSquare(x: number): number {
    return x * x;
}`,
  },
  {
    value: "java",
    label: "Java",
    extension: ".java",
    sample: `class Calculator {

    public int add(int a, int b) {
        return a + b;
    }

    public int multiply(int a, int b) {
        return a * b;
    }

    public int calculateSquare(int x) {
        return x * x;
    }
}`,
  },
  {
    value: "cpp",
    label: "C++",
    extension: ".cpp",
    sample: `class Calculator {
public:
    int add(int a, int b) {
        return a + b;
    }

    int multiply(int a, int b) {
        return a * b;
    }
};

int calculateSquare(int x) {
    return x * x;
}`,
  },
  {
    value: "c",
    label: "C",
    extension: ".c",
    sample: `#include <stdio.h>

int add(int a, int b) {
    return a + b;
}

int multiply(int a, int b) {
    return a * b;
}

int calculateSquare(int x) {
    return x * x;
}`,
  },
];

function DocumentationPage() {
  const initialLanguage = LANGUAGE_OPTIONS[0];

  const [language, setLanguage] = useState(initialLanguage.value);
  const [code, setCode] = useState(initialLanguage.sample);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [copied, setCopied] = useState(false);
  const [documentationCopied, setDocumentationCopied] = useState(null);

  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  const selectedLanguage = useMemo(
    () =>
      LANGUAGE_OPTIONS.find((item) => item.value === language) ||
      LANGUAGE_OPTIONS[0],
    [language]
  );

  const lines = useMemo(() => {
    return code.split("\n");
  }, [code]);

  const totalLines = lines.length;
  const characterCount = code.length;

  /*
   * Keep line-number scrolling synchronized with the textarea.
   */
  const handleEditorScroll = (event) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = event.target.scrollTop;
    }
  };

  /*
   * Change language.
   *
   * If the current source code is still one of our sample codes,
   * replace it with the selected language sample.
   *
   * If the user has entered custom code, preserve it.
   */
  const handleLanguageChange = (event) => {
    const newLanguage = event.target.value;
    const newLanguageData =
      LANGUAGE_OPTIONS.find((item) => item.value === newLanguage) ||
      LANGUAGE_OPTIONS[0];

    const isCurrentSample = LANGUAGE_OPTIONS.some(
      (item) => item.sample === code
    );

    setLanguage(newLanguage);
    setResult(null);
    setError("");

    if (isCurrentSample) {
      setCode(newLanguageData.sample);
    }
  };

  const generateDocumentation = async () => {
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
        "http://127.0.0.1:8000/api/documentation",
        {
          code,
          language,
        }
      );

      setResult(response.data);
    } catch (err) {
      console.error("Documentation generation error:", err);

      if (err.response) {
        const backendMessage =
          err.response.data?.detail ||
          err.response.data?.message ||
          "";

        setError(
          backendMessage ||
            `Documentation service returned an error (${err.response.status}).`
        );
      } else {
        setError(
          "Unable to connect to the documentation service. Make sure the FastAPI backend is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch (err) {
      console.error("Copy failed:", err);
      setError("Unable to copy the source code.");
    }
  };

  const copyDocumentation = async (documentation, index) => {
    try {
      await navigator.clipboard.writeText(documentation || "");

      setDocumentationCopied(index);

      setTimeout(() => {
        setDocumentationCopied(null);
      }, 1800);
    } catch (err) {
      console.error("Documentation copy failed:", err);
      setError("Unable to copy the documentation.");
    }
  };

  const clearCode = () => {
    setCode("");
    setResult(null);
    setError("");

    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleCodeChange = (event) => {
    setCode(event.target.value);

    // Clear old documentation when source code changes.
    setResult(null);
    setError("");
  };

  const documentation = result?.documentation || [];

  const totalItems = result?.total_items ?? documentation.length;

  const functionCount = documentation.filter(
    (item) => item.type === "function"
  ).length;

  const classCount = documentation.filter(
    (item) => item.type === "class"
  ).length;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f7fb",
        color: "#111827",
        padding: "24px 28px 40px",
        boxSizing: "border-box",
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      {/* =========================================================
          PAGE HEADER
      ========================================================= */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "20px",
          marginBottom: "22px",
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "7px",
            }}
          >
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "10px",
                background: "#111827",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
              }}
            >
              <FileText size={20} />
            </div>

            <h1
              style={{
                margin: 0,
                fontSize: "25px",
                fontWeight: 750,
                letterSpacing: "-0.4px",
              }}
            >
              Documentation Generator
            </h1>
          </div>

          <p
            style={{
              margin: "0 0 0 48px",
              color: "#64748b",
              fontSize: "13px",
              lineHeight: 1.5,
            }}
          >
            Automatically generate documentation for functions and classes in
            your source code.
          </p>
        </div>

        <button
          onClick={generateDocumentation}
          disabled={loading}
          style={{
            border: "none",
            background: loading ? "#64748b" : "#111827",
            color: "#ffffff",
            height: "40px",
            padding: "0 16px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: "12px",
            fontWeight: 650,
            boxShadow: "0 2px 5px rgba(15, 23, 42, 0.12)",
          }}
        >
          {loading ? (
            <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />
          ) : (
            <Play size={15} />
          )}

          {loading ? "Generating..." : "Generate Documentation"}
        </button>
      </div>

      {/* =========================================================
          MAIN TWO COLUMN LAYOUT
      ========================================================= */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
          gap: "18px",
          alignItems: "start",
        }}
      >
        {/* =======================================================
            SOURCE CODE PANEL
        ======================================================= */}
        <section
          style={{
            background: "#ffffff",
            border: "1px solid #dfe5ee",
            borderRadius: "10px",
            overflow: "hidden",
            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.03)",
          }}
        >
          {/* Source Header */}
          <div
            style={{
              height: "62px",
              padding: "0 14px",
              borderBottom: "1px solid #e5e7eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxSizing: "border-box",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "7px",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#111827",
                }}
              >
                <Code2 size={15} />
                Source Code
              </div>

              <div
                style={{
                  color: "#94a3b8",
                  fontSize: "10px",
                  marginTop: "3px",
                }}
              >
                Edit source code before generating documentation
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "7px",
              }}
            >
              {/* Language Selector */}
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Braces
                  size={13}
                  style={{
                    position: "absolute",
                    left: "9px",
                    color: "#64748b",
                    pointerEvents: "none",
                  }}
                />

                <select
                  value={language}
                  onChange={handleLanguageChange}
                  style={{
                    height: "32px",
                    minWidth: "125px",
                    padding: "0 28px 0 29px",
                    border: "1px solid #d8dee9",
                    borderRadius: "7px",
                    background: "#ffffff",
                    color: "#334155",
                    fontSize: "11px",
                    fontWeight: 600,
                    outline: "none",
                    cursor: "pointer",
                    appearance: "auto",
                  }}
                  title="Select programming language"
                >
                  {LANGUAGE_OPTIONS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Copy */}
              <button
                onClick={copyCode}
                type="button"
                title="Copy source code"
                style={{
                  width: "32px",
                  height: "32px",
                  border: "1px solid #d8dee9",
                  borderRadius: "7px",
                  background: copied ? "#ecfdf5" : "#ffffff",
                  color: copied ? "#059669" : "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                {copied ? <CheckCircle size={15} /> : <Copy size={15} />}
              </button>

              {/* Clear */}
              <button
                onClick={clearCode}
                type="button"
                title="Clear source code"
                style={{
                  width: "32px",
                  height: "32px",
                  border: "1px solid #d8dee9",
                  borderRadius: "7px",
                  background: "#ffffff",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>

          {/* Editor */}
          <div
            style={{
              background: "#0f172a",
              borderBottom: "1px solid #1e293b",
            }}
          >
            <div
              style={{
                display: "flex",
                height: "500px",
                overflow: "hidden",
              }}
            >
              {/* LINE NUMBER GUTTER */}
              <div
                ref={lineNumbersRef}
                aria-hidden="true"
                style={{
                  width: "54px",
                  flexShrink: 0,
                  background: "#111827",
                  borderRight: "1px solid #263244",
                  color: "#64748b",
                  overflow: "hidden",
                  paddingTop: "16px",
                  boxSizing: "border-box",
                  fontFamily:
                    '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
                  fontSize: "12px",
                  lineHeight: "21px",
                  textAlign: "right",
                  userSelect: "none",
                }}
              >
                {lines.map((_, index) => (
                  <div
                    key={index}
                    style={{
                      height: "21px",
                      paddingRight: "13px",
                      boxSizing: "border-box",
                    }}
                  >
                    {index + 1}
                  </div>
                ))}
              </div>

              {/* CODE TEXTAREA */}
              <textarea
                ref={textareaRef}
                value={code}
                onChange={handleCodeChange}
                onScroll={handleEditorScroll}
                spellCheck="false"
                autoCapitalize="off"
                autoCorrect="off"
                wrap="off"
                placeholder={`Paste your ${selectedLanguage.label} code here...`}
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: "100%",
                  resize: "none",
                  border: "none",
                  outline: "none",
                  background: "#0f172a",
                  color: "#e2e8f0",
                  padding: "16px 18px",
                  boxSizing: "border-box",
                  fontFamily:
                    '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
                  fontSize: "12px",
                  lineHeight: "21px",
                  tabSize: 4,
                  overflow: "auto",
                  whiteSpace: "pre",
                }}
              />
            </div>

            {/* Editor Footer */}
            <div
              style={{
                height: "34px",
                padding: "0 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                color: "#64748b",
                background: "#111827",
                borderTop: "1px solid #263244",
                fontFamily:
                  '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
                fontSize: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <span>{selectedLanguage.label}</span>
                <span>{selectedLanguage.extension}</span>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                }}
              >
                <span>{totalLines} lines</span>
                <span>{characterCount} characters</span>
              </div>
            </div>
          </div>

          {/* Editor Info */}
          <div
            style={{
              padding: "12px 14px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#64748b",
              fontSize: "11px",
              background: "#ffffff",
            }}
          >
            <Info size={14} />

            <span>
              Select a language, edit your code, then click{" "}
              <strong style={{ color: "#334155" }}>
                Generate Documentation
              </strong>
              .
            </span>
          </div>
        </section>

        {/* =======================================================
            RESULTS PANEL
        ======================================================= */}
        <section
          style={{
            background: "#ffffff",
            border: "1px solid #dfe5ee",
            borderRadius: "10px",
            overflow: "hidden",
            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.03)",
          }}
        >
          {/* Results Header */}
          <div
            style={{
              minHeight: "62px",
              padding: "12px 14px",
              borderBottom: "1px solid #e5e7eb",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxSizing: "border-box",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "7px",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#111827",
                }}
              >
                <BookOpen size={15} />
                Generated Documentation
              </div>

              <div
                style={{
                  color: "#94a3b8",
                  fontSize: "10px",
                  marginTop: "3px",
                }}
              >
                {result
                  ? `${totalItems} documentation ${
                      totalItems === 1 ? "item" : "items"
                    } generated`
                  : "Generate documentation to see results"}
              </div>
            </div>

            {result && (
              <div
                style={{
                  padding: "5px 9px",
                  borderRadius: "6px",
                  background: "#ecfdf5",
                  color: "#047857",
                  fontSize: "10px",
                  fontWeight: 650,
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                <CheckCircle size={12} />
                Completed
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                margin: "12px 14px 0",
                padding: "11px 12px",
                borderRadius: "7px",
                border: "1px solid #fecaca",
                background: "#fef2f2",
                color: "#b91c1c",
                display: "flex",
                alignItems: "flex-start",
                gap: "8px",
                fontSize: "11px",
                lineHeight: 1.5,
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div
              style={{
                minHeight: "530px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "30px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "58px",
                  height: "58px",
                  borderRadius: "14px",
                  background: "#eef2ff",
                  color: "#4f46e5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "16px",
                }}
              >
                <Loader2
                  size={28}
                  style={{
                    animation: "spin 1s linear infinite",
                  }}
                />
              </div>

              <h3
                style={{
                  margin: "0 0 7px",
                  fontSize: "15px",
                  color: "#111827",
                }}
              >
                Generating documentation...
              </h3>

              <p
                style={{
                  margin: 0,
                  maxWidth: "350px",
                  color: "#64748b",
                  fontSize: "11px",
                  lineHeight: 1.6,
                }}
              >
                The documentation engine is analyzing your functions and
                classes.
              </p>
            </div>
          )}

          {/* Initial State */}
          {!loading && !error && !result && (
            <div
              style={{
                minHeight: "530px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "30px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: "58px",
                  height: "58px",
                  borderRadius: "14px",
                  background: "#f1f5f9",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "16px",
                }}
              >
                <BookOpen size={26} />
              </div>

              <h3
                style={{
                  margin: "0 0 7px",
                  fontSize: "15px",
                  color: "#111827",
                }}
              >
                No documentation generated yet
              </h3>

              <p
                style={{
                  margin: 0,
                  maxWidth: "360px",
                  color: "#64748b",
                  fontSize: "11px",
                  lineHeight: 1.6,
                }}
              >
                Enter your source code on the left and click{" "}
                <strong>Generate Documentation</strong> to analyze your
                functions and classes.
              </p>
            </div>
          )}

          {/* =====================================================
              RESULTS
          ===================================================== */}
          {!loading && !error && result && (
            <div
              style={{
                padding: "14px",
              }}
            >
              {/* Summary Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: "10px",
                  marginBottom: "18px",
                }}
              >
                {/* Total */}
                <div
                  style={{
                    border: "1px solid #dbeafe",
                    borderLeft: "3px solid #2563eb",
                    borderRadius: "7px",
                    padding: "11px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      width: "31px",
                      height: "31px",
                      borderRadius: "7px",
                      background: "#eff6ff",
                      color: "#2563eb",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <FileText size={15} />
                  </div>

                  <div>
                    <strong
                      style={{
                        display: "block",
                        fontSize: "17px",
                        lineHeight: 1,
                        color: "#111827",
                      }}
                    >
                      {totalItems}
                    </strong>

                    <span
                      style={{
                        display: "block",
                        marginTop: "4px",
                        fontSize: "9px",
                        color: "#64748b",
                      }}
                    >
                      Total Items
                    </span>
                  </div>
                </div>

                {/* Functions */}
                <div
                  style={{
                    border: "1px solid #fed7aa",
                    borderLeft: "3px solid #f59e0b",
                    borderRadius: "7px",
                    padding: "11px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      width: "31px",
                      height: "31px",
                      borderRadius: "7px",
                      background: "#fffbeb",
                      color: "#d97706",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Code2 size={15} />
                  </div>

                  <div>
                    <strong
                      style={{
                        display: "block",
                        fontSize: "17px",
                        lineHeight: 1,
                        color: "#111827",
                      }}
                    >
                      {functionCount}
                    </strong>

                    <span
                      style={{
                        display: "block",
                        marginTop: "4px",
                        fontSize: "9px",
                        color: "#64748b",
                      }}
                    >
                      Functions
                    </span>
                  </div>
                </div>

                {/* Classes */}
                <div
                  style={{
                    border: "1px solid #fecaca",
                    borderLeft: "3px solid #ef4444",
                    borderRadius: "7px",
                    padding: "11px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      width: "31px",
                      height: "31px",
                      borderRadius: "7px",
                      background: "#fef2f2",
                      color: "#dc2626",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Box size={15} />
                  </div>

                  <div>
                    <strong
                      style={{
                        display: "block",
                        fontSize: "17px",
                        lineHeight: 1,
                        color: "#111827",
                      }}
                    >
                      {classCount}
                    </strong>

                    <span
                      style={{
                        display: "block",
                        marginTop: "4px",
                        fontSize: "9px",
                        color: "#64748b",
                      }}
                    >
                      Classes
                    </span>
                  </div>
                </div>
              </div>

              {/* Documentation Heading */}
              <div
                style={{
                  marginBottom: "10px",
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#111827",
                  }}
                >
                  Generated Documentation
                </h3>

                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "10px",
                    color: "#94a3b8",
                  }}
                >
                  Documentation generated from detected code elements.
                </p>
              </div>

              {/* Documentation Items */}
              {documentation.length === 0 ? (
                <div
                  style={{
                    border: "1px dashed #cbd5e1",
                    borderRadius: "8px",
                    padding: "25px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "9px",
                    color: "#64748b",
                    fontSize: "11px",
                  }}
                >
                  <AlertTriangle size={17} />

                  <span>
                    No documentation items were found. Make sure your source
                    code contains functions or classes.
                  </span>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {documentation.map((item, index) => (
                    <div
                      key={`${item.type}-${item.name}-${index}`}
                      style={{
                        border: "1px solid #dbe3ee",
                        borderLeft:
                          item.type === "class"
                            ? "3px solid #7c3aed"
                            : "3px solid #2563eb",
                        borderRadius: "8px",
                        padding: "12px",
                        background: "#ffffff",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: "10px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "9px",
                            minWidth: 0,
                          }}
                        >
                          <div
                            style={{
                              width: "27px",
                              height: "27px",
                              borderRadius: "6px",
                              background:
                                item.type === "class"
                                  ? "#f5f3ff"
                                  : "#eff6ff",
                              color:
                                item.type === "class"
                                  ? "#7c3aed"
                                  : "#2563eb",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            {item.type === "class" ? (
                              <Box size={14} />
                            ) : (
                              <Code2 size={14} />
                            )}
                          </div>

                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "7px",
                              }}
                            >
                              <strong
                                style={{
                                  fontSize: "11px",
                                  color: "#111827",
                                }}
                              >
                                {item.type === "class"
                                  ? `Class: ${item.name}`
                                  : `Function: ${item.name}`}
                              </strong>

                              {item.line > 0 && (
                                <span
                                  style={{
                                    padding: "3px 6px",
                                    borderRadius: "5px",
                                    background: "#f1f5f9",
                                    color: "#64748b",
                                    fontSize: "8px",
                                    fontWeight: 600,
                                  }}
                                >
                                  Line {item.line}
                                </span>
                              )}
                            </div>

                            <p
                              style={{
                                margin: "5px 0 0",
                                fontSize: "9px",
                                lineHeight: 1.5,
                                color: "#64748b",
                              }}
                            >
                              {item.description ||
                                "No description available."}
                            </p>

                            {item.parameters?.length > 0 && (
                              <div
                                style={{
                                  marginTop: "6px",
                                  fontSize: "9px",
                                  color: "#64748b",
                                }}
                              >
                                <strong style={{ color: "#334155" }}>
                                  Parameters:
                                </strong>{" "}
                                {item.parameters.join(", ")}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Generated Documentation Code Block */}
                      <pre
                        style={{
                          margin: "10px 0 8px 36px",
                          padding: "10px 12px",
                          borderRadius: "6px",
                          background: "#0f172a",
                          color: "#cbd5e1",
                          fontFamily:
                            '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
                          fontSize: "9px",
                          lineHeight: 1.5,
                          overflowX: "auto",
                          whiteSpace: "pre-wrap",
                          wordBreak: "break-word",
                        }}
                      >
                        {item.documentation ||
                          "No documentation generated."}
                      </pre>

                      <div style={{ marginLeft: "36px" }}>
                        <button
                          onClick={() =>
                            copyDocumentation(
                              item.documentation || "",
                              index
                            )
                          }
                          type="button"
                          style={{
                            height: "28px",
                            padding: "0 9px",
                            border: "1px solid #d8dee9",
                            borderRadius: "6px",
                            background:
                              documentationCopied === index
                                ? "#ecfdf5"
                                : "#ffffff",
                            color:
                              documentationCopied === index
                                ? "#059669"
                                : "#475569",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            fontSize: "9px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {documentationCopied === index ? (
                            <CheckCircle size={12} />
                          ) : (
                            <Copy size={12} />
                          )}

                          {documentationCopied === index
                            ? "Copied"
                            : "Copy Documentation"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Success */}
              <div
                style={{
                  marginTop: "12px",
                  padding: "9px 11px",
                  borderRadius: "6px",
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  color: "#15803d",
                  display: "flex",
                  alignItems: "center",
                  gap: "7px",
                  fontSize: "10px",
                  fontWeight: 550,
                }}
              >
                <CheckCircle size={14} />

                <span>
                  {result.message ||
                    "Documentation generated successfully."}
                </span>
              </div>

              {/* =================================================
                  GENERATION DETAILS
              ================================================= */}
              <div
                style={{
                  marginTop: "12px",
                  border: "1px solid #dbe3ee",
                  borderRadius: "8px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "11px 12px",
                    borderBottom: "1px solid #e5e7eb",
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                  }}
                >
                  <Terminal size={14} color="#64748b" />

                  <strong
                    style={{
                      fontSize: "11px",
                      color: "#111827",
                    }}
                  >
                    Generation Details
                  </strong>
                </div>

                <div>
                  {[
                    [
                      "Language",
                      result.language || selectedLanguage.label,
                    ],
                    ["Total Items", totalItems],
                    ["Functions Documented", functionCount],
                    ["Classes Documented", classCount],
                  ].map(([label, value], index) => (
                    <div
                      key={label}
                      style={{
                        minHeight: "35px",
                        padding: "0 12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderBottom:
                          index !== 3
                            ? "1px solid #eef2f7"
                            : "none",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "9px",
                          color: "#64748b",
                        }}
                      >
                        {label}
                      </span>

                      <strong
                        style={{
                          fontSize: "9px",
                          color: "#111827",
                        }}
                      >
                        {value}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* =========================================================
          SMALL RESPONSIVE / ANIMATION CSS
      ========================================================= */}
      <style>
        {`
          @keyframes spin {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }

          @media (max-width: 1100px) {
            div[style*="grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)"] {
              grid-template-columns: 1fr !important;
            }
          }

          @media (max-width: 700px) {
            body {
              overflow-x: hidden;
            }
          }

          textarea::placeholder {
            color: #475569;
          }

          textarea::-webkit-scrollbar {
            width: 10px;
            height: 10px;
          }

          textarea::-webkit-scrollbar-track {
            background: #0f172a;
          }

          textarea::-webkit-scrollbar-thumb {
            background: #334155;
            border-radius: 6px;
          }

          textarea::-webkit-scrollbar-thumb:hover {
            background: #475569;
          }

          select:focus {
            border-color: #94a3b8 !important;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.08);
          }

          button {
            transition:
              background-color 0.15s ease,
              border-color 0.15s ease,
              color 0.15s ease,
              transform 0.1s ease;
          }

          button:not(:disabled):hover {
            transform: translateY(-1px);
          }
        `}
      </style>
    </div>
  );
}

export default DocumentationPage;