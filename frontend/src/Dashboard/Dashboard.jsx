import React from "react";
import { useNavigate } from "react-router-dom";

import {
  Code2,
  ShieldCheck,
  Bug,
  TestTube2,
  GitBranch,
  FileText,
  ArrowRight,
  Sparkles,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Zap,
  BarChart3,
  LockKeyhole,
  Wrench,
  ChevronRight,
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();

  const goTo = (path) => {
    navigate(path);
  };

  const scrollToTools = () => {
    document.getElementById("developer-tools")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const stats = [
    {
      title: "Projects",
      value: "1",
      subtitle: "Active workspace",
      icon: Activity,
      path: "/workspace",
      iconBg: "#eef4ff",
    },
    {
      title: "Issues Found",
      value: "1",
      subtitle: "Needs attention",
      icon: AlertTriangle,
      path: "/analysis",
      iconBg: "#fff7ed",
    },
    {
      title: "Security Issues",
      value: "4",
      subtitle: "Detected vulnerabilities",
      icon: ShieldCheck,
      path: "/security",
      iconBg: "#fff1f2",
    },
    {
      title: "Tests Generated",
      value: "6",
      subtitle: "Automated test cases",
      icon: TestTube2,
      path: "/tests",
      iconBg: "#f0fdf4",
    },
  ];

  const tools = [
    {
      title: "Code Analysis",
      description:
        "Analyze code quality, complexity, maintainability, and potential code smells.",
      category: "Code Quality",
      icon: Code2,
      path: "/analysis",
    },
    {
      title: "Security Analysis",
      description:
        "Detect vulnerabilities, insecure coding practices, and potential security risks.",
      category: "Security",
      icon: ShieldCheck,
      path: "/security",
    },
    {
      title: "Bug Detection",
      description:
        "Find potential programming bugs and receive actionable recommendations.",
      category: "Debugging",
      icon: Bug,
      path: "/bugs",
    },
    {
      title: "Test Generation",
      description:
        "Generate automated test cases for functions, classes, and application logic.",
      category: "Testing",
      icon: TestTube2,
      path: "/tests",
    },
    {
      title: "Repository Intelligence",
      description:
        "Understand repository structure, dependencies, functions, and code organization.",
      category: "Repository",
      icon: GitBranch,
      path: "/repository",
    },
    {
      title: "Documentation",
      description:
        "Generate clear technical documentation for functions, classes, and source code.",
      category: "Documentation",
      icon: FileText,
      path: "/documentation",
    },
  ];

  const activities = [
    {
      title: "Security scan completed",
      description: "4 security vulnerabilities detected",
      icon: ShieldCheck,
      path: "/security",
      status: "Recently",
    },
    {
      title: "Code analysis completed",
      description: "1 warning found in your source code",
      icon: BarChart3,
      path: "/analysis",
      status: "Recently",
    },
    {
      title: "Test cases generated",
      description: "6 automated test cases created",
      icon: TestTube2,
      path: "/tests",
      status: "Recently",
    },
  ];

  const quickActions = [
    {
      title: "Analyze Code",
      icon: Code2,
      path: "/analysis",
    },
    {
      title: "Scan Security",
      icon: ShieldCheck,
      path: "/security",
    },
    {
      title: "Find Bugs",
      icon: Bug,
      path: "/bugs",
    },
    {
      title: "Generate Tests",
      icon: TestTube2,
      path: "/tests",
    },
    {
      title: "Repository",
      icon: GitBranch,
      path: "/repository",
    },
    {
      title: "Documentation",
      icon: FileText,
      path: "/documentation",
    },
  ];

  return (
    <div style={styles.page}>
      {/* =========================
          HEADER
      ========================== */}
      <header style={styles.header}>
        <div>
          <div style={styles.eyebrow}>
            <Sparkles size={14} />
            AI SOFTWARE ENGINEERING COPILOT
          </div>

          <h1 style={styles.title}>Developer Dashboard</h1>

          <p style={styles.subtitle}>
            Analyze, improve, secure, test, and understand your software with
            intelligent developer tools.
          </p>
        </div>

        <button
          type="button"
          onClick={() => goTo("/analysis")}
          style={styles.primaryButton}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow =
              "0 10px 25px rgba(15, 23, 42, 0.18)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow =
              "0 6px 18px rgba(15, 23, 42, 0.12)";
          }}
        >
          <Code2 size={17} />
          Analyze Code
          <ArrowRight size={16} />
        </button>
      </header>

      {/* =========================
          WORKSPACE STATUS
      ========================== */}
      <section style={styles.statusCard}>
        <div style={styles.statusLeft}>
          <div style={styles.statusIcon}>
            <CheckCircle2 size={18} />
          </div>

          <div>
            <h3 style={styles.statusTitle}>Copilot workspace is ready</h3>
            <p style={styles.statusText}>
              Your development analysis tools are available.
            </p>
          </div>
        </div>

        <div style={styles.readyBadge}>
          <CheckCircle2 size={13} />
          System Ready
        </div>
      </section>

      {/* =========================
          WORKSPACE OVERVIEW
      ========================== */}
      <section>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Workspace Overview</h2>
            <p style={styles.sectionDescription}>
              A quick view of your current development activity.
            </p>
          </div>
        </div>

        <div style={styles.statsGrid}>
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <button
                key={stat.title}
                type="button"
                onClick={() => goTo(stat.path)}
                style={styles.statCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.borderColor = "#cbd5e1";
                  e.currentTarget.style.boxShadow =
                    "0 12px 30px rgba(15, 23, 42, 0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "#e2e8f0";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={styles.statTop}>
                  <div
                    style={{
                      ...styles.statIcon,
                      background: stat.iconBg,
                    }}
                  >
                    <Icon size={18} />
                  </div>

                  <ChevronRight size={16} style={styles.statArrow} />
                </div>

                <div style={styles.statValue}>{stat.value}</div>

                <div style={styles.statTitle}>{stat.title}</div>

                <div style={styles.statSubtitle}>{stat.subtitle}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =========================
          DEVELOPER TOOLS
      ========================== */}
      <section
        id="developer-tools"
        style={{
          ...styles.toolsSection,
          scrollMarginTop: "30px",
        }}
      >
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Developer Tools</h2>
            <p style={styles.sectionDescription}>
              AI-powered tools for your software engineering workflow.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTools}
            style={styles.viewToolsButton}
          >
            View Tools
            <ArrowRight size={15} />
          </button>
        </div>

        <div style={styles.toolsGrid}>
          {tools.map((tool) => {
            const Icon = tool.icon;

            return (
              <button
                key={tool.title}
                type="button"
                onClick={() => goTo(tool.path)}
                style={styles.toolCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.borderColor = "#c7d2fe";
                  e.currentTarget.style.boxShadow =
                    "0 16px 35px rgba(15, 23, 42, 0.09)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.borderColor = "#e2e8f0";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={styles.toolTop}>
                  <div style={styles.toolIcon}>
                    <Icon size={19} />
                  </div>

                  <span style={styles.categoryBadge}>{tool.category}</span>
                </div>

                <div style={styles.toolContent}>
                  <h3 style={styles.toolTitle}>{tool.title}</h3>

                  <p style={styles.toolDescription}>{tool.description}</p>
                </div>

                <div style={styles.toolFooter}>
                  <span>Open Tool</span>
                  <ArrowRight size={15} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =========================
          LOWER SECTION
      ========================== */}
      <section style={styles.bottomGrid}>
        {/* Recent Activity */}
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Recent Activity</h2>
              <p style={styles.panelDescription}>
                Latest actions performed in your workspace.
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToTools}
              style={styles.textButton}
            >
              View Tools
              <ArrowRight size={14} />
            </button>
          </div>

          <div>
            {activities.map((activity) => {
              const Icon = activity.icon;

              return (
                <button
                  key={activity.title}
                  type="button"
                  onClick={() => goTo(activity.path)}
                  style={styles.activityRow}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#f8fafc";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#ffffff";
                  }}
                >
                  <div style={styles.activityIcon}>
                    <Icon size={16} />
                  </div>

                  <div style={styles.activityContent}>
                    <strong style={styles.activityTitle}>
                      {activity.title}
                    </strong>

                    <span style={styles.activityDescription}>
                      {activity.description}
                    </span>
                  </div>

                  <span style={styles.activityStatus}>
                    {activity.status}
                  </span>

                  <ArrowRight size={15} style={styles.activityArrow} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <h2 style={styles.panelTitle}>Quick Actions</h2>
              <p style={styles.panelDescription}>
                Jump directly into your workflow.
              </p>
            </div>
          </div>

          <div style={styles.quickHero}>
            <div style={styles.quickHeroIcon}>
              <Zap size={19} />
            </div>

            <div>
              <h3 style={styles.quickHeroTitle}>
                Start with AI-powered development
              </h3>

              <p style={styles.quickHeroText}>
                Choose a tool below to analyze your code, improve quality,
                find issues, or generate development resources.
              </p>
            </div>
          </div>

          <div style={styles.quickGrid}>
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <button
                  key={action.title}
                  type="button"
                  onClick={() => goTo(action.path)}
                  style={styles.quickButton}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#f8fafc";
                    e.currentTarget.style.borderColor = "#cbd5e1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#ffffff";
                    e.currentTarget.style.borderColor = "#e2e8f0";
                  }}
                >
                  <Icon size={16} />
                  <span>{action.title}</span>
                  <ArrowRight size={13} />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================
          FOOTER
      ========================== */}
      <footer style={styles.footer}>
        <div style={styles.footerDot}>
          <CheckCircle2 size={12} />
        </div>

        <span>
          SE Copilot workspace ready · AI-powered software engineering tools
        </span>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100%",
    width: "100%",
    padding: "34px 38px 30px",
    background: "#f8fafc",
    color: "#0f172a",
    boxSizing: "border-box",
    fontFamily:
      "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },

  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "30px",
    marginBottom: "26px",
  },

  eyebrow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#334155",
    fontSize: "12px",
    fontWeight: 800,
    letterSpacing: "1.5px",
    marginBottom: "9px",
  },

  title: {
    margin: 0,
    fontSize: "36px",
    lineHeight: 1.15,
    fontWeight: 800,
    letterSpacing: "-1.1px",
    color: "#0f172a",
  },

  subtitle: {
    margin: "9px 0 0",
    color: "#64748b",
    fontSize: "15px",
    lineHeight: 1.6,
    maxWidth: "720px",
  },

  primaryButton: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    border: "none",
    borderRadius: "10px",
    padding: "12px 17px",
    background: "#0f172a",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 6px 18px rgba(15, 23, 42, 0.12)",
    transition: "all 0.2s ease",
    whiteSpace: "nowrap",
  },

  statusCard: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "15px 18px",
    marginBottom: "27px",
    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.03)",
  },

  statusLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  statusIcon: {
    width: "34px",
    height: "34px",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#ecfdf5",
    color: "#16a34a",
  },

  statusTitle: {
    margin: 0,
    fontSize: "13px",
    fontWeight: 750,
    color: "#0f172a",
  },

  statusText: {
    margin: "3px 0 0",
    fontSize: "11px",
    color: "#64748b",
  },

  readyBadge: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    background: "#ecfdf5",
    color: "#15803d",
    border: "1px solid #bbf7d0",
    padding: "7px 10px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 700,
    whiteSpace: "nowrap",
  },

  sectionHeader: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: "13px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 800,
    color: "#0f172a",
    letterSpacing: "-0.3px",
  },

  sectionDescription: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "11px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "12px",
    marginBottom: "28px",
  },

  statCard: {
    position: "relative",
    textAlign: "left",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "16px",
    minHeight: "135px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    color: "#0f172a",
  },

  statTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "12px",
  },

  statIcon: {
    width: "34px",
    height: "34px",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#334155",
  },

  statArrow: {
    color: "#94a3b8",
  },

  statValue: {
    fontSize: "25px",
    lineHeight: 1,
    fontWeight: 800,
    marginBottom: "6px",
  },

  statTitle: {
    fontSize: "12px",
    fontWeight: 750,
    color: "#334155",
  },

  statSubtitle: {
    fontSize: "10px",
    color: "#94a3b8",
    marginTop: "3px",
  },

  toolsSection: {
    marginBottom: "28px",
  },

  viewToolsButton: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    border: "none",
    background: "transparent",
    color: "#475569",
    fontSize: "11px",
    fontWeight: 700,
    cursor: "pointer",
    padding: "5px",
  },

  toolsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "12px",
  },

  toolCard: {
    textAlign: "left",
    display: "flex",
    flexDirection: "column",
    minHeight: "190px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "16px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    color: "#0f172a",
  },

  toolTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "15px",
  },

  toolIcon: {
    width: "37px",
    height: "37px",
    borderRadius: "9px",
    background: "#f1f5f9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#0f172a",
  },

  categoryBadge: {
    padding: "4px 7px",
    borderRadius: "999px",
    border: "1px solid #e2e8f0",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: "9px",
    fontWeight: 700,
  },

  toolContent: {
    flex: 1,
  },

  toolTitle: {
    margin: "0 0 7px",
    fontSize: "14px",
    fontWeight: 800,
    color: "#0f172a",
  },

  toolDescription: {
    margin: 0,
    fontSize: "11px",
    lineHeight: 1.55,
    color: "#64748b",
  },

  toolFooter: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    marginTop: "17px",
    fontSize: "11px",
    fontWeight: 750,
    color: "#0f172a",
  },

  bottomGrid: {
    display: "grid",
    gridTemplateColumns: "1.45fr 0.85fr",
    gap: "12px",
  },

  panel: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    overflow: "hidden",
  },

  panelHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "15px",
    padding: "15px 16px",
    borderBottom: "1px solid #e2e8f0",
  },

  panelTitle: {
    margin: 0,
    fontSize: "14px",
    fontWeight: 800,
    color: "#0f172a",
  },

  panelDescription: {
    margin: "3px 0 0",
    fontSize: "10px",
    color: "#94a3b8",
  },

  textButton: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    background: "transparent",
    border: "none",
    color: "#4f46e5",
    fontSize: "10px",
    fontWeight: 700,
    cursor: "pointer",
  },

  activityRow: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: "11px",
    border: "none",
    borderBottom: "1px solid #f1f5f9",
    background: "#ffffff",
    padding: "13px 16px",
    textAlign: "left",
    cursor: "pointer",
    transition: "background 0.15s ease",
    color: "#0f172a",
  },

  activityIcon: {
    width: "30px",
    height: "30px",
    flexShrink: 0,
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f1f5f9",
    color: "#475569",
  },

  activityContent: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    flex: 1,
    minWidth: 0,
  },

  activityTitle: {
    fontSize: "11px",
    fontWeight: 750,
  },

  activityDescription: {
    fontSize: "10px",
    color: "#94a3b8",
  },

  activityStatus: {
    fontSize: "9px",
    color: "#94a3b8",
    whiteSpace: "nowrap",
  },

  activityArrow: {
    color: "#94a3b8",
    flexShrink: 0,
  },

  quickHero: {
    margin: "14px",
    padding: "13px",
    borderRadius: "10px",
    background: "#f8f7ff",
    border: "1px solid #e4e1ff",
    display: "flex",
    gap: "10px",
  },

  quickHeroIcon: {
    width: "31px",
    height: "31px",
    flexShrink: 0,
    borderRadius: "8px",
    background: "#ede9fe",
    color: "#6d28d9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  quickHeroTitle: {
    margin: "0 0 4px",
    fontSize: "11px",
    fontWeight: 800,
    color: "#312e81",
  },

  quickHeroText: {
    margin: 0,
    fontSize: "9px",
    lineHeight: 1.5,
    color: "#64748b",
  },

  quickGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "8px",
    padding: "0 14px 14px",
  },

  quickButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    minHeight: "39px",
    padding: "9px 10px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    color: "#334155",
    fontSize: "10px",
    fontWeight: 700,
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.15s ease",
  },

  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    color: "#94a3b8",
    fontSize: "9px",
    marginTop: "22px",
  },

  footerDot: {
    color: "#16a34a",
    display: "flex",
  },
};

export default Dashboard;