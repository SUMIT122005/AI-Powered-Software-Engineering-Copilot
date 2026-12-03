import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  GitBranch,
  Play,
  Copy,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Info,
  Code2,
  Box,
  Package,
  FileCode2,
  Link,
  X,
  Folder,
  Loader2,
  Search,
  Star,
  GitFork,
  CircleDot,
  ExternalLink,
  Sparkles,
  BarChart3,
  Layers3,
  Terminal,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import { setProjects } from "../utils/dashboardMetrics";

setProjects(1);

const API_BASE_URL = "http://127.0.0.1:8000";

function RepositoryPage() {
  // ============================================================
  // GitHub State
  // ============================================================

  const [githubUrl, setGithubUrl] = useState("");
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubError, setGithubError] = useState("");
  const [githubLoading, setGithubLoading] = useState(false);

  const [githubMetadata, setGithubMetadata] = useState(null);

  const [githubFiles, setGithubFiles] = useState([]);
  const [githubFilesLoading, setGithubFilesLoading] = useState(false);
  const [githubFilesError, setGithubFilesError] = useState("");

  const [fileSearch, setFileSearch] = useState("");

  const [selectedFile, setSelectedFile] = useState(null);
  const [fileContentLoading, setFileContentLoading] = useState(false);
  const [fileContentError, setFileContentError] = useState("");

  // ============================================================
  // Source Code State
  // ============================================================

  const [code, setCode] = useState(`import os
import math

class Calculator:
    def add(self, a, b):
        return a + b

    def multiply(self, a, b):
        return a * b


def calculate_area(radius):
    return math.pi * radius ** 2
`);

  const [language, setLanguage] = useState("python");

  // ============================================================
  // Repository Analysis State
  // ============================================================

  const [repositoryData, setRepositoryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasScanned, setHasScanned] = useState(false);
  const [copied, setCopied] = useState(false);

  // ============================================================
  // Selected File Analysis State
  // ============================================================

  const [fileAnalysis, setFileAnalysis] = useState(null);
  const [fileAnalysisLoading, setFileAnalysisLoading] =
    useState(false);
  const [fileAnalysisError, setFileAnalysisError] = useState("");

  // ============================================================
  // Detect Language
  // ============================================================

  const detectLanguage = (fileName = "") => {
    const extension = fileName
      .split(".")
      .pop()
      ?.toLowerCase();

    const languageMap = {
      py: "python",

      js: "javascript",
      jsx: "javascript",
      mjs: "javascript",
      cjs: "javascript",

      ts: "javascript",
      tsx: "javascript",

      java: "java",

      cpp: "cpp",
      cc: "cpp",
      cxx: "cpp",
      hpp: "cpp",
      h: "cpp",
    };

    return languageMap[extension] || null;
  };

  // ============================================================
  // Fetch GitHub Files
  // ============================================================

  const fetchGitHubFiles = async (repositoryUrl) => {
    setGithubFilesLoading(true);
    setGithubFilesError("");

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/github/files`,
        {
          url: repositoryUrl,
        }
      );

      if (!response.data.success) {
        setGithubFilesError(
          response.data.message ||
            "Unable to fetch repository files."
        );

        setGithubFiles([]);
        return;
      }

      setGithubFiles(response.data.files || []);
    } catch (err) {
      console.error(
        "GitHub files error:",
        err.response?.data || err
      );

      setGithubFilesError(
        err.response?.data?.message ||
          "Unable to fetch repository files. Make sure the backend is running."
      );

      setGithubFiles([]);
    } finally {
      setGithubFilesLoading(false);
    }
  };

  // ============================================================
  // Fetch GitHub File Content
  // ============================================================

  const fetchGitHubFileContent = async (file) => {
    if (!githubUrl || !file?.path) {
      return;
    }

    setFileContentLoading(true);
    setFileContentError("");

    setFileAnalysis(null);
    setFileAnalysisError("");

    setRepositoryData(null);
    setHasScanned(false);
    setError("");

    setSelectedFile(file);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/github/file-content`,
        {
          url: githubUrl,
          path: file.path,
          branch:
            githubMetadata?.default_branch || undefined,
        }
      );

      if (!response.data.success) {
        setFileContentError(
          response.data.message ||
            "Unable to fetch file content."
        );

        return;
      }

      const content =
        response.data.file?.content || "";

      const fileName =
        response.data.file?.name ||
        file.path ||
        "";

      const detectedLanguage =
        detectLanguage(fileName);

      if (detectedLanguage) {
        setLanguage(detectedLanguage);
      }

      setCode(content);

      setFileContentError("");
    } catch (err) {
      console.error(
        "GitHub file content error:",
        err.response?.data || err
      );

      setFileContentError(
        err.response?.data?.message ||
          "Unable to fetch file content. Make sure the backend is running."
      );
    } finally {
      setFileContentLoading(false);
    }
  };

  // ============================================================
  // Analyze Selected GitHub File
  // ============================================================

  const analyzeSelectedFile = async () => {
    if (!selectedFile || !code.trim()) {
      setFileAnalysisError(
        "Please select a GitHub file first."
      );

      return;
    }

    setFileAnalysisLoading(true);
    setFileAnalysisError("");
    setFileAnalysis(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/analyze`,
        {
          code,
          language,
        }
      );

      setFileAnalysis(response.data);
    } catch (err) {
      console.error(
        "GitHub file analysis error:",
        err.response?.data || err
      );

      setFileAnalysisError(
        err.response?.data?.message ||
          "Unable to analyze the selected file. Make sure the backend is running."
      );
    } finally {
      setFileAnalysisLoading(false);
    }
  };

  // ============================================================
  // Connect GitHub
  // ============================================================

  const connectGitHub = async () => {
    const trimmedUrl = githubUrl.trim();

    setGithubError("");

    if (!trimmedUrl) {
      setGithubError(
        "Please enter a GitHub repository URL."
      );
      return;
    }

    const githubPattern =
      /^https?:\/\/(www\.)?github\.com\/[^/]+\/[^/]+\/?$/i;

    if (!githubPattern.test(trimmedUrl)) {
      setGithubError(
        "Enter a valid GitHub repository URL, for example https://github.com/facebook/react"
      );
      return;
    }

    setGithubLoading(true);

    setGithubFiles([]);
    setGithubFilesError("");
    setFileSearch("");

    setSelectedFile(null);
    setFileContentError("");

    setFileAnalysis(null);
    setFileAnalysisError("");

    setRepositoryData(null);
    setHasScanned(false);
    setError("");

    try {
      // ----------------------------------------------------------
      // 1. Validate Repository
      // ----------------------------------------------------------

      const response = await axios.post(
        `${API_BASE_URL}/api/github/repository`,
        {
          url: trimmedUrl,
        }
      );

      if (!response.data.success) {
        setGithubError(
          response.data.message ||
            "Unable to connect GitHub repository."
        );

        setGithubConnected(false);
        return;
      }

      // ----------------------------------------------------------
      // 2. Fetch Metadata
      // ----------------------------------------------------------

      const metadataResponse = await axios.post(
        `${API_BASE_URL}/api/github/metadata`,
        {
          url: trimmedUrl,
        }
      );

      if (!metadataResponse.data.success) {
        setGithubError(
          metadataResponse.data.message ||
            "Unable to fetch repository metadata."
        );

        setGithubConnected(false);
        return;
      }

      // ----------------------------------------------------------
      // 3. Normalize Metadata
      // ----------------------------------------------------------

      const rawRepository =
        metadataResponse.data.repository ||
        metadataResponse.data.data ||
        metadataResponse.data;

      const normalizedMetadata = {
        name:
          rawRepository.name ||
          rawRepository.repository_name ||
          "Unknown Repository",

        full_name:
          rawRepository.full_name ||
          rawRepository.fullName ||
          `${
            typeof rawRepository.owner === "object"
              ? rawRepository.owner?.login
              : rawRepository.owner || ""
          }/${rawRepository.name || ""}`,

        owner:
          typeof rawRepository.owner === "object"
            ? rawRepository.owner?.login
            : rawRepository.owner ||
              rawRepository.owner_name ||
              "Unknown",

        description:
          rawRepository.description ||
          "No repository description available.",

        default_branch:
          rawRepository.default_branch ||
          rawRepository.defaultBranch ||
          "main",

        language:
          rawRepository.language ||
          "Multiple",

        stars:
          rawRepository.stars ??
          rawRepository.stargazers_count ??
          0,

        forks:
          rawRepository.forks ??
          rawRepository.forks_count ??
          0,

        open_issues:
          rawRepository.open_issues ??
          rawRepository.open_issues_count ??
          0,

        url:
          rawRepository.url ||
          rawRepository.html_url ||
          trimmedUrl,
      };

      // ----------------------------------------------------------
      // 4. Update Connection
      // ----------------------------------------------------------

      setGithubUrl(trimmedUrl);
      setGithubConnected(true);
      setGithubError("");
      setGithubMetadata(normalizedMetadata);

      // ----------------------------------------------------------
      // 5. Fetch Files
      // ----------------------------------------------------------

      await fetchGitHubFiles(trimmedUrl);
    } catch (err) {
      console.error(
        "GitHub connection error:",
        err.response?.data || err
      );

      setGithubConnected(false);
      setGithubMetadata(null);
      setGithubFiles([]);

      setGithubError(
        err.response?.data?.message ||
          "Unable to connect to GitHub. Make sure the backend is running."
      );
    } finally {
      setGithubLoading(false);
    }
  };

  // ============================================================
  // Disconnect GitHub
  // ============================================================

  const disconnectGitHub = () => {
    setGithubUrl("");
    setGithubConnected(false);
    setGithubMetadata(null);

    setGithubFiles([]);
    setGithubFilesError("");
    setGithubFilesLoading(false);

    setFileSearch("");

    setSelectedFile(null);
    setFileContentError("");

    setFileAnalysis(null);
    setFileAnalysisError("");

    setCode("");
    setLanguage("python");

    setRepositoryData(null);
    setHasScanned(false);
    setError("");
  };

  // ============================================================
  // Analyze Repository
  // ============================================================

  const analyzeRepository = async () => {
    setError("");

    if (!code.trim()) {
      setError(
        "Please enter some source code first."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/repository`,
        {
          code,
          language,
        }
      );

      setRepositoryData(response.data);
      setHasScanned(true);
    } catch (err) {
      console.error(
        "Repository analysis error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to analyze repository. Make sure the backend is running."
      );

      setRepositoryData(null);
      setHasScanned(false);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // Copy Code
  // ============================================================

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

  // ============================================================
  // Clear Code
  // ============================================================

  const clearCode = () => {
    setCode("");

    setRepositoryData(null);
    setHasScanned(false);

    setError("");

    setFileAnalysis(null);
    setFileAnalysisError("");
  };

  // ============================================================
  // Issue Icon
  // ============================================================

  const getIssueIcon = (severity) => {
    if (severity === "critical") {
      return (
        <AlertTriangle
          size={17}
          className="ri-critical-icon"
        />
      );
    }

    if (severity === "warning") {
      return (
        <AlertTriangle
          size={17}
          className="ri-warning-icon"
        />
      );
    }

    return (
      <Info
        size={17}
        className="ri-info-icon"
      />
    );
  };

  // ============================================================
  // Filter Files
  // ============================================================

  const filteredFiles = useMemo(() => {
    return githubFiles.filter((file) =>
      file.path
        ?.toLowerCase()
        .includes(fileSearch.toLowerCase())
    );
  }, [githubFiles, fileSearch]);

  const visibleFiles = filteredFiles.slice(0, 50);

  // ============================================================
  // Analysis Values
  // ============================================================

  const analysisRepository =
    repositoryData?.repository || {};

  const analysisFunctions =
    analysisRepository.functions ??
    repositoryData?.functions ??
    0;

  const analysisClasses =
    analysisRepository.classes ??
    repositoryData?.classes ??
    0;

  const analysisImports =
    analysisRepository.imports ??
    repositoryData?.imports ??
    0;

  const analysisTotalLines =
    analysisRepository.total_lines ??
    repositoryData?.total_lines ??
    0;

  const analysisCodeLines =
    analysisRepository.code_lines ??
    repositoryData?.code_lines ??
    0;

  const analysisFiles = githubConnected
    ? githubFiles.length
    : analysisRepository.files ??
      repositoryData?.files ??
      0;

  const lineCount = code
    ? code.split("\n").length
    : 0;

  // ============================================================
  // Add Professional Page Styles
  // ============================================================

  useEffect(() => {
    const styleId = "repository-intelligence-styles";

    if (document.getElementById(styleId)) {
      return;
    }

    const style = document.createElement("style");
    style.id = styleId;

    style.innerHTML = `
      .ri-page {
        width: 100%;
        max-width: 1500px;
        margin: 0 auto;
        padding: 28px 32px 50px;
        box-sizing: border-box;
      }

      .ri-page *,
      .ri-page *::before,
      .ri-page *::after {
        box-sizing: border-box;
      }

      .ri-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        margin-bottom: 24px;
      }

      .ri-title-wrap {
        display: flex;
        align-items: flex-start;
        gap: 14px;
      }

      .ri-title-icon {
        width: 46px;
        height: 46px;
        border-radius: 13px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #111827;
        color: white;
        flex-shrink: 0;
      }

      .ri-title-wrap h1 {
        margin: 0;
        font-size: 26px;
        line-height: 1.2;
        font-weight: 750;
        color: #111827;
        letter-spacing: -0.5px;
      }

      .ri-title-wrap p {
        margin: 6px 0 0;
        color: #6b7280;
        font-size: 13px;
      }

      .ri-card {
        background: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 14px;
        box-shadow: 0 3px 12px rgba(15, 23, 42, 0.04);
      }

      .ri-connect-card {
        padding: 20px;
        margin-bottom: 22px;
      }

      .ri-connect-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        margin-bottom: 15px;
      }

      .ri-connect-title {
        display: flex;
        align-items: center;
        gap: 11px;
      }

      .ri-connect-title-icon {
        width: 34px;
        height: 34px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 9px;
        background: #eef2ff;
        color: #4f46e5;
      }

      .ri-connect-title h2 {
        margin: 0;
        color: #111827;
        font-size: 15px;
        font-weight: 700;
      }

      .ri-connect-title p {
        margin: 3px 0 0;
        color: #8b93a1;
        font-size: 12px;
      }

      .ri-connected-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        border-radius: 999px;
        background: #ecfdf3;
        color: #15803d;
        border: 1px solid #bbf7d0;
        font-size: 11px;
        font-weight: 700;
      }

      .ri-connect-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .ri-url-wrapper {
        flex: 1;
        min-width: 0;
        height: 42px;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 0 13px;
        border: 1px solid #dbe1ea;
        border-radius: 9px;
        background: #fafbfc;
        transition: 0.2s ease;
      }

      .ri-url-wrapper:focus-within {
        border-color: #6366f1;
        background: white;
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.09);
      }

      .ri-url-wrapper svg {
        color: #9ca3af;
        flex-shrink: 0;
      }

      .ri-url-wrapper input {
        width: 100%;
        border: none;
        outline: none;
        background: transparent;
        color: #374151;
        font-size: 13px;
      }

      .ri-primary-btn,
      .ri-secondary-btn,
      .ri-analyze-btn {
        height: 42px;
        border: none;
        border-radius: 9px;
        padding: 0 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        cursor: pointer;
        font-size: 12px;
        font-weight: 700;
        transition: 0.2s ease;
        white-space: nowrap;
      }

      .ri-primary-btn,
      .ri-analyze-btn {
        background: #111827;
        color: white;
      }

      .ri-primary-btn:hover,
      .ri-analyze-btn:hover {
        background: #1f2937;
        transform: translateY(-1px);
      }

      .ri-secondary-btn {
        background: #f3f4f6;
        color: #374151;
        border: 1px solid #e5e7eb;
      }

      .ri-secondary-btn:hover {
        background: #e5e7eb;
      }

      .ri-primary-btn:disabled,
      .ri-secondary-btn:disabled,
      .ri-analyze-btn:disabled {
        opacity: 0.55;
        cursor: not-allowed;
        transform: none;
      }

      .ri-error {
        margin-top: 12px;
        padding: 11px 13px;
        display: flex;
        align-items: center;
        gap: 9px;
        border-radius: 9px;
        background: #fff7ed;
        border: 1px solid #fed7aa;
        color: #c2410c;
        font-size: 12px;
      }

      .ri-metadata {
        padding: 20px;
        margin-bottom: 22px;
      }

      .ri-metadata-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 20px;
        margin-bottom: 18px;
      }

      .ri-repo-name {
        display: flex;
        align-items: center;
        gap: 9px;
      }

      .ri-repo-name svg {
        color: #4f46e5;
      }

      .ri-repo-name h3 {
        margin: 0;
        font-size: 18px;
        color: #111827;
      }

      .ri-full-name {
        margin: 4px 0 0 27px;
        color: #6b7280;
        font-size: 12px;
      }

      .ri-open-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: #4f46e5;
        text-decoration: none;
        font-size: 12px;
        font-weight: 650;
      }

      .ri-open-link:hover {
        text-decoration: underline;
      }

      .ri-description {
        display: flex;
        gap: 9px;
        padding: 12px;
        margin-bottom: 17px;
        border-radius: 9px;
        background: #f8fafc;
        color: #64748b;
        font-size: 12px;
        line-height: 1.5;
      }

      .ri-description svg {
        flex-shrink: 0;
        margin-top: 1px;
      }

      .ri-meta-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
      }

      .ri-meta-item {
        padding: 12px;
        border: 1px solid #edf0f4;
        border-radius: 9px;
        background: #fff;
      }

      .ri-meta-item span {
        display: block;
        color: #9ca3af;
        font-size: 10px;
        margin-bottom: 5px;
      }

      .ri-meta-item strong {
        display: flex;
        align-items: center;
        gap: 5px;
        color: #374151;
        font-size: 12px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ri-workspace-card {
        overflow: hidden;
        margin-bottom: 22px;
      }

      .ri-workspace-header {
        padding: 18px 20px;
        border-bottom: 1px solid #edf0f4;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
      }

      .ri-section-title {
        display: flex;
        align-items: center;
        gap: 9px;
      }

      .ri-section-title svg {
        color: #4f46e5;
      }

      .ri-section-title h2,
      .ri-section-title h3 {
        margin: 0;
        color: #111827;
        font-size: 15px;
        font-weight: 720;
      }

      .ri-section-subtitle {
        margin: 4px 0 0 28px;
        color: #8b93a1;
        font-size: 11px;
      }

      .ri-editor-toolbar {
        min-height: 48px;
        padding: 8px 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background: #111827;
        border-bottom: 1px solid #273244;
      }

      .ri-editor-language {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #d1d5db;
        font-size: 11px;
        font-weight: 650;
      }

      .ri-editor-language span {
        padding: 4px 8px;
        border-radius: 6px;
        background: #1f2937;
        color: #9ca3af;
        font-size: 10px;
      }

      .ri-editor-actions {
        display: flex;
        gap: 6px;
      }

      .ri-editor-action {
        width: 31px;
        height: 31px;
        border: 1px solid #374151;
        border-radius: 7px;
        background: #1f2937;
        color: #d1d5db;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }

      .ri-editor-action:hover {
        background: #374151;
        color: white;
      }

      .ri-editor-area {
        display: flex;
        min-height: 390px;
        background: #0f172a;
      }

      .ri-line-numbers {
        width: 52px;
        flex-shrink: 0;
        padding: 18px 10px;
        border-right: 1px solid #1e293b;
        background: #0b1220;
        color: #64748b;
        text-align: right;
        font-family: "Consolas", "Courier New", monospace;
        font-size: 12px;
        line-height: 1.65;
        user-select: none;
        overflow: hidden;
      }

      .ri-code-input {
        flex: 1;
        width: 100%;
        min-height: 390px;
        padding: 18px 20px;
        border: none;
        outline: none;
        resize: vertical;
        background: #0f172a;
        color: #e5e7eb;
        font-family: "Consolas", "Courier New", monospace;
        font-size: 13px;
        line-height: 1.65;
        tab-size: 4;
        white-space: pre;
        overflow: auto;
      }

      .ri-code-input::selection {
        background: rgba(99, 102, 241, 0.35);
      }

      .ri-editor-footer {
        min-height: 34px;
        padding: 0 13px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: #0b1220;
        border-top: 1px solid #1e293b;
        color: #64748b;
        font-family: "Consolas", "Courier New", monospace;
        font-size: 10px;
      }

      .ri-editor-footer-left,
      .ri-editor-footer-right {
        display: flex;
        align-items: center;
        gap: 14px;
      }

      .ri-analysis-bar {
        padding: 14px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        border-top: 1px solid #edf0f4;
        background: #fafbfc;
      }

      .ri-ready {
        display: flex;
        align-items: center;
        gap: 9px;
      }

      .ri-ready-icon {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #eef2ff;
        color: #4f46e5;
      }

      .ri-ready strong {
        display: block;
        color: #374151;
        font-size: 12px;
      }

      .ri-ready span {
        display: block;
        margin-top: 2px;
        color: #9ca3af;
        font-size: 10px;
      }

      .ri-analyze-btn {
        min-width: 175px;
      }

      .ri-files-card {
        padding: 20px;
        margin-bottom: 22px;
      }

      .ri-files-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 14px;
      }

      .ri-file-count {
        padding: 6px 9px;
        border-radius: 999px;
        background: #f3f4f6;
        color: #6b7280;
        font-size: 10px;
        font-weight: 650;
      }

      .ri-search {
        height: 38px;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 11px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        margin-bottom: 12px;
      }

      .ri-search svg {
        color: #9ca3af;
      }

      .ri-search input {
        flex: 1;
        border: none;
        outline: none;
        font-size: 12px;
        color: #374151;
      }

      .ri-file-list {
        max-height: 320px;
        overflow-y: auto;
        border: 1px solid #edf0f4;
        border-radius: 9px;
      }

      .ri-file-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-bottom: 1px solid #f1f3f5;
        cursor: pointer;
        transition: 0.15s ease;
      }

      .ri-file-item:last-child {
        border-bottom: none;
      }

      .ri-file-item:hover,
      .ri-file-item.selected {
        background: #f5f7ff;
      }

      .ri-file-item > svg {
        color: #6366f1;
        flex-shrink: 0;
      }

      .ri-file-info {
        min-width: 0;
        flex: 1;
      }

      .ri-file-path {
        display: block;
        color: #374151;
        font-size: 11px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ri-file-size {
        display: block;
        margin-top: 2px;
        color: #9ca3af;
        font-size: 9px;
      }

      .ri-file-loading,
      .ri-file-empty {
        min-height: 100px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 9px;
        color: #9ca3af;
        font-size: 12px;
        border: 1px dashed #dbe1ea;
        border-radius: 9px;
      }

      .ri-results {
        margin-top: 4px;
      }

      .ri-results-header {
        margin-bottom: 14px;
      }

      .ri-results-header p {
        margin: 4px 0 0 28px;
        color: #8b93a1;
        font-size: 11px;
      }

      .ri-stats {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }

      .ri-stat {
        padding: 14px;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 11px;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.025);
      }

      .ri-stat-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .ri-stat-icon {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        background: #eef2ff;
        color: #4f46e5;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .ri-stat-label {
        margin-top: 10px;
        display: block;
        color: #9ca3af;
        font-size: 10px;
      }

      .ri-stat-value {
        display: block;
        margin-top: 3px;
        color: #111827;
        font-size: 19px;
        font-weight: 750;
      }

      .ri-result-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
        margin-bottom: 14px;
      }

      .ri-result-card {
        padding: 18px;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
      }

      .ri-result-card-header {
        margin-bottom: 13px;
      }

      .ri-result-card-header p {
        margin: 4px 0 0 28px;
        color: #9ca3af;
        font-size: 10px;
      }

      .ri-structure-list,
      .ri-insights-list {
        display: flex;
        flex-direction: column;
        gap: 7px;
      }

      .ri-structure-item,
      .ri-insight-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        border: 1px solid #edf0f4;
        border-radius: 8px;
      }

      .ri-structure-icon,
      .ri-insight-icon {
        width: 28px;
        height: 28px;
        flex-shrink: 0;
        border-radius: 7px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #f5f7ff;
        color: #6366f1;
      }

      .ri-structure-info {
        min-width: 0;
      }

      .ri-structure-info strong {
        display: block;
        color: #374151;
        font-size: 11px;
      }

      .ri-structure-info span {
        display: block;
        margin-top: 2px;
        color: #9ca3af;
        font-size: 9px;
      }

      .ri-insight-item {
        align-items: flex-start;
      }

      .ri-insight-content {
        min-width: 0;
      }

      .ri-insight-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .ri-insight-title strong {
        color: #374151;
        font-size: 11px;
      }

      .ri-insight-title span {
        color: #9ca3af;
        font-size: 9px;
      }

      .ri-insight-content p {
        margin: 4px 0 0;
        color: #6b7280;
        font-size: 10px;
        line-height: 1.5;
      }

      .ri-details {
        padding: 18px;
        background: white;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
      }

      .ri-details-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
        margin-top: 13px;
      }

      .ri-detail {
        padding: 12px;
        border: 1px solid #edf0f4;
        border-radius: 8px;
      }

      .ri-detail span {
        display: block;
        color: #9ca3af;
        font-size: 9px;
      }

      .ri-detail strong {
        display: block;
        margin-top: 4px;
        color: #374151;
        font-size: 11px;
      }

      .ri-success {
        margin-top: 12px;
        padding: 10px 12px;
        display: flex;
        align-items: center;
        gap: 8px;
        border-radius: 8px;
        background: #ecfdf3;
        border: 1px solid #bbf7d0;
        color: #15803d;
        font-size: 10px;
      }

      .ri-empty {
        padding: 55px 20px;
        text-align: center;
        background: white;
        border: 1px dashed #dbe1ea;
        border-radius: 12px;
        margin-top: 10px;
      }

      .ri-empty-icon {
        width: 48px;
        height: 48px;
        margin: 0 auto 12px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #eef2ff;
        color: #6366f1;
      }

      .ri-empty h3 {
        margin: 0;
        color: #374151;
        font-size: 14px;
      }

      .ri-empty p {
        max-width: 500px;
        margin: 6px auto 0;
        color: #9ca3af;
        font-size: 11px;
        line-height: 1.5;
      }

      .ri-selected-file {
        padding: 12px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        background: #f5f7ff;
        border-top: 1px solid #e0e7ff;
      }

      .ri-selected-file-info {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
      }

      .ri-selected-file-info svg {
        color: #4f46e5;
        flex-shrink: 0;
      }

      .ri-selected-file-info strong {
        display: block;
        color: #374151;
        font-size: 11px;
      }

      .ri-selected-file-info span {
        display: block;
        margin-top: 2px;
        color: #6b7280;
        font-size: 10px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .ri-spin {
        animation: ri-spin 1s linear infinite;
      }

      @keyframes ri-spin {
        from {
          transform: rotate(0deg);
        }

        to {
          transform: rotate(360deg);
        }
      }

      .ri-critical-icon {
        color: #dc2626;
      }

      .ri-warning-icon {
        color: #d97706;
      }

      .ri-info-icon {
        color: #4f46e5;
      }

      @media (max-width: 1100px) {
        .ri-stats {
          grid-template-columns: repeat(3, 1fr);
        }

        .ri-meta-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      @media (max-width: 800px) {
        .ri-page {
          padding: 20px 16px 35px;
        }

        .ri-connect-row,
        .ri-analysis-bar {
          align-items: stretch;
          flex-direction: column;
        }

        .ri-primary-btn,
        .ri-analyze-btn {
          width: 100%;
        }

        .ri-result-grid {
          grid-template-columns: 1fr;
        }

        .ri-details-grid {
          grid-template-columns: 1fr;
        }

        .ri-stats {
          grid-template-columns: repeat(2, 1fr);
        }

        .ri-meta-grid {
          grid-template-columns: 1fr 1fr;
        }
      }

      @media (max-width: 520px) {
        .ri-page {
          padding: 16px 10px 30px;
        }

        .ri-title-wrap h1 {
          font-size: 21px;
        }

        .ri-stats,
        .ri-meta-grid {
          grid-template-columns: 1fr;
        }

        .ri-editor-area {
          min-height: 320px;
        }

        .ri-code-input {
          min-height: 320px;
          font-size: 12px;
        }

        .ri-line-numbers {
          width: 42px;
          font-size: 10px;
        }

        .ri-files-header,
        .ri-metadata-top {
          align-items: flex-start;
          flex-direction: column;
        }
      }
    `;

    document.head.appendChild(style);

    return () => {
      const existing = document.getElementById(styleId);

      if (existing) {
        existing.remove();
      }
    };
  }, []);

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="ri-page">

      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <header className="ri-header">
        <div className="ri-title-wrap">
          <div className="ri-title-icon">
            <GitBranch size={23} />
          </div>

          <div>
            <h1>Repository Intelligence</h1>

            <p>
              Understand repository structure, dependencies,
              code quality and architecture in one workspace.
            </p>
          </div>
        </div>
      </header>

      {/* ======================================================
          GITHUB CONNECTION
      ====================================================== */}

      <section className="ri-card ri-connect-card">
        <div className="ri-connect-header">
          <div className="ri-connect-title">
            <div className="ri-connect-title-icon">
              <GitBranch size={17} />
            </div>

            <div>
              <h2>Connect Repository</h2>

              <p>
                Connect a public GitHub repository to inspect
                source files and structure.
              </p>
            </div>
          </div>

          {githubConnected && (
            <div className="ri-connected-badge">
              <CheckCircle size={14} />
              Connected
            </div>
          )}
        </div>

        <div className="ri-connect-row">
          <div className="ri-url-wrapper">
            <Link size={16} />

            <input
              type="text"
              value={githubUrl}
              onChange={(event) => {
                setGithubUrl(event.target.value);
                setGithubError("");
              }}
              placeholder="https://github.com/username/repository"
              disabled={githubConnected}
            />
          </div>

          {!githubConnected ? (
            <button
              className="ri-primary-btn"
              onClick={connectGitHub}
              disabled={githubLoading}
            >
              {githubLoading ? (
                <>
                  <Loader2
                    size={16}
                    className="ri-spin"
                  />
                  Connecting...
                </>
              ) : (
                <>
                  <GitBranch size={16} />
                  Connect GitHub
                </>
              )}
            </button>
          ) : (
            <button
              className="ri-secondary-btn"
              onClick={disconnectGitHub}
            >
              <X size={16} />
              Disconnect
            </button>
          )}
        </div>

        {githubError && (
          <div className="ri-error">
            <AlertTriangle size={16} />
            <span>{githubError}</span>
          </div>
        )}
      </section>

      {/* ======================================================
          GITHUB METADATA
      ====================================================== */}

      {githubConnected && githubMetadata && (
        <section className="ri-card ri-metadata">
          <div className="ri-metadata-top">
            <div>
              <div className="ri-repo-name">
                <GitBranch size={18} />

                <h3>{githubMetadata.name}</h3>
              </div>

              <p className="ri-full-name">
                {githubMetadata.full_name}
              </p>
            </div>

            <a
              href={githubMetadata.url}
              target="_blank"
              rel="noreferrer"
              className="ri-open-link"
            >
              <ExternalLink size={14} />
              Open Repository
            </a>
          </div>

          <div className="ri-description">
            <Info size={16} />

            <span>
              {githubMetadata.description ||
                "No repository description available."}
            </span>
          </div>

          <div className="ri-meta-grid">
            <div className="ri-meta-item">
              <span>Repository</span>
              <strong>{githubMetadata.name}</strong>
            </div>

            <div className="ri-meta-item">
              <span>Owner</span>
              <strong>{githubMetadata.owner}</strong>
            </div>

            <div className="ri-meta-item">
              <span>Default Branch</span>

              <strong>
                <GitBranch size={13} />
                {githubMetadata.default_branch}
              </strong>
            </div>

            <div className="ri-meta-item">
              <span>Language</span>
              <strong>{githubMetadata.language}</strong>
            </div>

            <div className="ri-meta-item">
              <span>Stars</span>

              <strong>
                <Star size={13} />
                {Number(
                  githubMetadata.stars
                ).toLocaleString()}
              </strong>
            </div>

            <div className="ri-meta-item">
              <span>Forks</span>

              <strong>
                <GitFork size={13} />
                {Number(
                  githubMetadata.forks
                ).toLocaleString()}
              </strong>
            </div>

            <div className="ri-meta-item">
              <span>Open Issues</span>

              <strong>
                <CircleDot size={13} />
                {Number(
                  githubMetadata.open_issues
                ).toLocaleString()}
              </strong>
            </div>

            <div className="ri-meta-item">
              <span>Repository Files</span>

              <strong>
                <FileCode2 size={13} />
                {githubFiles.length.toLocaleString()}
              </strong>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================
          GITHUB FILES
      ====================================================== */}

      {githubConnected && (
        <section className="ri-card ri-files-card">
          <div className="ri-files-header">
            <div>
              <div className="ri-section-title">
                <Folder size={18} />

                <h2>Repository Files</h2>
              </div>

              <p className="ri-section-subtitle">
                Select a source file to load it into the
                analysis workspace.
              </p>
            </div>

            {!githubFilesLoading &&
              githubFiles.length > 0 && (
                <div className="ri-file-count">
                  Showing{" "}
                  {Math.min(
                    filteredFiles.length,
                    50
                  )}{" "}
                  of{" "}
                  {githubFiles.length.toLocaleString()}
                </div>
              )}
          </div>

          {!githubFilesLoading &&
            githubFiles.length > 0 && (
              <div className="ri-search">
                <Search size={15} />

                <input
                  type="text"
                  value={fileSearch}
                  onChange={(event) =>
                    setFileSearch(event.target.value)
                  }
                  placeholder="Search repository files..."
                />

                {fileSearch && (
                  <button
                    type="button"
                    onClick={() => setFileSearch("")}
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      color: "#9ca3af",
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            )}

          {githubFilesLoading && (
            <div className="ri-file-loading">
              <Loader2
                size={19}
                className="ri-spin"
              />
              Fetching repository files...
            </div>
          )}

          {!githubFilesLoading &&
            githubFilesError && (
              <div className="ri-error">
                <AlertTriangle size={16} />
                {githubFilesError}
              </div>
            )}

          {!githubFilesLoading &&
            !githubFilesError &&
            githubFiles.length === 0 && (
              <div className="ri-file-empty">
                <Folder size={22} />
                No repository files were found.
              </div>
            )}

          {!githubFilesLoading &&
            !githubFilesError &&
            visibleFiles.length > 0 && (
              <div className="ri-file-list">
                {visibleFiles.map((file, index) => (
                  <div
                    key={
                      file.sha ||
                      `${file.path}-${index}`
                    }
                    className={`ri-file-item ${
                      selectedFile?.path === file.path
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      fetchGitHubFileContent(file)
                    }
                  >
                    <FileCode2 size={16} />

                    <div className="ri-file-info">
                      <span className="ri-file-path">
                        {file.path}
                      </span>

                      <span className="ri-file-size">
                        {file.size
                          ? `${(
                              file.size / 1024
                            ).toFixed(1)} KB`
                          : "Size unavailable"}
                      </span>
                    </div>

                    <ChevronRight
                      size={14}
                      style={{
                        color: "#c4cbd5",
                        flexShrink: 0,
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

          {!githubFilesLoading &&
            !githubFilesError &&
            githubFiles.length > 0 &&
            filteredFiles.length > 50 && (
              <div
                style={{
                  marginTop: 10,
                  color: "#9ca3af",
                  fontSize: 10,
                }}
              >
                Showing the first 50 matching files.
                Use search to find specific files.
              </div>
            )}
        </section>
      )}

      {/* ======================================================
          SOURCE CODE WORKSPACE
      ====================================================== */}

      <section className="ri-card ri-workspace-card">
        <div className="ri-workspace-header">
          <div>
            <div className="ri-section-title">
              <Terminal size={18} />

              <h2>Source Code Analysis</h2>
            </div>

            <p className="ri-section-subtitle">
              Paste source code or select a GitHub file
              to inspect its structure.
            </p>
          </div>
        </div>

        {/* Editor Toolbar */}

        <div className="ri-editor-toolbar">
          <div className="ri-editor-language">
            <Code2 size={15} />
            Source Code

            <span>
              {language.toUpperCase()}
            </span>
          </div>

          <div className="ri-editor-actions">
            <select
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value);

                setRepositoryData(null);
                setHasScanned(false);

                setFileAnalysis(null);
                setFileAnalysisError("");
              }}
              style={{
                height: 31,
                padding: "0 8px",
                borderRadius: 7,
                border: "1px solid #374151",
                background: "#1f2937",
                color: "#d1d5db",
                outline: "none",
                fontSize: 10,
                cursor: "pointer",
              }}
            >
              <option value="python">
                Python
              </option>

              <option value="javascript">
                JavaScript
              </option>

              <option value="java">
                Java
              </option>

              <option value="cpp">
                C++
              </option>
            </select>

            <button
              className="ri-editor-action"
              onClick={copyCode}
              title="Copy source code"
              type="button"
            >
              {copied ? (
                <CheckCircle size={15} />
              ) : (
                <Copy size={15} />
              )}
            </button>

            <button
              className="ri-editor-action"
              onClick={clearCode}
              title="Clear source code"
              type="button"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {/* Code Editor */}

        <div className="ri-editor-area">
          <div className="ri-line-numbers">
            {Array.from(
              { length: Math.max(lineCount, 1) },
              (_, index) => (
                <div key={index}>
                  {index + 1}
                </div>
              )
            )}
          </div>

          <textarea
            className="ri-code-input"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);

              setRepositoryData(null);
              setHasScanned(false);

              setFileAnalysis(null);
              setFileAnalysisError("");

              setError("");
            }}
            placeholder="Paste your source code here..."
            spellCheck={false}
            wrap="off"
          />
        </div>

        {/* Editor Footer */}

        <div className="ri-editor-footer">
          <div className="ri-editor-footer-left">
            <span>{language.toUpperCase()}</span>
            <span>{lineCount} lines</span>
          </div>

          <div className="ri-editor-footer-right">
            <span>
              {code.length.toLocaleString()} characters
            </span>
          </div>
        </div>

        {/* Selected GitHub File */}

        {selectedFile && (
          <div className="ri-selected-file">
            <div className="ri-selected-file-info">
              <FileCode2 size={17} />

              <div>
                <strong>
                  Selected GitHub File
                </strong>

                <span>
                  {selectedFile.path}
                </span>
              </div>
            </div>

            <button
              className="ri-primary-btn"
              onClick={analyzeSelectedFile}
              disabled={
                fileAnalysisLoading ||
                fileContentLoading ||
                !code.trim()
              }
            >
              {fileAnalysisLoading ? (
                <>
                  <Loader2
                    size={15}
                    className="ri-spin"
                  />
                  Analyzing...
                </>
              ) : (
                <>
                  <Play size={15} />
                  Analyze File
                </>
              )}
            </button>
          </div>
        )}

        {/* File Content Loading */}

        {fileContentLoading && (
          <div
            style={{
              padding: "10px 16px",
              background: "#eff6ff",
              color: "#2563eb",
              fontSize: 11,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Loader2
              size={15}
              className="ri-spin"
            />
            Loading {selectedFile?.path}...
          </div>
        )}

        {/* File Content Error */}

        {fileContentError && (
          <div className="ri-error">
            <AlertTriangle size={16} />
            {fileContentError}
          </div>
        )}

        {/* Analysis Error */}

        {fileAnalysisError && (
          <div className="ri-error">
            <AlertTriangle size={16} />
            {fileAnalysisError}
          </div>
        )}

        {/* Analysis Bar */}

        <div className="ri-analysis-bar">
          <div className="ri-ready">
            <div className="ri-ready-icon">
              {loading ? (
                <Loader2
                  size={16}
                  className="ri-spin"
                />
              ) : (
                <Sparkles size={16} />
              )}
            </div>

            <div>
              <strong>
                {loading
                  ? "Analyzing source..."
                  : hasScanned
                    ? "Analysis completed"
                    : "Source ready for analysis"}
              </strong>

              <span>
                Analyze functions, classes,
                imports and code structure.
              </span>
            </div>
          </div>

          <button
            className="ri-analyze-btn"
            onClick={analyzeRepository}
            disabled={
              loading ||
              fileContentLoading ||
              !code.trim()
            }
          >
            {loading ? (
              <>
                <Loader2
                  size={17}
                  className="ri-spin"
                />
                Analyzing...
              </>
            ) : (
              <>
                <Play size={17} />
                {selectedFile
                  ? "Analyze Selected Source"
                  : "Analyze Repository"}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="ri-error">
            <AlertTriangle size={16} />
            {error}
          </div>
        )}
      </section>

      {/* ======================================================
          SELECTED FILE ANALYSIS RESULT
      ====================================================== */}

      {fileAnalysis && (
        <section
          className="ri-card"
          style={{
            padding: 20,
            marginBottom: 22,
          }}
        >
          <div className="ri-section-title">
            <CheckCircle size={18} />

            <h3>Selected File Analysis</h3>
          </div>

          <div
            className="ri-stats"
            style={{ marginTop: 14 }}
          >
            <div className="ri-stat">
              <span className="ri-stat-label">
                Issues
              </span>

              <strong className="ri-stat-value">
                {fileAnalysis.issues?.length ?? 0}
              </strong>
            </div>

            <div className="ri-stat">
              <span className="ri-stat-label">
                Warnings
              </span>

              <strong className="ri-stat-value">
                {fileAnalysis.warnings?.length ?? 0}
              </strong>
            </div>

            <div className="ri-stat">
              <span className="ri-stat-label">
                Code Smells
              </span>

              <strong className="ri-stat-value">
                {fileAnalysis.code_smells?.length ?? 0}
              </strong>
            </div>
          </div>

          {fileAnalysis.message && (
            <div className="ri-success">
              <CheckCircle size={15} />
              {fileAnalysis.message}
            </div>
          )}
        </section>
      )}

      {/* ======================================================
          EMPTY STATE
      ====================================================== */}

      {!hasScanned &&
        !loading &&
        !error &&
        !repositoryData && (
          <div className="ri-empty">
            <div className="ri-empty-icon">
              <BarChart3 size={22} />
            </div>

            <h3>
              Repository Intelligence Workspace
            </h3>

            <p>
              Connect a GitHub repository or paste
              source code into the editor above to
              begin analyzing your project.
            </p>
          </div>
        )}

      {/* ======================================================
          ANALYSIS RESULTS
      ====================================================== */}

      {repositoryData && (
        <section className="ri-results">

          {/* Result Header */}

          <div className="ri-results-header">
            <div className="ri-section-title">
              <CheckCircle size={18} />

              <h2>
                {selectedFile
                  ? `Analysis: ${selectedFile.path}`
                  : githubConnected
                    ? `Repository Analysis: ${
                        githubMetadata?.name ||
                        "GitHub Repository"
                      }`
                    : "Repository Analysis"}
              </h2>
            </div>

            <p>
              {selectedFile
                ? "Structural analysis of the selected source file."
                : githubConnected
                  ? "Repository metadata and source structure analysis."
                  : "Structural analysis completed successfully."}
            </p>
          </div>

          {/* Stats */}

          <div className="ri-stats">
            <div className="ri-stat">
              <div className="ri-stat-top">
                <span>Files</span>

                <div className="ri-stat-icon">
                  <FileCode2 size={15} />
                </div>
              </div>

              <span className="ri-stat-label">
                Repository files
              </span>

              <strong className="ri-stat-value">
                {analysisFiles}
              </strong>
            </div>

            <div className="ri-stat">
              <div className="ri-stat-top">
                <span>Functions</span>

                <div className="ri-stat-icon">
                  <Code2 size={15} />
                </div>
              </div>

              <span className="ri-stat-label">
                Detected functions
              </span>

              <strong className="ri-stat-value">
                {analysisFunctions}
              </strong>
            </div>

            <div className="ri-stat">
              <div className="ri-stat-top">
                <span>Classes</span>

                <div className="ri-stat-icon">
                  <Box size={15} />
                </div>
              </div>

              <span className="ri-stat-label">
                Detected classes
              </span>

              <strong className="ri-stat-value">
                {analysisClasses}
              </strong>
            </div>

            <div className="ri-stat">
              <div className="ri-stat-top">
                <span>Imports</span>

                <div className="ri-stat-icon">
                  <Package size={15} />
                </div>
              </div>

              <span className="ri-stat-label">
                Imported modules
              </span>

              <strong className="ri-stat-value">
                {analysisImports}
              </strong>
            </div>

            <div className="ri-stat">
              <div className="ri-stat-top">
                <span>Total Lines</span>

                <div className="ri-stat-icon">
                  <Layers3 size={15} />
                </div>
              </div>

              <span className="ri-stat-label">
                Total source lines
              </span>

              <strong className="ri-stat-value">
                {analysisTotalLines}
              </strong>
            </div>

            <div className="ri-stat">
              <div className="ri-stat-top">
                <span>Code Lines</span>

                <div className="ri-stat-icon">
                  <Terminal size={15} />
                </div>
              </div>

              <span className="ri-stat-label">
                Non-empty code lines
              </span>

              <strong className="ri-stat-value">
                {analysisCodeLines}
              </strong>
            </div>
          </div>

          {/* Result Cards */}

          <div className="ri-result-grid">

            {/* Code Structure */}

            <div className="ri-result-card">
              <div className="ri-result-card-header">
                <div className="ri-section-title">
                  <Code2 size={17} />

                  <h3>Code Structure</h3>
                </div>

                <p>
                  Functions, classes and imports
                  detected in the source.
                </p>
              </div>

              {repositoryData.structure &&
              repositoryData.structure.length > 0 ? (
                <div className="ri-structure-list">
                  {repositoryData.structure.map(
                    (item, index) => (
                      <div
                        className="ri-structure-item"
                        key={`${item.type}-${item.name}-${index}`}
                      >
                        <div className="ri-structure-icon">
                          {item.type === "function" && (
                            <Code2 size={14} />
                          )}

                          {item.type === "class" && (
                            <Box size={14} />
                          )}

                          {item.type === "import" && (
                            <Package size={14} />
                          )}
                        </div>

                        <div className="ri-structure-info">
                          <strong>
                            {item.name}
                          </strong>

                          <span>
                            {item.type}
                            {" • "}
                            Line {item.line}
                          </span>
                        </div>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <div className="ri-file-empty">
                  <Info size={18} />
                  No structure elements detected.
                </div>
              )}
            </div>

            {/* Repository Insights */}

            <div className="ri-result-card">
              <div className="ri-result-card-header">
                <div className="ri-section-title">
                  <Sparkles size={17} />

                  <h3>Repository Insights</h3>
                </div>

                <p>
                  Suggestions and observations about
                  your source structure.
                </p>
              </div>

              {repositoryData.insights &&
              repositoryData.insights.length > 0 ? (
                <div className="ri-insights-list">
                  {repositoryData.insights.map(
                    (insight, index) => (
                      <div
                        className="ri-insight-item"
                        key={`${insight.type}-${index}`}
                      >
                        <div className="ri-insight-icon">
                          {getIssueIcon(
                            insight.severity
                          )}
                        </div>

                        <div className="ri-insight-content">
                          <div className="ri-insight-title">
                            <strong>
                              {insight.type}
                            </strong>

                            {insight.line > 0 && (
                              <span>
                                Line {insight.line}
                              </span>
                            )}
                          </div>

                          <p>
                            {insight.message}
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <div className="ri-file-empty">
                  <CheckCircle size={18} />
                  No repository insights detected.
                </div>
              )}
            </div>
          </div>

          {/* Analysis Details */}

          <div className="ri-details">
            <div className="ri-section-title">
              <BarChart3 size={17} />

              <h3>Analysis Details</h3>
            </div>

            <div className="ri-details-grid">
              <div className="ri-detail">
                <span>Language</span>

                <strong>
                  {repositoryData.language ||
                    language}
                </strong>
              </div>

              <div className="ri-detail">
                <span>Total Insights</span>

                <strong>
                  {repositoryData.total_insights ??
                    repositoryData.insights?.length ??
                    0}
                </strong>
              </div>

              <div className="ri-detail">
                <span>Status</span>

                <strong
                  style={{
                    color: "#15803d",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <CheckCircle size={13} />
                  Completed
                </strong>
              </div>
            </div>

            <div className="ri-success">
              <CheckCircle size={15} />

              <span>
                {repositoryData.message ||
                  "Repository analysis completed successfully."}
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default RepositoryPage;