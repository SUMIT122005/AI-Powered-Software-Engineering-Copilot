import { useRef, useState } from "react";
import axios from "axios";
import Editor from "@monaco-editor/react";
import {
  Code2,
  Play,
  Copy,
  Check,
  Sparkles,
  AlertCircle,
} from "lucide-react";

function WorkspacePage() {
  const editorRef = useRef(null);

  const [code, setCode] = useState(
`def calculate(a, b):
    result = a + b
    return result

print(calculate(10, 20))`
  );

  const [language, setLanguage] = useState("python");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const [completionSuggestions, setCompletionSuggestions] = useState([]);
  const [completionLoading, setCompletionLoading] = useState(false);

  // =========================
  // ANALYZE CODE
  // =========================

  const analyzeCode = async () => {
    if (!code.trim()) {
      setError("Please enter some code first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/analyze",
        {
          code,
          language,
        }
      );

      setResult(response.data);
    } catch (err) {
      console.error("Analysis error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to connect to the analysis server."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // AI CODE COMPLETION
  // =========================

  const getCompletionSuggestions = async () => {
    if (!code.trim()) {
      setError("Please enter some code first.");
      return;
    }

    setCompletionLoading(true);
    setError("");
    setCompletionSuggestions([]);

    try {
      const editor = editorRef.current;

      const cursorPosition = editor?.getPosition();

      const response = await axios.post(
        "http://127.0.0.1:8000/api/completion",
        {
          code,
          language,
          cursor_line: cursorPosition?.lineNumber || 1,
        }
      );

      setCompletionSuggestions(
        response.data.suggestions || []
      );
    } catch (err) {
      console.error("Completion error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to generate completion suggestions."
      );
    } finally {
      setCompletionLoading(false);
    }
  };

  // =========================
  // USE AI SUGGESTION
  // =========================

  const useSuggestion = (suggestion) => {
    try {
      const editor = editorRef.current;

      if (!editor) {
        setError("Editor is not ready.");
        return;
      }

      const model = editor.getModel();

      if (!model) {
        setError("Editor model is not available.");
        return;
      }

      const position = editor.getPosition();

      if (!position) {
        setError("Unable to determine editor position.");
        return;
      }

      /*
       * Prefer actual code returned by the backend.
       *
       * Supported fields:
       * suggestion.code
       * suggestion.suggestion
       * suggestion.insert
       */

      const suggestionCode =
        suggestion?.code ||
        suggestion?.suggestion ||
        suggestion?.insert ||
        "";

      if (!suggestionCode.trim()) {
        setError(
          "This suggestion does not contain executable code. The AI suggestion is only descriptive."
        );
        return;
      }

      /*
       * Insert the suggestion at the current cursor position.
       */

      const range = {
        startLineNumber: position.lineNumber,
        startColumn: position.column,
        endLineNumber: position.lineNumber,
        endColumn: position.column,
      };

      editor.executeEdits("ai-code-suggestion", [
        {
          range,
          text: suggestionCode,
          forceMoveMarkers: true,
        },
      ]);

      /*
       * Get the updated Monaco content.
       */

      const updatedCode = editor.getValue();

      setCode(updatedCode);

      setResult(null);
      setError("");

      /*
       * Remove suggestions after successfully using one.
       */

      setCompletionSuggestions([]);

      /*
       * Put focus back into Monaco.
       */

      editor.focus();

    } catch (err) {
      console.error("Suggestion insertion error:", err);

      setError(
        "Unable to insert the AI suggestion into the editor."
      );
    }
  };

  // =========================
  // COPY CODE
  // =========================

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error("Copy error:", err);

      setError("Unable to copy the code.");
    }
  };

  // =========================
  // OPEN AI ASSISTANT
  // =========================

  const openAssistant = () => {
    window.location.href = "/assistant";
  };

  // =========================
  // MONACO LANGUAGE
  // =========================

  const getMonacoLanguage = () => {
    const languageMap = {
      python: "python",
      javascript: "javascript",
      java: "java",
      cpp: "cpp",
    };

    return languageMap[language] || "python";
  };

  // =========================
  // CHANGE LANGUAGE
  // =========================

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    setResult(null);
    setCompletionSuggestions([]);
    setError("");
  };

  return (
    <div className="workspace-page">

      {/* =========================
          HEADER
      ========================= */}

      <div className="workspace-header">

        <div>
          <div className="workspace-title">
            <Code2 size={25} />
            <h1>Code Workspace</h1>
          </div>

          <p>
            Write, analyze, and improve your code with AI-powered tools.
          </p>
        </div>

        {/* =========================
            ACTIONS
        ========================= */}

        <div className="workspace-actions">

          {/* Language */}

          <select
            value={language}
            onChange={(e) =>
              handleLanguageChange(e.target.value)
            }
          >
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>

          {/* Copy */}

          <button
            className="workspace-copy-button"
            onClick={copyCode}
          >
            {copied ? (
              <Check size={16} />
            ) : (
              <Copy size={16} />
            )}

            {copied ? "Copied" : "Copy"}
          </button>

          {/* Ask AI */}

          <button
            className="workspace-ai-button"
            onClick={openAssistant}
          >
            <Sparkles size={16} />
            Ask AI
          </button>

          {/* AI Suggestions */}

          <button
            className="workspace-completion-button"
            onClick={getCompletionSuggestions}
            disabled={completionLoading}
          >
            <Sparkles size={16} />

            {completionLoading
              ? "Generating..."
              : "AI Suggestions"}
          </button>

          {/* Analyze */}

          <button
            className="workspace-analyze-button"
            onClick={analyzeCode}
            disabled={loading}
          >
            <Play size={16} />

            {loading
              ? "Analyzing..."
              : "Analyze Code"}
          </button>

        </div>
      </div>

      {/* =========================
          MONACO EDITOR
      ========================= */}

      <div className="workspace-editor-card">

        <div className="workspace-editor-header">

          <span>
            {language === "python"
              ? "main.py"
              : language === "javascript"
              ? "main.js"
              : language === "java"
              ? "Main.java"
              : "main.cpp"}
          </span>

          <span className="workspace-language">
            {language.toUpperCase()}
          </span>

        </div>

        <div className="workspace-editor">

          <Editor
            height="430px"
            language={getMonacoLanguage()}
            theme="vs-dark"
            onMount={(editor) => {
              editorRef.current = editor;
            }}
            value={code}
            onChange={(value) => {
              setCode(value || "");
              setResult(null);
              setCompletionSuggestions([]);
              setError("");
            }}
            options={{
              minimap: {
                enabled: false,
              },

              fontSize: 14,

              lineNumbers: "on",

              automaticLayout: true,

              wordWrap: "on",

              tabSize: 4,

              padding: {
                top: 15,
              },
            }}
          />

        </div>
      </div>

      {/* =========================
          ERROR
      ========================= */}

      {error && (
        <div className="workspace-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* =========================
          ANALYSIS RESULTS
      ========================= */}

      {result && (
        <div className="workspace-results">

          <div className="workspace-result-header">

            <div>
              <h2>Analysis Results</h2>

              <p>
                {result.message}
              </p>
            </div>

            <div className="workspace-result-stats">

              <span>
                <strong>
                  {result.total_lines ?? 0}
                </strong>

                Lines
              </span>

              <span>
                <strong>
                  {result.issues?.length || 0}
                </strong>

                Issues
              </span>

              <span>
                <strong>
                  {result.warnings?.length || 0}
                </strong>

                Warnings
              </span>

              <span>
                <strong>
                  {result.code_smells?.length || 0}
                </strong>

                Code Smells
              </span>

            </div>
          </div>

          <div className="workspace-findings">

            {/* Issues */}

            {result.issues?.map((item, index) => (
              <div
                className="workspace-finding issue"
                key={`issue-${index}`}
              >
                <strong>
                  Issue
                </strong>

                <span>
                  {item.message || item}
                </span>
              </div>
            ))}

            {/* Warnings */}

            {result.warnings?.map((item, index) => (
              <div
                className="workspace-finding warning"
                key={`warning-${index}`}
              >
                <strong>
                  Warning
                </strong>

                <span>
                  {item.message || item}
                </span>
              </div>
            ))}

            {/* Code Smells */}

            {result.code_smells?.map((item, index) => (
              <div
                className="workspace-finding smell"
                key={`smell-${index}`}
              >
                <strong>
                  Code Smell
                </strong>

                <span>
                  {item.message || item}
                </span>
              </div>
            ))}

            {/* No Findings */}

            {!result.issues?.length &&
              !result.warnings?.length &&
              !result.code_smells?.length && (
                <div className="workspace-success">

                  <Check size={18} />

                  No problems were detected in this code.

                </div>
              )}

          </div>
        </div>
      )}

      {/* =========================
          AI CODE SUGGESTIONS
      ========================= */}

      {completionSuggestions.length > 0 && (
        <div className="workspace-completion-results">

          <div className="workspace-completion-header">

            <div>
              <h2>
                AI Code Suggestions
              </h2>

              <p>
                Intelligent suggestions generated from your code.
              </p>
            </div>

            <div className="workspace-completion-header-actions">

              <span>
                {completionSuggestions.length} Suggestions
              </span>

              <button
                className="workspace-clear-suggestions"
                onClick={() =>
                  setCompletionSuggestions([])
                }
              >
                Clear
              </button>

            </div>
          </div>

          <div className="workspace-completion-list">

            {completionSuggestions.map(
              (suggestion, index) => (

                <div
                  className="workspace-completion-item"
                  key={index}
                >

                  {/* Suggestion Header */}

                  <div className="workspace-completion-item-top">

                    <strong>
                      {suggestion.title ||
                        `Suggestion ${index + 1}`}
                    </strong>

                    <span
                      className={`completion-priority ${
                        suggestion.priority || "low"
                      }`}
                    >
                      {suggestion.priority || "low"}
                    </span>

                  </div>

                  {/* Suggestion Type */}

                  <div className="workspace-completion-type">

                    {suggestion.type || "Code"}

                  </div>

                  {/* Description */}

                  <p>
                    {suggestion.description ||
                      "AI-generated code improvement."}
                  </p>

                  {/* Code Preview */}

                  {(suggestion.code ||
                    suggestion.suggestion ||
                    suggestion.insert) && (
                    <pre className="workspace-suggestion-code">
                      <code>
                        {suggestion.code ||
                          suggestion.suggestion ||
                          suggestion.insert}
                      </code>
                    </pre>
                  )}

                  {/* USE SUGGESTION */}

                  <button
                    className="workspace-use-suggestion"
                    onClick={() =>
                      useSuggestion(suggestion)
                    }
                  >
                    <Sparkles size={13} />

                    Use Suggestion

                  </button>

                </div>
              )
            )}

          </div>
        </div>
      )}

    </div>
  );
}

export default WorkspacePage;
