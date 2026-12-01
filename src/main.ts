import {
  createCliRenderer,
  BoxRenderable,
  TextRenderable,
} from "@opentui/core";

import { nodes, type ClusterNode } from "./data/mockCluster";
import { jobs } from "./data/mockJobs";

const renderer = await createCliRenderer({
  exitOnCtrlC: true,
});

type Screen = "dashboard" | "nodes" | "jobs";

let currentScreen: Screen = "dashboard";
let selectedNode = 0;
let selectedJob = 0;

const COLORS = {
  background: "#0B1120",
  panel: "#111827",
  border: "#374151",
  text: "#E5E7EB",
  muted: "#9CA3AF",
  purple: "#A78BFA",
  green: "#4ADE80",
  yellow: "#FBBF24",
  red: "#F87171",
  cyan: "#67E8F9",
};

// MAIN APPLICATION
const app = new BoxRenderable(renderer, {
  id: "app",
  width: "100%",
  height: "100%",
  flexDirection: "column",
  backgroundColor: COLORS.background,
  padding: 1,
  gap: 1,
});

renderer.root.add(app);

// HEADER
const header = new BoxRenderable(renderer, {
  id: "header",
  width: "100%",
  height: 3,
  border: true,
  borderColor: COLORS.purple,
  backgroundColor: COLORS.panel,
  paddingLeft: 2,
});

const headerText = new TextRenderable(renderer, {
  id: "header-text",
  content:
    "◆ ALCES HPC COMMAND CENTRE                         ● SIMULATION ONLINE",
  fg: COLORS.purple,
});

header.add(headerText);
app.add(header);

// MAIN CONTENT AREA
const main = new BoxRenderable(renderer, {
  id: "main",
  width: "100%",
  flexGrow: 1,
  flexDirection: "row",
  gap: 1,
});

app.add(main);

// LEFT PANEL
const leftPanel = new BoxRenderable(renderer, {
  id: "left-panel",
  width: "65%",
  height: "100%",
  border: true,
  borderColor: COLORS.border,
  backgroundColor: COLORS.panel,
  padding: 1,
});

const leftContent = new TextRenderable(renderer, {
  id: "left-content",
  content: "",
  fg: COLORS.text,
});

leftPanel.add(leftContent);
main.add(leftPanel);

// RIGHT PANEL
const rightPanel = new BoxRenderable(renderer, {
  id: "right-panel",
  flexGrow: 1,
  height: "100%",
  border: true,
  borderColor: COLORS.border,
  backgroundColor: COLORS.panel,
  padding: 1,
});

const rightContent = new TextRenderable(renderer, {
  id: "right-content",
  content: "",
  fg: COLORS.text,
});

rightPanel.add(rightContent);
main.add(rightPanel);

// FOOTER
const footer = new BoxRenderable(renderer, {
  id: "footer",
  width: "100%",
  height: 3,
  border: true,
  borderColor: COLORS.purple,
  backgroundColor: COLORS.panel,
  paddingLeft: 2,
});

const footerText = new TextRenderable(renderer, {
  id: "footer-text",
  content:
    "[1] Dashboard    [2] Nodes    [3] Jobs    [↑/↓] Navigate    [Q] Quit",
  fg: COLORS.muted,
});

footer.add(footerText);
app.add(footer);

// HELPERS
function progressBar(percent: number, width = 25): string {
  const safePercent = Math.max(0, Math.min(100, percent));
  const filled = Math.round((safePercent / 100) * width);

  return "█".repeat(filled) + "░".repeat(width - filled);
}

function averageUsage(key: "cpuUsage" | "memoryUsage"): number {
  if (nodes.length === 0) {
    return 0;
  }

  return Math.round(
    nodes.reduce((sum, node) => sum + node[key], 0) / nodes.length
  );
}

function countNodes(state: ClusterNode["state"]): number {
  return nodes.filter((node) => node.state === state).length;
}

