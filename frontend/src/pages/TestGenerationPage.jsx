import { useState } from "react";
import axios from "axios";
import {
  FileCode2,
  Play,
  Copy,
  Trash2,
  CheckCircle,
  AlertTriangle,
  TestTube2,
  Code2,
  Check,
  Sparkles,
  FileText,
  Layers,
} from "lucide-react";

function TestGeneration() {
  const [code, setCode] = useState(
`def add(a, b):
    return a + b

def multiply(a, b):
    return a * b`
  );

  const [language, setLanguage] = useState("python");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);

  const generateTests = async () => {
    if (!code.trim()) {
      setError("Please enter some source code first.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setCopiedIndex(null);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/tests",
        {
          code,
          language,
        }
      );

      setResult(response.data);
    } catch (err) {
      console.error("Test generation error:", err);

      if (err.response) {
        setError(
          `Test generation service returned an error (${err.response.status}).`
        );
      } else {
        setError(
          "Unable to connect to the test generation service. Make sure the FastAPI backend is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch (err) {
      console.error("Copy failed:", err);
      setError("Unable to copy the source code.");
    }
  };

  const copyTest = async (testCode, index) => {
    if (!testCode) {
      setError("No test code is available to copy.");
      return;
    }

    try {
      await navigator.clipboard.writeText(testCode);

      setCopiedIndex(index);

      setTimeout(() => {
        setCopiedIndex(null);
      }, 1800);
    } catch (err) {
      console.error("Test copy failed:", err);
      setError("Unable to copy the generated test.");
    }
  };

  const clearCode = () => {
    setCode("");
    setResult(null);
    setError("");
    setCopiedIndex(null);
  };

  const handleCodeChange = (event) => {
    setCode(event.target.value);
    setResult(null);
    setError("");
    setCopiedIndex(null);
  };

  const tests = Array.isArray(result?.tests) ? result.tests : [];

  const totalTests =
    result?.total_tests !== undefined
      ? result.total_tests
      : tests.length;

  const languageLabel =
    result?.language || language;

  const getLanguageLabel = (value) => {
    const labels = {
      python: "Python",
      javascript: "JavaScript",
      java: "Java",
      cpp: "C++",
      c: "C",
    };

    return labels[value] || value;
  };

  const getTestTypeLabel = (type) => {
    if (!type) return "Test Case";

    return type
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  return (
    <>
      <style>{`
        .test-generation-page {
          min-height: 100%;
          padding: 28px 30px 40px;
          background: #f5f7fb;
          color: #0f172a;
          box-sizing: border-box;
        }

        .test-generation-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 24px;
        }

        .test-generation-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .test-generation-title-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 11px;
          background: #111a2e;
          color: #ffffff;
        }

        .test-generation-title h1 {
          margin: 0;
          font-size: 27px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.5px;
        }

        .test-generation-subtitle {
          margin: 7px 0 0 54px;
          color: #64748b;
          font-size: 13px;
        }

        .generate-button {
          border: none;
          border-radius: 8px;
          background: #111a2e;
          color: #ffffff;
          min-height: 42px;
          padding: 0 17px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
          transition: 0.2s ease;
          white-space: nowrap;
        }

        .generate-button:hover {
          background: #1e293b;
          transform: translateY(-1px);
        }

        .generate-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .test-generation-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 18px;
          align-items: stretch;
        }

        .test-panel {
          background: #ffffff;
          border: 1px solid #dce3ed;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
        }

        .panel-header {
          min-height: 58px;
          padding: 11px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border-bottom: 1px solid #e5eaf1;
          box-sizing: border-box;
        }

        .panel-title {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .panel-title-icon {
          width: 29px;
          height: 29px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          background: #eef2ff;
          color: #4f46e5;
        }

        .panel-title strong {
          display: block;
          font-size: 13px;
          font-weight: 700;
        }

        .panel-title span {
          display: block;
          margin-top: 2px;
          color: #94a3b8;
          font-size: 11px;
        }

        .panel-actions {
          display: flex;
          gap: 6px;
        }

        .icon-button {
          width: 31px;
          height: 31px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #dce3ed;
          border-radius: 7px;
          background: #ffffff;
          color: #475569;
          cursor: pointer;
          transition: 0.18s ease;
        }

        .icon-button:hover {
          background: #f1f5f9;
          color: #111827;
        }

        .source-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 13px;
          border-bottom: 1px solid #e5eaf1;
          background: #fafbfc;
        }

        .language-select {
          height: 34px;
          min-width: 130px;
          padding: 0 10px;
          border: 1px solid #cfd8e3;
          border-radius: 7px;
          background: #ffffff;
          color: #1e293b;
          font-size: 12px;
          font-weight: 600;
          outline: none;
          cursor: pointer;
        }

        .language-select:focus {
          border-color: #64748b;
          box-shadow: 0 0 0 3px rgba(100, 116, 139, 0.1);
        }

        .code-editor-wrapper {
          height: 445px;
          display: flex;
          background: #0f172a;
          overflow: hidden;
        }

        .line-numbers {
          width: 48px;
          flex-shrink: 0;
          padding: 17px 9px 17px 0;
          box-sizing: border-box;
          background: #0b1220;
          color: #64748b;
          text-align: right;
          font-family: Consolas, Monaco, "Courier New", monospace;
          font-size: 12px;
          line-height: 20px;
          user-select: none;
          overflow: hidden;
        }

        .line-number {
          height: 20px;
        }

        .source-code-textarea {
          flex: 1;
          min-width: 0;
          height: 100%;
          padding: 17px 16px;
          border: none;
          outline: none;
          resize: none;
          background: #0f172a;
          color: #e2e8f0;
          font-family: Consolas, Monaco, "Courier New", monospace;
          font-size: 12px;
          line-height: 20px;
          white-space: pre;
          overflow: auto;
          tab-size: 4;
        }

        .source-code-textarea::placeholder {
          color: #64748b;
        }

        .source-footer {
          height: 42px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid #e5eaf1;
          color: #94a3b8;
          font-size: 11px;
        }

        .source-footer-left {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .source-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #22c55e;
        }

        .results-panel {
          min-height: 545px;
        }

        .results-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 9px;
          padding: 14px;
          border-bottom: 1px solid #e5eaf1;
        }

        .summary-card {
          min-height: 66px;
          padding: 10px;
          box-sizing: border-box;
          border: 1px solid #dce3ed;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 9px;
          background: #ffffff;
        }

        .summary-icon {
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 7px;
          background: #f1f5f9;
          color: #475569;
        }

        .summary-card strong {
          display: block;
          font-size: 17px;
          line-height: 1;
        }

        .summary-card span {
          display: block;
          margin-top: 4px;
          color: #94a3b8;
          font-size: 10px;
        }

        .tests-container {
          padding: 14px;
          max-height: 535px;
          overflow-y: auto;
        }

        .tests-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 11px;
        }

        .tests-heading h3 {
          margin: 0;
          font-size: 13px;
          font-weight: 700;
        }

        .tests-heading span {
          color: #94a3b8;
          font-size: 10px;
        }

        .test-card {
          margin-bottom: 10px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          background: #ffffff;
          overflow: hidden;
          transition: 0.18s ease;
        }

        .test-card:hover {
          border-color: #b8c4d5;
          box-shadow: 0 3px 10px rgba(15, 23, 42, 0.05);
        }

        .test-card-header {
          min-height: 49px;
          padding: 9px 11px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          background: #fafbfc;
          border-bottom: 1px solid #e5eaf1;
        }

        .test-card-title {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }

        .test-card-icon {
          width: 27px;
          height: 27px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          background: #eef2ff;
          color: #4f46e5;
          flex-shrink: 0;
        }

        .test-card-title strong {
          display: block;
          font-size: 12px;
          font-weight: 700;
        }

        .test-card-title span {
          display: block;
          margin-top: 2px;
          color: #94a3b8;
          font-size: 9px;
        }

        .test-type-badge {
          flex-shrink: 0;
          padding: 4px 7px;
          border: 1px solid #dce3ed;
          border-radius: 5px;
          color: #64748b;
          background: #ffffff;
          font-size: 9px;
          font-weight: 600;
        }

        .test-description {
          margin: 0;
          padding: 9px 11px 7px;
          color: #64748b;
          font-size: 10px;
          line-height: 1.5;
        }

        .test-code-wrapper {
          margin: 0 11px 10px;
          border: 1px solid #263247;
          border-radius: 7px;
          overflow: hidden;
          background: #111827;
        }

        .test-code-header {
          height: 32px;
          padding: 0 9px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #172033;
          border-bottom: 1px solid #263247;
        }

        .test-code-label {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #94a3b8;
          font-size: 9px;
          font-weight: 600;
        }

        .copy-test-button {
          height: 25px;
          padding: 0 8px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 1px solid #334155;
          border-radius: 5px;
          background: #1e293b;
          color: #cbd5e1;
          font-size: 9px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.18s ease;
        }

        .copy-test-button:hover {
          background: #334155;
          color: #ffffff;
        }

        .copy-test-button.copied {
          background: #14532d;
          border-color: #166534;
          color: #bbf7d0;
        }

        .test-code {
          margin: 0;
          padding: 12px;
          min-height: 48px;
          max-height: 180px;
          overflow: auto;
          color: #e2e8f0;
          background: #111827;
          font-family: Consolas, Monaco, "Courier New", monospace;
          font-size: 10px;
          line-height: 17px;
          white-space: pre-wrap;
          word-break: break-word;
        }

        .no-code-message {
          padding: 16px;
          margin: 0 11px 10px;
          border: 1px dashed #cbd5e1;
          border-radius: 7px;
          background: #f8fafc;
          color: #64748b;
          font-size: 10px;
        }

        .success-message {
          margin: 0 14px 14px;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #bbf7d0;
          border-radius: 7px;
          background: #f0fdf4;
          color: #166534;
          font-size: 10px;
        }

        .error-message {
          margin: 14px;
          padding: 11px 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #fecaca;
          border-radius: 7px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 11px;
        }

        .empty-state {
          min-height: 430px;
          padding: 30px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .empty-state-icon {
          width: 58px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          background: #eef2ff;
          color: #4f46e5;
          margin-bottom: 14px;
        }

        .empty-state h3 {
          margin: 0;
          font-size: 15px;
        }

        .empty-state p {
          max-width: 360px;
          margin: 7px 0 0;
          color: #94a3b8;
          font-size: 11px;
          line-height: 1.6;
        }

        .details-panel {
          margin-top: 18px;
          background: #ffffff;
          border: 1px solid #dce3ed;
          border-radius: 12px;
          overflow: hidden;
        }

        .details-header {
          padding: 13px 15px;
          border-bottom: 1px solid #e5eaf1;
        }

        .details-header h3 {
          margin: 0;
          font-size: 13px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
        }

        .detail-item {
          padding: 13px 15px;
          border-right: 1px solid #e5eaf1;
        }

        .detail-item:last-child {
          border-right: none;
        }

        .detail-item span {
          display: block;
          color: #94a3b8;
          font-size: 10px;
          margin-bottom: 5px;
        }

        .detail-item strong {
          font-size: 12px;
        }

        @media (max-width: 1100px) {
          .test-generation-grid {
            grid-template-columns: 1fr;
          }

          .results-panel {
            min-height: auto;
          }

          .tests-container {
            max-height: none;
          }
        }

        @media (max-width: 700px) {
          .test-generation-page {
            padding: 18px;
          }

          .test-generation-header {
            flex-direction: column;
          }

          .generate-button {
            width: 100%;
          }

          .results-summary {
            grid-template-columns: 1fr;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .detail-item {
            border-right: none;
            border-bottom: 1px solid #e5eaf1;
          }

          .detail-item:last-child {
            border-bottom: none;
          }
        }
      `}</style>

      <div className="test-generation-page">

        {/* HEADER */}
        <div className="test-generation-header">
          <div>
            <div className="test-generation-title">
              <div className="test-generation-title-icon">
                <TestTube2 size={22} />
              </div>

              <h1>Test Generation</h1>
            </div>

            <p className="test-generation-subtitle">
              Automatically generate useful test cases for your source code.
            </p>
          </div>

          <button
            className="generate-button"
            onClick={generateTests}
            disabled={loading}
          >
            <Play size={15} />

            {loading ? "Generating Tests..." : "Generate Tests"}
          </button>
        </div>

        {/* MAIN GRID */}
        <div className="test-generation-grid">

          {/* SOURCE CODE */}
          <section className="test-panel">

            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-title-icon">
                  <FileCode2 size={15} />
                </div>

                <div>
                  <strong>Source Code</strong>
                  <span>
                    Write or paste the code you want to test
                  </span>
                </div>
              </div>

              <div className="panel-actions">
                <button
                  className="icon-button"
                  onClick={copyCode}
                  title="Copy source code"
                  type="button"
                >
                  <Copy size={14} />
                </button>

                <button
                  className="icon-button"
                  onClick={clearCode}
                  title="Clear source code"
                  type="button"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="source-toolbar">
              <select
                className="language-select"
                value={language}
                onChange={(event) => {
                  setLanguage(event.target.value);
                  setResult(null);
                  setError("");
                }}
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="c">C</option>
              </select>

              <span style={{ fontSize: "10px", color: "#94a3b8" }}>
                {code.split("\n").length} lines
              </span>
            </div>

            <div className="code-editor-wrapper">

              <div className="line-numbers">
                {code.split("\n").map((_, index) => (
                  <div className="line-number" key={index}>
                    {index + 1}
                  </div>
                ))}
              </div>

              <textarea
                className="source-code-textarea"
                value={code}
                onChange={handleCodeChange}
                spellCheck="false"
                placeholder="Paste your source code here..."
              />
            </div>

            <div className="source-footer">
              <div className="source-footer-left">
                <span className="source-status-dot"></span>

                <span>
                  {code.trim()
                    ? "Source ready for analysis"
                    : "Waiting for source code"}
                </span>
              </div>

              <span>
                {code.length} characters
              </span>
            </div>
          </section>

          {/* GENERATED TESTS */}
          <section className="test-panel results-panel">

            <div className="panel-header">
              <div className="panel-title">
                <div className="panel-title-icon">
                  <Sparkles size={15} />
                </div>

                <div>
                  <strong>Generated Tests</strong>

                  <span>
                    {result
                      ? `${totalTests} test ${
                          totalTests === 1 ? "case" : "cases"
                        } generated`
                      : "Your generated test cases will appear here"}
                  </span>
                </div>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="error-message">
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* LOADING */}
            {loading && (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <Sparkles size={27} />
                </div>

                <h3>Generating test cases...</h3>

                <p>
                  The test generation engine is analyzing your
                  functions and creating useful test scenarios.
                </p>
              </div>
            )}

            {/* INITIAL STATE */}
            {!loading && !error && !result && (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <TestTube2 size={27} />
                </div>

                <h3>Ready to generate tests</h3>

                <p>
                  Add your source code, select the programming
                  language, and click "Generate Tests".
                </p>
              </div>
            )}

            {/* RESULTS */}
            {!loading && !error && result && (
              <>
                {/* SUMMARY */}
                <div className="results-summary">

                  <div className="summary-card">
                    <div className="summary-icon">
                      <TestTube2 size={16} />
                    </div>

                    <div>
                      <strong>{totalTests}</strong>
                      <span>Total Tests</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="summary-icon">
                      <Code2 size={16} />
                    </div>

                    <div>
                      <strong>{languageLabel}</strong>
                      <span>Language</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="summary-icon">
                      <Layers size={16} />
                    </div>

                    <div>
                      <strong>{tests.length}</strong>
                      <span>Generated Cases</span>
                    </div>
                  </div>

                </div>

                <div className="tests-container">

                  <div className="tests-heading">
                    <div>
                      <h3>Generated Test Cases</h3>

                      <span>
                        Ready-to-use tests generated from your source code
                      </span>
                    </div>

                    <span>
                      {getLanguageLabel(languageLabel)}
                    </span>
                  </div>

                  {tests.length === 0 ? (
                    <div className="no-code-message">
                      No test cases were generated. Make sure your source
                      code contains testable functions or methods.
                    </div>
                  ) : (
                    tests.map((test, index) => {

                      const testCode =
                        test.code ||
                        test.test_code ||
                        test.generated_code ||
                        "";

                      return (
                        <div
                          className="test-card"
                          key={`${test.name || "test"}-${index}`}
                        >

                          {/* TEST HEADER */}
                          <div className="test-card-header">

                            <div className="test-card-title">

                              <div className="test-card-icon">
                                <TestTube2 size={14} />
                              </div>

                              <div>
                                <strong>
                                  {test.name ||
                                    `Test Case ${index + 1}`}
                                </strong>

                                <span>
                                  Generated test #{index + 1}
                                </span>
                              </div>

                            </div>

                            <span className="test-type-badge">
                              {getTestTypeLabel(test.type)}
                            </span>

                          </div>

                          {/* DESCRIPTION */}
                          {test.description && (
                            <p className="test-description">
                              {test.description}
                            </p>
                          )}

                          {/* ACTUAL TEST CODE */}
                          {testCode ? (
                            <div className="test-code-wrapper">

                              <div className="test-code-header">

                                <div className="test-code-label">
                                  <FileCode2 size={12} />
                                  Generated Test Code
                                </div>

                                <button
                                  className={`copy-test-button ${
                                    copiedIndex === index
                                      ? "copied"
                                      : ""
                                  }`}
                                  type="button"
                                  onClick={() =>
                                    copyTest(testCode, index)
                                  }
                                >
                                  {copiedIndex === index ? (
                                    <>
                                      <Check size={12} />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={12} />
                                      Copy Test
                                    </>
                                  )}
                                </button>

                              </div>

                              <pre className="test-code">
                                {testCode}
                              </pre>

                            </div>
                          ) : (
                            <div className="no-code-message">
                              No generated test code was returned for
                              this test case.
                            </div>
                          )}

                        </div>
                      );
                    })
                  )}

                </div>

                {/* SUCCESS */}
                <div className="success-message">
                  <CheckCircle size={15} />

                  <span>
                    {result.message ||
                      "Test generation completed successfully."}
                  </span>
                </div>
              </>
            )}
          </section>
        </div>

        {/* DETAILS */}
        {result && !loading && (
          <section className="details-panel">

            <div className="details-header">
              <h3>Generation Details</h3>
            </div>

            <div className="details-grid">

              <div className="detail-item">
                <span>Language</span>

                <strong>
                  {getLanguageLabel(languageLabel)}
                </strong>
              </div>

              <div className="detail-item">
                <span>Total Tests</span>

                <strong>
                  {totalTests}
                </strong>
              </div>

              <div className="detail-item">
                <span>Status</span>

                <strong
                  style={{
                    color: "#16a34a",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <CheckCircle size={13} />
                  Completed
                </strong>
              </div>

            </div>
          </section>
        )}

      </div>
    </>
  );
}

export default TestGeneration;