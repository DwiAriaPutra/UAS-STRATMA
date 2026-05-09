const graph = {
  A: [
    { to: "B", latency: 2, cost: 4, utilization: 0.9 },
    { to: "C", latency: 5, cost: 2, utilization: 0.05 },
    { to: "D", latency: 3, cost: 3, utilization: 0.8 },
  ],

  B: [
    { to: "E", latency: 2, cost: 5, utilization: 0.95 },
    { to: "F", latency: 4, cost: 2, utilization: 0.85 },
  ],

  C: [
    { to: "F", latency: 2, cost: 3, utilization: 0.3 },
    { to: "G", latency: 6, cost: 1, utilization: 0.02 },
  ],

  D: [
    { to: "G", latency: 3, cost: 4, utilization: 0.9 },
    { to: "H", latency: 5, cost: 2, utilization: 0.2 },
  ],

  E: [{ to: "I", latency: 3, cost: 3, utilization: 0.7 }],

  F: [
    { to: "I", latency: 2, cost: 2, utilization: 0.9 },
    { to: "J", latency: 4, cost: 3, utilization: 0.8 },
  ],

  G: [
    { to: "J", latency: 3, cost: 4, utilization: 0.9 },
    { to: "K", latency: 5, cost: 1, utilization: 0.01 },
  ],

  H: [{ to: "K", latency: 2, cost: 3, utilization: 0.5 }],

  I: [{ to: "L", latency: 3, cost: 2, utilization: 0.4 }],

  J: [
    { to: "L", latency: 2, cost: 3, utilization: 0.7 },
    { to: "M", latency: 5, cost: 2, utilization: 0.1 },
  ],

  K: [{ to: "M", latency: 4, cost: 2, utilization: 0.2 }],

  L: [{ to: "N", latency: 3, cost: 3, utilization: 0.6 }],

  M: [
    { to: "N", latency: 2, cost: 2, utilization: 0.3 },
    { to: "O", latency: 6, cost: 1, utilization: 0.02 },
  ],

  N: [{ to: "P", latency: 3, cost: 2, utilization: 0.7 }],

  O: [{ to: "P", latency: 2, cost: 3, utilization: 0.4 }],

  P: [{ to: "Q", latency: 4, cost: 2, utilization: 0.8 }],

  Q: [
    { to: "R", latency: 3, cost: 2, utilization: 0.3 },
    { to: "S", latency: 5, cost: 1, utilization: 0.05 },
  ],

  R: [{ to: "T", latency: 2, cost: 3, utilization: 0.6 }],

  S: [{ to: "T", latency: 3, cost: 2, utilization: 0.2 }],

  T: [{ to: "U", latency: 4, cost: 3, utilization: 0.7 }],

  U: [{ to: "V", latency: 2, cost: 2, utilization: 0.3 }],

  V: [{ to: "W", latency: 3, cost: 3, utilization: 0.6 }],

  W: [{ to: "X", latency: 2, cost: 2, utilization: 0.4 }],

  X: [{ to: "Y", latency: 3, cost: 3, utilization: 0.7 }],

  Y: [{ to: "Z", latency: 2, cost: 2, utilization: 0.3 }],

  Z: [],
};

module.exports = graph;