function formatRuntime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// DASHBOARD
function renderDashboard() {
  const allocated = countNodes("ALLOCATED");
  const idle = countNodes("IDLE");
  const down = countNodes("DOWN");

  const cpu = averageUsage("cpuUsage");
  const memory = averageUsage("memoryUsage");

  const runningJobs = jobs.filter(
    (job) => job.state === "RUNNING"
  ).length;

  const pendingJobs = jobs.filter(
    (job) => job.state === "PENDING"
  ).length;

  const completedJobs = jobs.filter(
    (job) => job.state === "COMPLETED"
  ).length;

  leftContent.content = `
CLUSTER OVERVIEW
────────────────────────────────────────────────

Total Nodes:       ${nodes.length}
Allocated Nodes:   ${allocated}
Idle Nodes:        ${idle}
Down Nodes:        ${down}

JOB OVERVIEW
────────────────────────────────────────────────

Running Jobs:      ${runningJobs}
Pending Jobs:      ${pendingJobs}
Completed Jobs:    ${completedJobs}

RESOURCE UTILISATION
────────────────────────────────────────────────

CPU      ${progressBar(cpu)}  ${cpu}%

Memory   ${progressBar(memory)}  ${memory}%

CLUSTER CAPACITY
────────────────────────────────────────────────

Total CPU Cores:   ${nodes.reduce((sum, n) => sum + n.cpus, 0)}
Total Memory:      ${nodes.reduce((sum, n) => sum + n.memoryGB, 0)} GB

SYSTEM STATUS
────────────────────────────────────────────────

● Scheduler:       ONLINE
● Compute Nodes:   ${nodes.length - down} AVAILABLE
● Monitoring:      ACTIVE
`;

  rightContent.content = `
CLUSTER ACTIVITY
────────────────────────────

● Cluster simulation active

● ${allocated} allocated nodes

● ${idle} idle nodes

● ${down} unavailable nodes

● ${runningJobs} running jobs


QUICK ACTIONS
────────────────────────────

[1] View Dashboard

[2] Explore Nodes

[3] View Slurm Jobs


SIMULATION
────────────────────────────

Mode:       DEMONSTRATION
Update:     Every 2 seconds
Connection: LOCAL

No live cluster connection.
`;
}

// NODE MATRIX
function renderNodes() {
  let matrix = "INTERACTIVE NODE MATRIX\n\n";

  for (let rack = 1; rack <= 8; rack++) {
    matrix += `RACK ${String(rack).padStart(2, "0")}   `;

    const rackNodes = nodes.filter(
      (node) => node.rack === rack
    );

    for (const node of rackNodes) {
      const symbol =
        node.state === "DOWN"
          ? "✕"
          : node.state === "ALLOCATED"
            ? "■"
            : "□";

      matrix +=
        node.id === selectedNode
          ? `[${symbol}]`
          : ` ${symbol} `;
    }

    matrix += "\n\n";
  }

  matrix += `
────────────────────────────────────────────────

LEGEND

□ IDLE
■ ALLOCATED
✕ DOWN

Use ←/→ to select a node.
Use ↑/↓ to change racks.
`;

  leftContent.content = matrix;

  const node = nodes[selectedNode];

  if (!node) {
    rightContent.content = "No node selected.";
    return;
  }

  rightContent.content = `
SELECTED NODE
────────────────────────────

Name:       ${node.name}
Rack:       ${node.rack}
State:      ${node.state}

HARDWARE
────────────────────────────

CPU Cores:  ${node.cpus}
Memory:     ${node.memoryGB} GB

UTILISATION
────────────────────────────

CPU
${progressBar(node.cpuUsage, 20)}
${node.cpuUsage}%

Memory
${progressBar(node.memoryUsage, 20)}
${node.memoryUsage}%


NODE INFORMATION
────────────────────────────

Partition:  compute
Scheduler:  Slurm
Status:     ${node.state}

SIMULATION DATA
`;
}

