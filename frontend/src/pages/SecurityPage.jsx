import { useMemo, useState } from "react";
import axios from "axios";
import {
  ShieldCheck,
  Play,
  Copy,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  Code2,
  Lock,
  ChevronDown,
  Terminal,
  FileCode2,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  Activity,
} from "lucide-react";

const LANGUAGES = [
  {
    value: "python",
    label: "Python",
    extension: "py",
    code: `import os
import hashlib

password = "admin123"
result = eval(user_input)

hash_value = hashlib.md5(data).hexdigest()

os.system(command)`,
  },
  {
    value: "javascript",
    label: "JavaScript",
    extension: "js",
    code: `const express = require("express");
const app = express();

app.get("/user", (req, res) => {
  const query = req.query.name;
  const result = eval(query);

  res.send(result);
});

app.listen(3000);`,
  },
  {
    value: "java",
    label: "Java",
    extension: "java",
    code: `import java.sql.*;

public class UserService {
    public void findUser(String input) {
        String query =
            "SELECT * FROM users WHERE name = '" + input + "'";

        Statement statement = connection.createStatement();
        statement.executeQuery(query);
    }
}`,
  },
  {
    value: "cpp",
    label: "C++",
    extension: "cpp",
    code: `#include <iostream>
#include <cstring>

void processInput(const char* input) {
    char buffer[10];

    strcpy(buffer, input);

    std::cout << buffer << std::endl;
}`,
  },
  {
    value: "c",
    label: "C",
    extension: "c",
    code: `#include <stdio.h>
#include <string.h>

void processInput(char *input) {
    char buffer[10];

    strcpy(buffer, input);

    printf("%s", buffer);
}`,
  },
];

