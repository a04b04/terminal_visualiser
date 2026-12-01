export type NodeState = "IDLE" | "ALLOCATED" | "DOWN";

export interface ClusterNode {
  id: number;
  name: string;
  rack: number;
  state: NodeState;
  cpus: number;
  memoryGB: number;
  cpuUsage: number;
  memoryUsage: number;
}

export const nodes: ClusterNode[] = Array.from(
  { length: 128 },
  (_, index) => {
    const state: NodeState =
      index % 23 === 0
        ? "DOWN"
        : index % 3 === 0
          ? "IDLE"
          : "ALLOCATED";

    return {
      id: index,
      name: `node${String(index + 1).padStart(3, "0")}`,
      rack: Math.floor(index / 16) + 1,
      state,
      cpus: 64,
      memoryGB: 256,
      cpuUsage:
        state === "ALLOCATED"
          ? Math.floor(Math.random() * 40) + 55
          : 0,
      memoryUsage:
        state === "ALLOCATED"
          ? Math.floor(Math.random() * 50) + 30
          : 0,
    };
  }
);