// JOBS SCREEN
function renderJobs() {
  let table = `
SLURM JOB QUEUE
────────────────────────────────────────────────────────────────────────────

JOB ID     USER           NAME                  STATE       RUNTIME
────────────────────────────────────────────────────────────────────────────
`;

  jobs.forEach((job, index) => {
    const selected = index === selectedJob ? "▶" : " ";

    table +=
      `${selected} ` +
      `${String(job.id).padEnd(10)} ` +
      `${job.user.padEnd(14)} ` +
      `${job.name.padEnd(21)} ` +
      `${job.state.padEnd(11)} ` +
      `${formatRuntime(job.runtime)}\n`;
  });

  leftContent.content = table;

  const job = jobs[selectedJob];

  if (!job) {
    rightContent.content = "No job selected.";
    return;
  }

  rightContent.content = `
SELECTED JOB
────────────────────────────────

Job ID:       ${job.id}
Name:         ${job.name}
User:         ${job.user}
State:        ${job.state}
Partition:    ${job.partition}

RESOURCE ALLOCATION
────────────────────────────────

Nodes:        ${job.nodes}
CPUs:         ${job.cpus}
Memory:       ${job.memoryGB} GB
Time Limit:   ${formatRuntime(job.timeLimit)}

EXECUTION
────────────────────────────────

Runtime:      ${formatRuntime(job.runtime)}
Node List:    ${job.nodeList.join(", ") || "Not allocated"}

SIMULATION
────────────────────────────────

Job information is simulated.

Use ↑/↓ to select a job.
`;
}

// SCREEN RENDERING
function render() {
  if (currentScreen === "dashboard") {
    renderDashboard();
  } else if (currentScreen === "nodes") {
    renderNodes();
  } else {
    renderJobs();
  }
}

// KEYBOARD CONTROLS
renderer.keyInput.on("keypress", (key) => {
  if (key.name === "q") {
    clearInterval(interval);
    renderer.destroy();
    process.exit(0);
  }

  if (key.name === "1") {
    currentScreen = "dashboard";
  }

  if (key.name === "2") {
    currentScreen = "nodes";
  }

  if (key.name === "3") {
    currentScreen = "jobs";
  }

  // Node navigation
  if (currentScreen === "nodes") {
    if (key.name === "right") {
      selectedNode = Math.min(nodes.length - 1, selectedNode + 1);
    }

    if (key.name === "left") {
      selectedNode = Math.max(0, selectedNode - 1);
    }

    if (key.name === "down") {
      selectedNode = Math.min(
        nodes.length - 1,
        selectedNode + 16
      );
    }

    if (key.name === "up") {
      selectedNode = Math.max(0, selectedNode - 16);
    }
  }

  // Job navigation
  if (currentScreen === "jobs") {
    if (key.name === "down") {
      selectedJob = Math.min(
        jobs.length - 1,
        selectedJob + 1
      );
    }

    if (key.name === "up") {
      selectedJob = Math.max(0, selectedJob - 1);
    }
  }

  render();
});

// SIMULATION LOOP
const interval = setInterval(() => {
  // Update node utilisation
  for (const node of nodes) {
    if (node.state === "ALLOCATED") {
      node.cpuUsage = Math.max(
        20,
        Math.min(
          100,
          node.cpuUsage + Math.round(Math.random() * 10 - 5)
        )
      );

      node.memoryUsage = Math.max(
        10,
        Math.min(
          100,
          node.memoryUsage + Math.round(Math.random() * 6 - 3)
        )
      );
    }
  }

  // Update simulated jobs
  for (const job of jobs) {
    if (job.state === "RUNNING") {
      job.runtime += 2;

      if (job.runtime >= job.timeLimit) {
        job.state = "COMPLETED";
        job.nodeList = [];
      }
    }

    if (
      job.state === "PENDING" &&
      Math.random() < 0.03
    ) {
      job.state = "RUNNING";
      job.runtime = 0;

      job.nodeList = [
        `node${String(
          Math.floor(Math.random() * nodes.length) + 1
        ).padStart(3, "0")}`,
      ];
    }
  }

  render();
}, 2000);

// START
render();
renderer.start();