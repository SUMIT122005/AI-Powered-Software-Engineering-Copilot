import {
  LayoutDashboard,
  Code2,
  Search,
  Bug,
  ShieldCheck,
  TestTube2,
  GitBranch,
  FileText,
  Settings,
  Bot,
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
  const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Code Workspace", icon: Code2, path: "/workspace" },
    { label: "Code Analysis", icon: Search, path: "/analysis" },
    { label: "Bug Detection", icon: Bug, path: "/bugs" },
    { label: "Security", icon: ShieldCheck, path: "/security" },
    { label: "Test Generation", icon: TestTube2, path: "/tests" },
    { label: "Repository", icon: GitBranch, path: "/repository" },
    { label: "Documentation",icon: FileText,path: "/documentation",},
    { label: "AI Assistant",icon: Bot,path: "/assistant",},
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Code2 size={22} />
        </div>

        <div>
          <h2>SE Copilot</h2>
          <span>AI Developer Platform</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-title">WORKSPACE</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.label}
              to={item.path}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `nav-item ${isActive ? "active" : ""}`
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <div className="user-card">
          <div className="user-avatar">S</div>

          <div>
            <strong>Sumit</strong>
            <span>Developer</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;