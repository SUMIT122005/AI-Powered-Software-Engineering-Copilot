import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bug,
  CheckCircle2,
  Code2,
  FileCode2,
  FolderGit2,
  GitBranch,
  LayoutDashboard,
  LockKeyhole,
  MessageSquare,
  Play,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Wrench,
} from "lucide-react";

import "./Dashboard.css";


/* ============================================================
   DEFAULT DASHBOARD DATA
   ============================================================ */

const DEFAULT_STATS = {
  projects: 1,
  issues: 0,
  security: 0,
  tests: 0,
};


/* ============================================================
   STORAGE HELPERS
   ============================================================ */

function getNumber(key, fallback = 0) {
  const value = localStorage.getItem(key);

  if (value === null) {
    return fallback;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : fallback;
}


function getDashboardStats() {
  return {
    projects: getNumber(
      "copilot_projects",
      DEFAULT_STATS.projects
    ),

    issues: getNumber(
      "copilot_issues_found",
      DEFAULT_STATS.issues
    ),

    security: getNumber(
      "copilot_security_issues",
      DEFAULT_STATS.security
    ),

    tests: getNumber(
      "copilot_tests_generated",
      DEFAULT_STATS.tests
    ),
  };
}


/* ============================================================
   TOOL DATA
   ============================================================ */

const tools = [
  {
    title: "Code Analysis",
    description:
      "Analyze code quality, complexity, warnings, and code smells.",
    icon: Code2,
    path: "/analysis",
    className: "analysis",
  },

  {
    title: "Security Analysis",
    description:
      "Detect potential security vulnerabilities and risky code patterns.",
    icon: ShieldCheck,
    path: "/security",
    className: "security",
  },

  {
    title: "Bug Detection",
    description:
      "Find bugs, syntax problems, unsafe operations, and logical issues.",
    icon: Bug,
    path: "/bugs",
    className: "bugs",
  },

  {
    title: "Test Generation",
    description:
      "Automatically generate test cases for functions and code.",
    icon: TestTube2,
    path: "/tests",
    className: "tests",
  },

  {
    title: "Repository Intelligence",
    description:
      "Connect GitHub repositories and understand their source structure.",
    icon: FolderGit2,
    path: "/repository",
    className: "repository",
  },

  {
    title: "Documentation",
    description:
      "Generate technical documentation for functions and classes.",
    icon: FileCode2,
    path: "/documentation",
    className: "documentation",
  },
];


/* ============================================================
   QUICK ACTIONS
   ============================================================ */

const quickActions = [
  {
    title: "Open Code Workspace",
    description: "Write and analyze code with Monaco Editor.",
    icon: Code2,
    path: "/workspace",
  },

  {
    title: "Ask AI Assistant",
    description: "Get AI-powered help with your source code.",
    icon: MessageSquare,
    path: "/assistant",
  },

  {
    title: "Connect Repository",
    description: "Analyze a GitHub repository.",
    icon: GitBranch,
    path: "/repository",
  },
];


/* ============================================================
   DASHBOARD COMPONENT
   ============================================================ */

function Dashboard() {

  const navigate = useNavigate();

  const [stats, setStats] = useState(
    getDashboardStats()
  );


  /* ==========================================================
     REFRESH DASHBOARD STATISTICS
     ========================================================== */

  const refreshStats = () => {
    setStats(getDashboardStats());
  };


  /* ==========================================================
     LISTEN FOR UPDATES FROM OTHER PAGES
     ========================================================== */

  useEffect(() => {

    refreshStats();

    const handleStorage = () => {
      refreshStats();
    };

    const handleCustomUpdate = () => {
      refreshStats();
    };

    window.addEventListener(
      "storage",
      handleStorage
    );

    window.addEventListener(
      "copilot-dashboard-update",
      handleCustomUpdate
    );

    const interval = setInterval(
      refreshStats,
      1000
    );

    return () => {

      window.removeEventListener(
        "storage",
        handleStorage
      );

      window.removeEventListener(
        "copilot-dashboard-update",
        handleCustomUpdate
      );

      clearInterval(interval);
    };

  }, []);


  /* ==========================================================
     NAVIGATION
     ========================================================== */

  const openTool = (path) => {
    navigate(path);
  };


  /* ==========================================================
     RENDER
     ========================================================== */

  return (
    <div className="dashboard-page">

      {/* ======================================================
          HEADER
          ====================================================== */}

      <section className="dashboard-header">

        <div className="dashboard-header-content">

          <div className="dashboard-eyebrow">
            <Sparkles size={16} />
            AI SOFTWARE ENGINEERING COPILOT
          </div>

          <h1>
            Developer Dashboard
          </h1>

          <p>
            Analyze, improve, secure, and understand
            your software with AI.
          </p>

        </div>


        <div className="dashboard-status">

          <span className="status-dot"></span>

          <span>
            System Online
          </span>

        </div>

      </section>


      {/* ======================================================
          STATISTICS
          ====================================================== */}

      <section className="dashboard-stats">

        {/* PROJECTS */}

        <div className="stat-card">

          <div className="stat-card-top">

            <div className="stat-icon projects">
              <FolderGit2 size={20} />
            </div>

            <span className="stat-label">
              Projects
            </span>

          </div>

          <div className="stat-value">
            {stats.projects}
          </div>

          <div className="stat-description">
            Active projects tracked
          </div>

        </div>


        {/* ISSUES */}

        <div className="stat-card">

          <div className="stat-card-top">

            <div className="stat-icon issues">
              <AlertTriangle size={20} />
            </div>

            <span className="stat-label">
              Issues Found
            </span>

          </div>

          <div className="stat-value">
            {stats.issues}
          </div>

          <div className="stat-description">
            Issues detected by analysis
          </div>

        </div>


        {/* SECURITY */}

        <div className="stat-card">

          <div className="stat-card-top">

            <div className="stat-icon security">
              <LockKeyhole size={20} />
            </div>

            <span className="stat-label">
              Security Issues
            </span>

          </div>

          <div className="stat-value">
            {stats.security}
          </div>

          <div className="stat-description">
            Security vulnerabilities detected
          </div>

        </div>


        {/* TESTS */}

        <div className="stat-card">

          <div className="stat-card-top">

            <div className="stat-icon tests">
              <TestTube2 size={20} />
            </div>

            <span className="stat-label">
              Tests Generated
            </span>

          </div>

          <div className="stat-value">
            {stats.tests}
          </div>

          <div className="stat-description">
            Automated tests generated
          </div>

        </div>

      </section>


      {/* ======================================================
          DEVELOPER TOOLS
          ====================================================== */}

      <section className="dashboard-section">

        <div className="section-heading">

          <div>

            <div className="section-title-row">

              <Wrench size={19} />

              <h2>
                Developer Tools
              </h2>

            </div>

            <p>
              AI-powered tools for your development workflow.
            </p>

          </div>

        </div>


        <div className="tools-grid">

          {tools.map((tool) => {

            const Icon = tool.icon;

            return (
              <div
                className={`tool-card ${tool.className}`}
                key={tool.path}
              >

                <div className="tool-card-icon">
                  <Icon size={21} />
                </div>

                <div className="tool-card-content">

                  <h3>
                    {tool.title}
                  </h3>

                  <p>
                    {tool.description}
                  </p>

                </div>


                <button
                  type="button"
                  className="tool-button"
                  onClick={() => openTool(tool.path)}
                >

                  <Play size={13} />

                  Open Tool

                  <ArrowRight size={14} />

                </button>

              </div>
            );

          })}

        </div>

      </section>


      {/* ======================================================
          QUICK ACTIONS
          ====================================================== */}

      <section className="dashboard-section">

        <div className="section-heading">

          <div>

            <div className="section-title-row">

              <Activity size={19} />

              <h2>
                Quick Actions
              </h2>

            </div>

            <p>
              Start working with your software engineering copilot.
            </p>

          </div>

        </div>


        <div className="quick-actions">

          {quickActions.map((action) => {

            const Icon = action.icon;

            return (
              <button
                type="button"
                className="quick-action-card"
                key={action.path}
                onClick={() => navigate(action.path)}
              >

                <div className="quick-action-icon">
                  <Icon size={20} />
                </div>

                <div className="quick-action-content">

                  <h3>
                    {action.title}
                  </h3>

                  <p>
                    {action.description}
                  </p>

                </div>

                <ArrowRight
                  size={18}
                  className="quick-action-arrow"
                />

              </button>
            );

          })}

        </div>

      </section>


      {/* ======================================================
          PROJECT STATUS
          ====================================================== */}

      <section className="dashboard-bottom">

        <div className="system-card">

          <div className="system-card-icon">
            <CheckCircle2 size={22} />
          </div>

          <div>

            <h3>
              AI Copilot Ready
            </h3>

            <p>
              Code analysis, security scanning, testing,
              documentation, repository intelligence and
              AI assistance are available.
            </p>

          </div>

        </div>


        <div className="workspace-card">

          <div className="workspace-card-icon">
            <LayoutDashboard size={21} />
          </div>

          <div className="workspace-card-content">

            <h3>
              Start Coding
            </h3>

            <p>
              Open the workspace and start analyzing your code.
            </p>

          </div>

          <button
            type="button"
            onClick={() => navigate("/workspace")}
          >
            Open Workspace
            <ArrowRight size={15} />
          </button>

        </div>

      </section>

    </div>
  );
}


export default Dashboard;

