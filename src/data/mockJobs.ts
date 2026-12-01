export type JobState = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";

export interface ClusterJob {
  id: number;
  name: string;
  user: string;
  partition: string;
  state: JobState;
  runtime: number;
  timeLimit: number;
  nodes: number;
  cpus: number;
  memoryGB: number;
  nodeList: string[];
}

const users = [
  "researcher",
  "student01",
  "scientist",
  "ml-engineer",
  "admin",
  "bio-user",
];

const jobNames = [
  "python-simulation",
  "gpu-training",
  "molecular-dynamics",
  "climate-model",
  "data-analysis",
  "mpi-benchmark",
  "genomics-pipeline",
  "fluid-simulation",
];

const partitions = ["compute", "gpu", "high-memory"];

export const jobs: ClusterJob[] = Array.from(
  { length: 25 },
  (_, index) => {
    const state: JobState =
      index % 7 === 0
        ? "PENDING"
        : index % 11 === 0
          ? "COMPLETED"
          : "RUNNING";

    return {
      id: 284500 + index,
      name: jobNames[index % jobNames.length]!,
      user: users[index % users.length]!,
      partition: partitions[index % partitions.length]!,
      state,
      runtime: state === "RUNNING" ? Math.floor(Math.random() * 3600) : 0,
      timeLimit: 7200,
      nodes: index % 5 === 0 ? 4 : 1,
      cpus: index % 5 === 0 ? 128 : 32,
      memoryGB: index % 5 === 0 ? 512 : 128,
      nodeList:
        state === "RUNNING"
          ? [`node${String((index % 128) + 1).padStart(3, "0")}`]
          : [],
    };
  }
);