function SecurityPage() {
  const defaultLanguage = LANGUAGES[0];

  const [language, setLanguage] = useState(defaultLanguage.value);
  const [code, setCode] = useState(defaultLanguage.code);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedLanguage = useMemo(() => {
    return (
      LANGUAGES.find((item) => item.value === language) ||
      LANGUAGES[0]
    );
  }, [language]);

  const lineNumbers = code
    ? code.split("\n").map((_, index) => index + 1)
    : [1];

  /* ============================================================
     LANGUAGE CHANGE
  ============================================================ */

  const handleLanguageChange = (event) => {
    const newLanguage = event.target.value;

    setLanguage(newLanguage);
    setResult(null);
    setError("");

    const selected = LANGUAGES.find(
      (item) => item.value === newLanguage
    );

    if (selected) {
      setCode(selected.code);
    }
  };

  /* ============================================================
     CODE CHANGE
  ============================================================ */

  const handleCodeChange = (event) => {
    setCode(event.target.value);
    setResult(null);
    setError("");
  };

  /* ============================================================
     COPY
  ============================================================ */

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch (err) {
      console.error(err);
      setError("Unable to copy the source code.");
    }
  };

  /* ============================================================
     CLEAR
  ============================================================ */

  const clearCode = () => {
    setCode("");
    setResult(null);
    setError("");
  };

  /* ============================================================
     SECURITY SCAN
  ============================================================ */

  const scanSecurity = async () => {
    if (!code.trim()) {
      setError("Please enter source code before starting the scan.");
      setResult(null);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/security",
        {
          code,
          language,
        }
      );

      setResult(response.data);
    } catch (err) {
      console.error("Security scan error:", err);

      if (err.response) {
        const message =
          err.response.data?.detail ||
          err.response.data?.message ||
          `Security service returned an error (${err.response.status}).`;

        setError(
          typeof message === "string"
            ? message
            : "Security analysis failed."
        );
      } else {
        setError(
          "Unable to connect to the security service. Make sure the FastAPI backend is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  /* ============================================================
     NORMALIZE BACKEND RESULTS
  ============================================================ */

  const findings = useMemo(() => {
    if (!result) return [];

    const raw =
      result.vulnerabilities ||
      result.findings ||
      result.issues ||
      result.results ||
      [];

    if (!Array.isArray(raw)) return [];

    return raw.map((item, index) => ({
      id: index,

      title:
        item.title ||
        item.name ||
        item.type ||
        item.issue ||
        item.vulnerability ||
        "Security Issue",

      description:
        item.description ||
        item.message ||
        item.details ||
        item.reason ||
        "Potential security issue detected.",

      line:
        item.line ||
        item.line_number ||
        item.lineNumber ||
        0,

      severity: String(
        item.severity ||
          item.level ||
          item.priority ||
          "informational"
      ).toLowerCase(),

      recommendation:
        item.recommendation ||
        item.solution ||
        item.fix ||
        item.remediation ||
        "",
    }));
  }, [result]);

  /* ============================================================
     COUNTS
  ============================================================ */

  const counts = useMemo(() => {
    const criticalCalculated = findings.filter((item) =>
      ["critical", "high"].includes(item.severity)
    ).length;

    const warningsCalculated = findings.filter((item) =>
      ["warning", "medium", "moderate"].includes(item.severity)
    ).length;

    const infoCalculated = findings.filter((item) =>
      ["info", "informational", "low"].includes(item.severity)
    ).length;

    return {
      critical:
        result?.critical_vulnerabilities ??
        result?.critical ??
        criticalCalculated,

      warnings:
        result?.warnings ??
        result?.warning_count ??
        warningsCalculated,

      informational:
        result?.informational ??
        result?.info ??
        infoCalculated,

      total:
        result?.total_vulnerabilities ??
        result?.total ??
        findings.length,
    };
  }, [result, findings]);

  /* ============================================================
     SEVERITY
  ============================================================ */

  const getSeverity = (severity) => {
    const value = String(severity || "").toLowerCase();

    if (value === "critical") {
      return {
        label: "Critical",
        className: "critical",
      };
    }

    if (value === "high") {
      return {
        label: "High",
        className: "critical",
      };
    }

    if (
      value === "warning" ||
      value === "medium" ||
      value === "moderate"
    ) {
      return {
        label: value === "warning" ? "Warning" : "Medium",
        className: "warning",
      };
    }

    return {
      label: value === "low" ? "Low" : "Info",
      className: "info",
    };
  };

  return (
    <>
      {/* ==========================================================
          PAGE STYLES
      =========================================================== */}

      <style>{`
        .security-page {
          min-height: 100vh;
          background: #f5f7fb;
          color: #111827;
          padding: 28px 30px 40px;
          box-sizing: border-box;
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        .security-page *,
        .security-page *::before,
        .security-page *::after {
          box-sizing: border-box;
        }

        /* HEADER */

        .security-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 26px;
        }

        .security-heading {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .security-heading-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #111a2e;
          color: #ffffff;
          box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14);
        }

        .security-heading h1 {
          margin: 0;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 750;
          letter-spacing: -0.7px;
          color: #111827;
        }

        .security-heading p {
          margin: 6px 0 0;
          font-size: 13px;
          color: #64748b;
        }

        .security-status {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-left: 12px;
          padding: 5px 9px;
          border: 1px solid #dbe3ef;
          border-radius: 999px;
          background: #ffffff;
          color: #64748b;
          font-size: 11px;
          font-weight: 650;
          vertical-align: middle;
        }

        .security-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #22c55e;
          box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.12);
        }

        .security-scan-top {
          border: none;
          outline: none;
          border-radius: 9px;
          padding: 11px 17px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #10182b;
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 7px 18px rgba(15, 23, 42, 0.14);
          transition: 0.2s ease;
        }

        .security-scan-top:hover {
          transform: translateY(-1px);
          background: #18243d;
        }

        .security-scan-top:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        /* WORKSPACE */

        .security-layout {
          display: grid;
          grid-template-columns: minmax(480px, 1.05fr) minmax(480px, 0.95fr);
          gap: 22px;
          align-items: start;
        }

        .security-card {
          background: #ffffff;
          border: 1px solid #dfe5ee;
          border-radius: 15px;
          box-shadow:
            0 3px 10px rgba(15, 23, 42, 0.035),
            0 12px 30px rgba(15, 23, 42, 0.035);
          overflow: hidden;
        }

        /* CARD HEADER */

        .security-card-header {
          min-height: 70px;
          padding: 14px 17px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid #e8edf3;
        }

        .security-card-heading {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .security-card-icon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eef2ff;
          color: #4f46e5;
        }

        .security-card-heading strong {
          display: block;
          font-size: 13px;
          font-weight: 750;
          color: #111827;
        }

        .security-card-heading span {
          display: block;
          margin-top: 3px;
          font-size: 10px;
          color: #8490a3;
        }

        /* CONTROLS */

        .security-controls {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .security-language {
          position: relative;
          display: flex;
          align-items: center;
        }

        .security-language-icon {
          position: absolute;
          left: 9px;
          color: #64748b;
          pointer-events: none;
        }

        .security-language select {
          height: 34px;
          min-width: 122px;
          padding: 0 29px 0 29px;
          border: 1px solid #d8e0eb;
          border-radius: 8px;
          outline: none;
          background: #ffffff;
          color: #263247;
          font-size: 11px;
          font-weight: 650;
          cursor: pointer;
          appearance: none;
        }

        .security-language select:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.10);
        }

        .security-language-arrow {
          position: absolute;
          right: 8px;
          pointer-events: none;
          color: #64748b;
        }

        .security-icon-button {
          width: 34px;
          height: 34px;
          border: 1px solid #d8e0eb;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          color: #526078;
          cursor: pointer;
          transition: 0.18s ease;
        }

        .security-icon-button:hover {
          border-color: #aeb9ca;
          background: #f8fafc;
          color: #111827;
        }

        .security-icon-button.danger:hover {
          color: #dc2626;
          border-color: #fecaca;
          background: #fff7f7;
        }

        /* EDITOR */

        .security-editor {
          margin: 16px;
          border: 1px solid #202a3d;
          border-radius: 11px;
          overflow: hidden;
          background: #0d1424;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.025);
        }

        .security-editor-top {
          height: 39px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 12px;
          border-bottom: 1px solid #202a3d;
          background: #111a2d;
        }

        .security-dots {
          display: flex;
          gap: 5px;
        }

        .security-dots span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #455269;
        }

        .security-file {
          flex: 1;
          margin-left: 12px;
          font-size: 10px;
          color: #9aa7bc;
        }

        .security-editor-lang {
          padding: 4px 8px;
          border-radius: 5px;
          background: #1b2740;
          color: #aebbd0;
          font-size: 9px;
          font-weight: 700;
        }

        .security-editor-body {
          display: flex;
          height: 390px;
          min-height: 300px;
        }

        .security-line-numbers {
          width: 50px;
          flex-shrink: 0;
          padding: 13px 10px 13px 0;
          text-align: right;
          user-select: none;
          border-right: 1px solid #202a3d;
          background: #0b1220;
          color: #5e6b82;
          font-family:
            "SFMono-Regular",
            Consolas,
            "Liberation Mono",
            monospace;
          font-size: 12px;
          line-height: 1.72;
        }

        .security-line-numbers div {
          height: 20.64px;
        }

        .security-textarea {
          flex: 1;
          width: 100%;
          resize: none;
          border: none;
          outline: none;
          padding: 13px 15px;
          background: #0d1424;
          color: #d8e1ef;
          font-family:
            "SFMono-Regular",
            Consolas,
            "Liberation Mono",
            monospace;
          font-size: 12px;
          line-height: 1.72;
          tab-size: 4;
          white-space: pre;
          overflow: auto;
        }

        .security-textarea::selection {
          background: rgba(99, 102, 241, 0.28);
        }

        .security-textarea::placeholder {
          color: #55627a;
        }

        .security-editor-bottom {
          height: 32px;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 0 12px;
          border-top: 1px solid #202a3d;
          background: #111a2d;
          color: #68768e;
          font-size: 9px;
        }

        .security-editor-bottom span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        /* ACTION BAR */

        .security-action-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 0 16px 16px;
        }

        .security-tip {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #718096;
          font-size: 10px;
        }

        .security-tip svg {
          color: #6366f1;
          flex-shrink: 0;
        }

        .security-run {
          border: none;
          border-radius: 8px;
          padding: 10px 15px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: #10182b;
          color: #ffffff;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .security-run:hover {
          background: #1b2843;
          transform: translateY(-1px);
        }

        .security-run:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        /* RESULTS */

        .security-results-header-right {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .security-completed {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 8px;
          border-radius: 999px;
          background: #ecfdf3;
          color: #15803d;
          border: 1px solid #bbf7d0;
          font-size: 9px;
          font-weight: 700;
        }

        .security-results-body {
          padding: 16px;
        }

        /* SUMMARY */

        .security-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-bottom: 20px;
        }

        .security-summary-item {
          min-height: 72px;
          padding: 12px;
          border: 1px solid #e1e7ef;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 10px;
          background: #ffffff;
        }

        .security-summary-item .icon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .security-summary-item strong {
          display: block;
          font-size: 19px;
          line-height: 1;
          color: #111827;
        }

        .security-summary-item span {
          display: block;
          margin-top: 4px;
          color: #7b879a;
          font-size: 9px;
        }

        .security-summary-item.critical {
          border-left: 3px solid #ef4444;
        }

        .security-summary-item.critical .icon {
          background: #fff1f2;
          color: #dc2626;
        }

        .security-summary-item.warning {
          border-left: 3px solid #f59e0b;
        }

        .security-summary-item.warning .icon {
          background: #fffbeb;
          color: #d97706;
        }

        .security-summary-item.total {
          border-left: 3px solid #6366f1;
        }

        .security-summary-item.total .icon {
          background: #eef2ff;
          color: #4f46e5;
        }

        /* EMPTY */

        .security-empty {
          min-height: 470px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 40px;
        }

        .security-empty-icon {
          width: 66px;
          height: 66px;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eef2ff;
          color: #4f46e5;
          margin-bottom: 17px;
        }

        .security-empty h3 {
          margin: 0;
          font-size: 17px;
          font-weight: 750;
          color: #1e293b;
        }

        .security-empty p {
          max-width: 400px;
          margin: 9px auto 0;
          color: #7b879a;
          font-size: 11px;
          line-height: 1.65;
        }

        .security-feature-list {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 8px;
          margin-top: 18px;
        }

        .security-feature {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 9px;
          border: 1px solid #e1e7ef;
          border-radius: 7px;
          background: #fafbfc;
          color: #68758a;
          font-size: 9px;
        }

        .security-feature svg {
          color: #22c55e;
        }

        /* FINDINGS */

        .security-section-title {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 10px;
        }

        .security-section-title h3 {
          margin: 0;
          font-size: 13px;
          color: #111827;
        }

        .security-section-title p {
          margin: 4px 0 0;
          color: #8a95a7;
          font-size: 9px;
        }

        .security-count {
          padding: 5px 8px;
          border-radius: 6px;
          background: #f1f5f9;
          color: #64748b;
          font-size: 9px;
          font-weight: 700;
        }

        .security-findings {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .security-finding {
          position: relative;
          display: flex;
          gap: 11px;
          padding: 13px;
          border: 1px solid #e1e7ef;
          border-radius: 10px;
          background: #ffffff;
          transition: 0.18s ease;
        }

        .security-finding:hover {
          border-color: #cbd5e1;
          box-shadow: 0 5px 14px rgba(15, 23, 42, 0.045);
        }

        .security-finding-bar {
          position: absolute;
          top: 0;
          left: 0;
          bottom: 0;
          width: 3px;
          border-radius: 10px 0 0 10px;
        }

        .security-finding-bar.critical {
          background: #ef4444;
        }

        .security-finding-bar.warning {
          background: #f59e0b;
        }

        .security-finding-bar.info {
          background: #6366f1;
        }

        .security-finding-icon {
          width: 31px;
          height: 31px;
          flex-shrink: 0;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8fafc;
          color: #64748b;
        }

        .security-finding-main {
          flex: 1;
          min-width: 0;
        }

        .security-finding-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .security-finding-title {
          display: flex;
          align-items: center;
          gap: 7px;
          min-width: 0;
        }

        .security-finding-title h4 {
          margin: 0;
          font-size: 11px;
          font-weight: 750;
          color: #1e293b;
        }

        .security-line {
          padding: 3px 6px;
          border-radius: 5px;
          background: #f1f5f9;
          color: #718096;
          font-size: 8px;
          white-space: nowrap;
        }

        .security-severity {
          padding: 4px 7px;
          border-radius: 5px;
          font-size: 8px;
          font-weight: 750;
          white-space: nowrap;
        }

        .security-severity.critical {
          background: #fff1f2;
          color: #dc2626;
        }

        .security-severity.warning {
          background: #fffbeb;
          color: #b45309;
        }

        .security-severity.info {
          background: #eef2ff;
          color: #4f46e5;
        }

        .security-finding-description {
          margin: 6px 0 0;
          color: #718096;
          font-size: 9px;
          line-height: 1.55;
        }

        .security-recommendation {
          margin-top: 9px;
          padding: 8px 9px;
          border-radius: 7px;
          background: #f8fafc;
          border: 1px solid #edf1f5;
        }

        .security-recommendation-title {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #475569;
          font-size: 9px;
          font-weight: 700;
        }

        .security-recommendation-title svg {
          color: #6366f1;
        }

        .security-recommendation p {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 9px;
          line-height: 1.5;
        }

        /* SAFE */

        .security-safe {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 17px;
          border: 1px solid #bbf7d0;
          border-radius: 10px;
          background: #f0fdf4;
        }

        .security-safe-icon {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #dcfce7;
          color: #16a34a;
        }

        .security-safe h3 {
          margin: 0;
          font-size: 12px;
          color: #166534;
        }

        .security-safe p {
          margin: 4px 0 0;
          color: #4d7c5c;
          font-size: 9px;
        }

        /* SUCCESS */

        .security-success {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          padding: 10px 11px;
          border: 1px solid #bbf7d0;
          border-radius: 8px;
          background: #f0fdf4;
          color: #15803d;
          font-size: 9px;
        }

        /* DETAILS */

        .security-details {
          margin-top: 12px;
          border: 1px solid #e1e7ef;
          border-radius: 10px;
          overflow: hidden;
        }

        .security-details-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 11px 13px;
          border-bottom: 1px solid #e8edf3;
        }

        .security-details-title {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .security-details-title svg {
          color: #6366f1;
        }

        .security-details-title h3 {
          margin: 0;
          font-size: 11px;
        }

        .security-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #15803d;
          font-size: 8px;
          font-weight: 700;
        }

        .security-status-pill span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
        }

        .security-detail-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
        }

        .security-detail {
          padding: 10px 13px;
          border-bottom: 1px solid #edf1f5;
        }

        .security-detail:nth-child(odd) {
          border-right: 1px solid #edf1f5;
        }

        .security-detail span {
          display: block;
          color: #8a95a7;
          font-size: 8px;
        }

        .security-detail strong {
          display: block;
          margin-top: 3px;
          color: #263247;
          font-size: 10px;
        }

        /* ERROR */

        .security-error {
          margin: 16px;
          padding: 12px;
          display: flex;
          gap: 10px;
          border: 1px solid #fecaca;
          border-radius: 9px;
          background: #fff7f7;
        }

        .security-error-icon {
          color: #dc2626;
        }

        .security-error strong {
          display: block;
          font-size: 11px;
          color: #991b1b;
        }

        .security-error p {
          margin: 4px 0 0;
          color: #b91c1c;
          font-size: 9px;
          line-height: 1.5;
        }

        /* LOADING */

        .security-loading {
          min-height: 470px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 35px;
        }

        .security-loading-icon {
          width: 60px;
          height: 60px;
          border-radius: 17px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eef2ff;
          color: #4f46e5;
          margin-bottom: 15px;
        }

        .security-loading h3 {
          margin: 0;
          font-size: 15px;
        }

        .security-loading p {
          max-width: 350px;
          margin: 7px 0 18px;
          color: #7b879a;
          font-size: 10px;
          line-height: 1.5;
        }

        .security-loading-bar {
          width: 220px;
          height: 4px;
          overflow: hidden;
          border-radius: 99px;
          background: #e8edf5;
        }

        .security-loading-bar span {
          display: block;
          width: 45%;
          height: 100%;
          border-radius: 99px;
          background: #6366f1;
          animation: security-loading 1.2s ease-in-out infinite;
        }

        @keyframes security-loading {
          0% {
            transform: translateX(-120%);
          }
          100% {
            transform: translateX(500%);
          }
        }

        .security-spin {
          animation: security-spin 1s linear infinite;
        }

        @keyframes security-spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* RESPONSIVE */

        @media (max-width: 1100px) {
          .security-layout {
            grid-template-columns: 1fr;
          }

          .security-editor-body {
            height: 340px;
          }
        }

        @media (max-width: 700px) {
          .security-page {
            padding: 18px;
          }

          .security-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .security-scan-top {
            width: 100%;
            justify-content: center;
          }

          .security-heading h1 {
            font-size: 23px;
          }

          .security-status {
            display: none;
          }

          .security-card-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .security-controls {
            width: 100%;
          }

          .security-language {
            flex: 1;
          }

          .security-language select {
            width: 100%;
          }

          .security-summary {
            grid-template-columns: 1fr;
          }

          .security-action-bar {
            align-items: flex-start;
            flex-direction: column;
          }

          .security-run {
            width: 100%;
            justify-content: center;
          }

          .security-editor-body {
            height: 300px;
          }

          .security-detail-list {
            grid-template-columns: 1fr;
          }

          .security-detail:nth-child(odd) {
            border-right: none;
          }
        }
      `}</style>

      {/* ==========================================================
          PAGE
      =========================================================== */}

      <div className="security-page">
        {/* HEADER */}
        <header className="security-header">
          <div className="security-heading">
            <div className="security-heading-icon">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1>
                Security Analysis

                <span className="security-status">
                  <span className="security-status-dot" />
                  Security Scanner
                </span>
              </h1>

              <p>
                Detect vulnerabilities, risky coding practices, and
                potential security weaknesses in your source code.
              </p>
            </div>
          </div>

          <button
            className="security-scan-top"
            onClick={scanSecurity}
            disabled={loading}
            type="button"
          >
            {loading ? (
              <>
                <ScanSearch
                  size={15}
                  className="security-spin"
                />
                Scanning...
              </>
            ) : (
              <>
                <Play size={15} />
                Scan Security
              </>
            )}
          </button>
        </header>

        {/* MAIN */}
        <main className="security-layout">
          {/* =====================================================
              LEFT — SOURCE CODE
          ====================================================== */}

          <section className="security-card">
            <div className="security-card-header">
              <div className="security-card-heading">
                <div className="security-card-icon">
                  <Code2 size={17} />
                </div>

                <div>
                  <strong>Source Code</strong>
                  <span>
                    Analyze your code for security vulnerabilities
                  </span>
                </div>
              </div>

              <div className="security-controls">
                {/* LANGUAGE */}
                <div className="security-language">
                  <FileCode2
                    size={14}
                    className="security-language-icon"
                  />

                  <select
                    value={language}
                    onChange={handleLanguageChange}
                    aria-label="Programming language"
                  >
                    {LANGUAGES.map((item) => (
                      <option
                        value={item.value}
                        key={item.value}
                      >
                        {item.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={13}
                    className="security-language-arrow"
                  />
                </div>

                <button
                  className="security-icon-button"
                  onClick={copyCode}
                  type="button"
                  title="Copy code"
                >
                  <Copy size={15} />
                </button>

                <button
                  className="security-icon-button danger"
                  onClick={clearCode}
                  type="button"
                  title="Clear code"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            {/* EDITOR */}
            <div className="security-editor">
              <div className="security-editor-top">
                <div className="security-dots">
                  <span />
                  <span />
                  <span />
                </div>

                <div className="security-file">
                  source.{selectedLanguage.extension}
                </div>

                <div className="security-editor-lang">
                  {selectedLanguage.label}
                </div>
              </div>

              <div className="security-editor-body">
                <div className="security-line-numbers">
                  {lineNumbers.map((number) => (
                    <div key={number}>{number}</div>
                  ))}
                </div>

                <textarea
                  className="security-textarea"
                  value={code}
                  onChange={handleCodeChange}
                  spellCheck="false"
                  placeholder={`Paste your ${selectedLanguage.label} code here...`}
                />
              </div>

              <div className="security-editor-bottom">
                <span>
                  <Terminal size={11} />
                  {selectedLanguage.label}
                </span>

                <span>
                  {lineNumbers.length} lines
                </span>

                <span>{code.length} characters</span>
              </div>
            </div>

            {/* ACTION */}
            <div className="security-action-bar">
              <div className="security-tip">
                <Sparkles size={14} />

                <span>
                  Checks for common vulnerabilities and risky
                  coding patterns.
                </span>
              </div>

              <button
                className="security-run"
                onClick={scanSecurity}
                disabled={loading}
                type="button"
              >
                {loading ? (
                  <>
                    <Activity
                      size={15}
                      className="security-spin"
                    />
                    Analyzing Code
                  </>
                ) : (
                  <>
                    <ShieldAlert size={15} />
                    Run Security Scan
                  </>
                )}
              </button>
            </div>
          </section>

          {/* =====================================================
              RIGHT — RESULTS
          ====================================================== */}

          <section className="security-card">
            <div className="security-card-header">
              <div className="security-card-heading">
                <div className="security-card-icon">
                  <ShieldCheck size={17} />
                </div>

                <div>
                  <strong>Security Results</strong>

                  <span>
                    {result
                      ? "Security scan completed"
                      : "Run a scan to inspect your code"}
                  </span>
                </div>
              </div>

              {result && (
                <div className="security-completed">
                  <CheckCircle2 size={12} />
                  Completed
                </div>
              )}
            </div>

            {/* ERROR */}
            {error && (
              <div className="security-error">
                <div className="security-error-icon">
                  <AlertTriangle size={18} />
                </div>

                <div>
                  <strong>Security scan failed</strong>

                  <p>{error}</p>
                </div>
              </div>
            )}

            {/* LOADING */}
            {loading && (
              <div className="security-loading">
                <div className="security-loading-icon">
                  <ShieldCheck
                    size={28}
                    className="security-spin"
                  />
                </div>

                <h3>Scanning your code...</h3>

                <p>
                  The security engine is checking your source
                  code for potential vulnerabilities.
                </p>

                <div className="security-loading-bar">
                  <span />
                </div>
              </div>
            )}

            {/* INITIAL */}
            {!loading && !error && !result && (
              <div className="security-empty">
                <div className="security-empty-icon">
                  <Lock size={28} />
                </div>

                <h3>Ready for a security scan</h3>

                <p>
                  Select your programming language, review the
                  source code, and run a security scan to detect
                  potential vulnerabilities.
                </p>

                <div className="security-feature-list">
                  <div className="security-feature">
                    <CheckCircle2 size={13} />
                    Vulnerability detection
                  </div>

                  <div className="security-feature">
                    <CheckCircle2 size={13} />
                    Risk analysis
                  </div>

                  <div className="security-feature">
                    <CheckCircle2 size={13} />
                    Security recommendations
                  </div>
                </div>
              </div>
            )}

            {/* RESULTS */}
            {!loading && !error && result && (
              <div className="security-results-body">
                {/* SUMMARY */}
                <div className="security-summary">
                  <div className="security-summary-item critical">
                    <div className="icon">
                      <XCircle size={18} />
                    </div>

                    <div>
                      <strong>{counts.critical}</strong>
                      <span>Critical / High</span>
                    </div>
                  </div>

                  <div className="security-summary-item warning">
                    <div className="icon">
                      <AlertTriangle size={18} />
                    </div>

                    <div>
                      <strong>{counts.warnings}</strong>
                      <span>Warnings</span>
                    </div>
                  </div>

                  <div className="security-summary-item total">
                    <div className="icon">
                      <ShieldCheck size={18} />
                    </div>

                    <div>
                      <strong>{counts.total}</strong>
                      <span>Total Issues</span>
                    </div>
                  </div>
                </div>

                {/* FINDINGS */}
                <div className="security-section-title">
                  <div>
                    <h3>Security Findings</h3>

                    <p>
                      {findings.length > 0
                        ? `${findings.length} security issue${
                            findings.length === 1 ? "" : "s"
                          } detected`
                        : "No security issues were detected"}
                    </p>
                  </div>

                  <div className="security-count">
                    {findings.length}{" "}
                    {findings.length === 1
                      ? "Finding"
                      : "Findings"}
                  </div>
                </div>

                {findings.length === 0 ? (
                  <div className="security-safe">
                    <div className="security-safe-icon">
                      <CheckCircle2 size={24} />
                    </div>

                    <div>
                      <h3>
                        No security vulnerabilities found
                      </h3>

                      <p>
                        The scanner did not identify any known
                        security issues in the analyzed source
                        code.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="security-findings">
                    {findings.map((item) => {
                      const severity = getSeverity(
                        item.severity
                      );

                      return (
                        <div
                          className="security-finding"
                          key={item.id}
                        >
                          <div
                            className={`security-finding-bar ${severity.className}`}
                          />

                          <div className="security-finding-icon">
                            {severity.className ===
                            "critical" ? (
                              <XCircle size={16} />
                            ) : severity.className ===
                              "warning" ? (
                              <AlertTriangle size={16} />
                            ) : (
                              <Info size={16} />
                            )}
                          </div>

                          <div className="security-finding-main">
                            <div className="security-finding-top">
                              <div className="security-finding-title">
                                <h4>{item.title}</h4>

                                {item.line > 0 && (
                                  <span className="security-line">
                                    Line {item.line}
                                  </span>
                                )}
                              </div>

                              <span
                                className={`security-severity ${severity.className}`}
                              >
                                {severity.label}
                              </span>
                            </div>

                            <p className="security-finding-description">
                              {item.description}
                            </p>

                            {item.recommendation && (
                              <div className="security-recommendation">
                                <div className="security-recommendation-title">
                                  <Sparkles size={12} />

                                  <strong>
                                    Recommended Fix
                                  </strong>
                                </div>

                                <p>
                                  {item.recommendation}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* SUCCESS */}
                <div className="security-success">
                  <CheckCircle2 size={14} />

                  <span>
                    {result.message ||
                      "Security analysis completed successfully."}
                  </span>
                </div>

                {/* DETAILS */}
                <div className="security-details">
                  <div className="security-details-header">
                    <div className="security-details-title">
                      <ScanSearch size={14} />
                      <h3>Scan Details</h3>
                    </div>

                    <div className="security-status-pill">
                      <span />
                      Completed
                    </div>
                  </div>

                  <div className="security-detail-list">
                    <div className="security-detail">
                      <span>Language</span>
                      <strong>
                        {selectedLanguage.label}
                      </strong>
                    </div>

                    <div className="security-detail">
                      <span>Total Vulnerabilities</span>
                      <strong>{counts.total}</strong>
                    </div>

                    <div className="security-detail">
                      <span>Critical / High</span>
                      <strong>{counts.critical}</strong>
                    </div>

                    <div className="security-detail">
                      <span>Warnings</span>
                      <strong>{counts.warnings}</strong>
                    </div>

                    <div className="security-detail">
                      <span>Informational</span>
                      <strong>
                        {counts.informational}
                      </strong>
                    </div>

                    <div className="security-detail">
                      <span>Lines Scanned</span>
                      <strong>{lineNumbers.length}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </>
  );
}

export default SecurityPage;
