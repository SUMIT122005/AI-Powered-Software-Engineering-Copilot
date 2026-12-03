
import { useState } from "react";
import {
  Settings2,
  UserRound,
  Palette,
  Code2,
  Bell,
  Bot,
  ShieldCheck,
  Monitor,
  Save,
  RotateCcw,
  ChevronRight,
  Check,
  Info,
} from "lucide-react";
import "./SettingsPage.css";

const STORAGE_KEY = "se_copilot_preferences";

const defaults = {
  developerName: "Developer",
  role: "Software Developer",
  theme: "light",
  editorFontSize: 14,
  tabSize: "4",
  lineNumbers: true,
  wordWrap: true,
  codeAnalysisNotifications: true,
  securityNotifications: true,
  testNotifications: false,
  aiProvider: "openai",
  aiModel: "gpt-4o-mini",
  saveHistory: true,
  showCodePreview: true,
  telemetry: false,
};

function readSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaults, ...JSON.parse(saved) } : { ...defaults };
  } catch {
    return { ...defaults };
  }
}

const navigation = [
  { id: "general", label: "General", icon: UserRound },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "editor", label: "Code editor", icon: Code2 },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "ai", label: "AI configuration", icon: Bot },
  { id: "privacy", label: "Privacy & security", icon: ShieldCheck },
  { id: "system", label: "System information", icon: Monitor },
];

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`sp-toggle ${checked ? "sp-toggle-on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

function Row({ title, description, checked, onChange }) {
  return (
    <div className="sp-row">
      <div className="sp-row-copy">
        <h4>{title}</h4>
        <p>{description}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

function Card({ title, description, icon: Icon, children }) {
  return (
    <section className="sp-card">
      <div className="sp-card-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        {Icon && (
          <span className="sp-card-heading-icon">
            <Icon size={19} />
          </span>
        )}
      </div>
      <div className="sp-card-body">{children}</div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <div className="sp-field">
      <label>{label}</label>
      {children}
    </div>
  );
}

function SettingsPage() {
  const [settings, setSettings] = useState(readSettings);
  const [active, setActive] = useState("notifications");
  const [saved, setSaved] = useState(true);
  const [message, setMessage] = useState("All changes saved");

  const update = (key, value) => {
    setSettings((previous) => ({ ...previous, [key]: value }));
    setSaved(false);
    setMessage("Unsaved changes");
  };

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
      setMessage("All changes saved");
    } catch (error) {
      console.error("Unable to save preferences:", error);
      setSaved(false);
      setMessage("Could not save settings");
    }
  };

  const reset = () => {
    if (!window.confirm("Reset all preferences to their default values?")) {
      return;
    }

    setSettings({ ...defaults });
    setSaved(false);
    setMessage("Defaults restored — save to apply");
  };

  const profileName = settings.developerName.trim() || "Developer";
  const profileRole = settings.role.trim() || "Developer";

  const renderContent = () => {
    switch (active) {
      case "general":
        return (
          <Card
            title="Developer profile"
            description="Manage the name and role shown in your workspace."
            icon={UserRound}
          >
            <Field label="Display name">
              <input
                type="text"
                maxLength={60}
                value={settings.developerName}
                placeholder="Enter your name"
                onChange={(e) => update("developerName", e.target.value)}
              />
            </Field>

            <Field label="Professional role">
              <input
                type="text"
                maxLength={60}
                value={settings.role}
                placeholder="e.g. Software Developer"
                onChange={(e) => update("role", e.target.value)}
              />
            </Field>

            <p className="sp-help">
              Your profile preview updates immediately. Save your changes to
              keep them after refreshing the browser.
            </p>
          </Card>
        );

      case "appearance":
        return (
          <Card
            title="Appearance"
            description="Choose your preferred workspace appearance."
            icon={Palette}
          >
            <Field label="Color theme">
              <select
                value={settings.theme}
                onChange={(e) => update("theme", e.target.value)}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </Field>

            <p className="sp-help">
              This theme setting styles the Settings page. Applying it to
              every application page requires a global theme integration.
            </p>
          </Card>
        );

      case "editor":
        return (
          <Card
            title="Editor preferences"
            description="Configure your preferred code editing defaults."
            icon={Code2}
          >
            <Field label={`Font size · ${settings.editorFontSize}px`}>
              <input
                type="range"
                min="10"
                max="24"
                value={settings.editorFontSize}
                onChange={(e) =>
                  update("editorFontSize", Number(e.target.value))
                }
              />
            </Field>

            <Field label="Indentation">
              <select
                value={settings.tabSize}
                onChange={(e) => update("tabSize", e.target.value)}
              >
                <option value="2">2 spaces</option>
                <option value="4">4 spaces</option>
                <option value="8">8 spaces</option>
              </select>
            </Field>

            <Row
              title="Line numbers"
              description="Show line numbers beside the code."
              checked={settings.lineNumbers}
              onChange={(v) => update("lineNumbers", v)}
            />

            <Row
              title="Word wrap"
              description="Wrap long lines inside the editor."
              checked={settings.wordWrap}
              onChange={(v) => update("wordWrap", v)}
            />
          </Card>
        );

      case "notifications":
        return (
          <Card
            title="Development notifications"
            description="Choose which development results you want to track."
            icon={Bell}
          >
            <Row
              title="Code analysis"
              description="Code quality findings and analysis warnings."
              checked={settings.codeAnalysisNotifications}
              onChange={(v) => update("codeAnalysisNotifications", v)}
            />

            <Row
              title="Security findings"
              description="Alerts for potential security vulnerabilities."
              checked={settings.securityNotifications}
              onChange={(v) => update("securityNotifications", v)}
            />

            <Row
              title="Test generation"
              description="Updates related to generated test cases."
              checked={settings.testNotifications}
              onChange={(v) => update("testNotifications", v)}
            />

            <div className="sp-notice">
              <Info size={17} />
              <p>
                These options save your preferences. Actual browser
                notifications require separate notification handling.
              </p>
            </div>
          </Card>
        );

      case "ai":
        return (
          <Card
            title="AI configuration"
            description="Set your preferred AI provider and model."
            icon={Bot}
          >
            <Field label="Preferred provider">
              <select
                value={settings.aiProvider}
                onChange={(e) => update("aiProvider", e.target.value)}
              >
                <option value="openai">OpenAI</option>
                <option value="local">Local / self-hosted</option>
                <option value="other">Other provider</option>
              </select>
            </Field>

            <Field label="Model identifier">
              <input
                type="text"
                value={settings.aiModel}
                placeholder="Enter model name"
                onChange={(e) => update("aiModel", e.target.value)}
              />
            </Field>

            <div className="sp-notice">
              <Info size={17} />
              <p>
                These are saved preferences only. Connect them to your backend
                configuration to change the model used by AI requests. Never
                store API keys in this page.
              </p>
            </div>
          </Card>
        );

      case "privacy":
        return (
          <Card
            title="Privacy & security"
            description="Manage your local workspace preferences."
            icon={ShieldCheck}
          >
            <Row
              title="Save history"
              description="Preference for retaining supported local history."
              checked={settings.saveHistory}
              onChange={(v) => update("saveHistory", v)}
            />

            <Row
              title="Code previews"
              description="Preference for displaying code previews."
              checked={settings.showCodePreview}
              onChange={(v) => update("showCodePreview", v)}
            />

            <Row
              title="Usage telemetry"
              description="Preference for optional usage analytics."
              checked={settings.telemetry}
              onChange={(v) => update("telemetry", v)}
            />

            <div className="sp-notice">
              <Info size={17} />
              <p>
                These preferences do not independently change backend
                logging, telemetry collection, or network behavior.
              </p>
            </div>
          </Card>
        );

      case "system":
        return (
          <Card
            title="System information"
            description="Application and preference-storage details."
            icon={Monitor}
          >
            <div className="sp-info-row">
              <span>Application</span>
              <strong>SE Copilot</strong>
            </div>
            <div className="sp-info-row">
              <span>Frontend</span>
              <strong>React + Vite</strong>
            </div>
            <div className="sp-info-row">
              <span>Preference storage</span>
              <strong>Browser localStorage</strong>
            </div>
            <div className="sp-info-row">
              <span>Selected theme</span>
              <strong>{settings.theme}</strong>
            </div>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`sp-page ${settings.theme === "dark" ? "sp-dark" : ""}`}>
      <header className="sp-topbar">
        <div className="sp-title-group">
          <div className="sp-title-icon">
            <Settings2 size={25} />
          </div>
          <div>
            <div className="sp-eyebrow">WORKSPACE PREFERENCES</div>
            <h1>Settings</h1>
            <p>Configure your developer workspace.</p>
          </div>
        </div>

        <button className="sp-save-button" onClick={save} type="button">
          <Save size={17} />
          Save preferences
        </button>
      </header>

      <section className="sp-profile">
        <div className="sp-avatar">
          {profileName.charAt(0).toUpperCase()}
        </div>
        <div className="sp-profile-details">
          <span className="sp-profile-label">YOUR PROFILE</span>
          <h2>{profileName}</h2>
          <p>{profileRole} · SE Copilot</p>
        </div>
        <div className={`sp-save-status ${saved ? "sp-saved" : "sp-pending"}`}>
          <span className="sp-status-dot" />
          {message}
        </div>
      </section>

      <div className="sp-layout">
        <aside className="sp-sidebar">
          <div className="sp-sidebar-heading">SETTINGS</div>

          <nav className="sp-navigation" aria-label="Settings navigation">
            {navigation.map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                className={`sp-nav-item ${active === id ? "sp-active" : ""}`}
                onClick={() => setActive(id)}
                aria-current={active === id ? "page" : undefined}
              >
                <Icon size={18} />
                <span>{label}</span>
                {active === id && <ChevronRight size={16} />}
              </button>
            ))}
          </nav>

          <div className="sp-sidebar-footer">
            <div className="sp-footer-icon">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong>Your workspace, your control</strong>
              <p>Keep API credentials private and out of source control.</p>
            </div>
          </div>
        </aside>

        <main className="sp-content">
          <div className="sp-content-heading">
            <div>
              <div className="sp-breadcrumb">Settings / {navigation.find((item) => item.id === active)?.label}</div>
              <h2>{navigation.find((item) => item.id === active)?.label}</h2>
              <p>Manage your preferences and workspace behavior.</p>
            </div>
          </div>

          {renderContent()}

          <footer className="sp-content-footer">
            <span className="sp-local-note">
              <Check size={15} />
              Stored locally in this browser
            </span>

            <div className="sp-footer-buttons">
              <button
                type="button"
                className="sp-reset-button"
                onClick={reset}
              >
                <RotateCcw size={15} />
                Reset
              </button>
              <button
                type="button"
                className="sp-save-button sp-save-small"
                onClick={save}
              >
                <Save size={15} />
                Save changes
              </button>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default SettingsPage;
