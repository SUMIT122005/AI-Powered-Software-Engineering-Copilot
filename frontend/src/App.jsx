import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./Sidebar/Sidebar";
import Dashboard from "./Dashboard/Dashboard";

import WorkspacePage from "./pages/WorkspacePage";
import AnalysisPage from "./pages/AnalysisPage";
import BugDetectionPage from "./pages/BugDetectionPage";
import SecurityPage from "./pages/SecurityPage";
import TestGenerationPage from "./pages/TestGenerationPage";
import RepositoryPage from "./pages/RepositoryPage";
import DocumentationPage from "./pages/DocumentationPage";
import AssistantPage from "./pages/AssistantPage";

import SettingsPage from "./pages/SettingsPage";

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />

        <main className="main-content">
          <Routes>
            {/* Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Workspace */}
            <Route path="/workspace" element={<WorkspacePage />} />

            {/* Developer Tools */}
            <Route path="/analysis" element={<AnalysisPage />} />
            <Route path="/bugs" element={<BugDetectionPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/tests" element={<TestGenerationPage />} />

            {/* Intelligence */}
            <Route path="/repository" element={<RepositoryPage />} />
            <Route
              path="/documentation"
              element={<DocumentationPage />}
            />

            {/* AI Assistant */}
            <Route path="/assistant" element={<AssistantPage />} />

            <Route path="/settings" element={<SettingsPage />} />

            {/* Default */}
            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

            {/* Unknown routes */}
            <Route
              path="*"
              element={<Navigate to="/dashboard" replace />}
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;