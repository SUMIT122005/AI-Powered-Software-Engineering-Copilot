const STORAGE_KEY = "se_copilot_dashboard_metrics";

const DEFAULT_METRICS = {
  projects: 0,
  issuesFound: 0,
  securityIssues: 0,
  testsGenerated: 0,
};


// ============================================================
// GET METRICS
// ============================================================

export function getDashboardMetrics() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return { ...DEFAULT_METRICS };
    }

    const parsed = JSON.parse(stored);

    return {
      ...DEFAULT_METRICS,
      ...parsed,
    };
  } catch (error) {
    console.error(
      "Error reading dashboard metrics:",
      error
    );

    return { ...DEFAULT_METRICS };
  }
}


// ============================================================
// SAVE METRICS
// ============================================================

function saveMetrics(metrics) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(metrics)
    );

    window.dispatchEvent(
      new CustomEvent("dashboardMetricsUpdated", {
        detail: metrics,
      })
    );
  } catch (error) {
    console.error(
      "Error saving dashboard metrics:",
      error
    );
  }
}


// ============================================================
// PROJECTS
// ============================================================

export function setProjects(value) {
  const metrics = getDashboardMetrics();

  metrics.projects = Math.max(
    0,
    Number(value) || 0
  );

  saveMetrics(metrics);

  return metrics;
}

export function incrementProjects(amount = 1) {
  const metrics = getDashboardMetrics();

  metrics.projects += Math.max(
    0,
    Number(amount) || 0
  );

  saveMetrics(metrics);

  return metrics;
}


// ============================================================
// ISSUES
// ============================================================

export function setIssuesFound(value) {
  const metrics = getDashboardMetrics();

  metrics.issuesFound = Math.max(
    0,
    Number(value) || 0
  );

  saveMetrics(metrics);

  return metrics;
}

export function addIssuesFound(amount = 1) {
  const metrics = getDashboardMetrics();

  metrics.issuesFound += Math.max(
    0,
    Number(amount) || 0
  );

  saveMetrics(metrics);

  return metrics;
}


// ============================================================
// SECURITY
// ============================================================

export function setSecurityIssues(value) {
  const metrics = getDashboardMetrics();

  metrics.securityIssues = Math.max(
    0,
    Number(value) || 0
  );

  saveMetrics(metrics);

  return metrics;
}

export function addSecurityIssues(amount = 1) {
  const metrics = getDashboardMetrics();

  metrics.securityIssues += Math.max(
    0,
    Number(amount) || 0
  );

  saveMetrics(metrics);

  return metrics;
}


// ============================================================
// TESTS
// ============================================================

export function setTestsGenerated(value) {
  const metrics = getDashboardMetrics();

  metrics.testsGenerated = Math.max(
    0,
    Number(value) || 0
  );

  saveMetrics(metrics);

  return metrics;
}

export function addTestsGenerated(amount = 1) {
  const metrics = getDashboardMetrics();

  metrics.testsGenerated += Math.max(
    0,
    Number(amount) || 0
  );

  saveMetrics(metrics);

  return metrics;
}


// ============================================================
// UPDATE MULTIPLE METRICS
// ============================================================

export function updateDashboardMetrics(updates = {}) {
  const current = getDashboardMetrics();

  const metrics = {
    ...current,
  };

  if (
    Object.prototype.hasOwnProperty.call(
      updates,
      "projects"
    )
  ) {
    metrics.projects = Math.max(
      0,
      Number(updates.projects) || 0
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(
      updates,
      "issuesFound"
    )
  ) {
    metrics.issuesFound = Math.max(
      0,
      Number(updates.issuesFound) || 0
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(
      updates,
      "securityIssues"
    )
  ) {
    metrics.securityIssues = Math.max(
      0,
      Number(updates.securityIssues) || 0
    );
  }

  if (
    Object.prototype.hasOwnProperty.call(
      updates,
      "testsGenerated"
    )
  ) {
    metrics.testsGenerated = Math.max(
      0,
      Number(updates.testsGenerated) || 0
    );
  }

  saveMetrics(metrics);

  return metrics;
}


// ============================================================
// RESET
// ============================================================

export function resetDashboardMetrics() {
  const metrics = {
    ...DEFAULT_METRICS,
  };

  saveMetrics(metrics);

  return metrics;
}


// ============================================================
// DEFAULT EXPORT
// ============================================================

export default {
  getDashboardMetrics,
  setProjects,
  incrementProjects,
  setIssuesFound,
  addIssuesFound,
  setSecurityIssues,
  addSecurityIssues,
  setTestsGenerated,
  addTestsGenerated,
  updateDashboardMetrics,
  resetDashboardMetrics,
};

