const readline = require("readline");
const graph = require("./dataset.js");

// ================= CONFIG =================
const DEFAULT_K = 8;

// ================= UTIL =================
function adjustedCost(edge, k) {
  return edge.cost - k * (1 - edge.utilization);
}

function getEdge(graph, from, to) {
  return graph[from].find((edge) => edge.to === to);
}

function reconstructPath(prev, start, end) {
  const path = [];
  let curr = end;

  while (curr) {
    path.unshift(curr);
    curr = prev[curr];
  }

  return path[0] === start ? path : [];
}

function evaluatePath(graph, path, k, alpha) {
  let totalLatency = 0;
  let totalAdjustedCost = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const edge = getEdge(graph, path[i], path[i + 1]);

    totalLatency += edge.latency;
    totalAdjustedCost += adjustedCost(edge, k);
  }

  const score = alpha * totalLatency + (1 - alpha) * totalAdjustedCost;

  return {
    path,
    totalLatency,
    totalAdjustedCost,
    score,
  };
}

// ================= DEBUG =================
function debugWeights(graph, k) {
  console.log("\n=== DEBUG ADJUSTED COST EDGE ===");

  for (const u in graph) {
    for (const edge of graph[u]) {
      const cPrime = adjustedCost(edge, k);

      console.log(
        `${u} -> ${edge.to} | Latency=${edge.latency}, BaseCost=${
          edge.cost
        }, Utilization=${edge.utilization} | AdjustedCost=${cPrime.toFixed(2)}`
      );
    }
  }
}

// ================= DIJKSTRA LATENCY ONLY =================
function dijkstraLatency(graph, start) {
  const dist = {};
  const prev = {};
  const visited = new Set();

  for (const node of Object.keys(graph)) {
    dist[node] = Infinity;
  }

  dist[start] = 0;

  while (true) {
    let u = null;
    let min = Infinity;

    for (const node in dist) {
      if (!visited.has(node) && dist[node] < min) {
        min = dist[node];
        u = node;
      }
    }

    if (u === null) break;

    visited.add(u);

    for (const edge of graph[u]) {
      const weight = edge.latency;
      const alt = dist[u] + weight;

      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = u;
      }
    }
  }

  return { dist, prev };
}

// ================= BELLMAN-FORD COST ONLY =================
function bellmanFordCost(graph, start, k) {
  const dist = {};
  const prev = {};
  const nodes = Object.keys(graph);

  for (const node of nodes) {
    dist[node] = Infinity;
  }

  dist[start] = 0;

  for (let i = 0; i < nodes.length - 1; i++) {
    for (const u of nodes) {
      for (const edge of graph[u]) {
        const weight = adjustedCost(edge, k);

        if (dist[u] !== Infinity && dist[u] + weight < dist[edge.to]) {
          dist[edge.to] = dist[u] + weight;
          prev[edge.to] = u;
        }
      }
    }
  }

  for (const u of nodes) {
    for (const edge of graph[u]) {
      const weight = adjustedCost(edge, k);

      if (dist[u] !== Infinity && dist[u] + weight < dist[edge.to]) {
        throw new Error("Negative cycle terdeteksi. Routing tidak valid.");
      }
    }
  }

  return { dist, prev };
}

// ================= HYBRID DECISION LAYER =================
function hybridRouting(graph, start, end, alpha, k) {
  const latencyResult = dijkstraLatency(graph, start);
  const costResult = bellmanFordCost(graph, start, k);

  const latencyPath = reconstructPath(latencyResult.prev, start, end);
  const costPath = reconstructPath(costResult.prev, start, end);

  const candidates = [];

  if (latencyPath.length > 0) {
    candidates.push({
      source: "Dijkstra - Latency Optimization",
      ...evaluatePath(graph, latencyPath, k, alpha),
    });
  }

  if (costPath.length > 0) {
    candidates.push({
      source: "Bellman-Ford - Cost Optimization",
      ...evaluatePath(graph, costPath, k, alpha),
    });
  }

  if (candidates.length === 0) {
    return null;
  }

  candidates.sort((a, b) => a.score - b.score);

  return {
    bestPath: candidates[0],
    candidates,
  };
}

// ================= OUTPUT =================
function printSinglePathResult(title, result, start, end, k, alpha) {
  const path = reconstructPath(result.prev, start, end);

  if (path.length === 0) {
    console.log("\nTidak ada jalur ditemukan.");
    return;
  }

  const evaluation = evaluatePath(graph, path, k, alpha);

  console.log(`\n=== ${title} ===`);
  console.log("Path:", evaluation.path.join(" -> "));
  console.log("Total Latency:", evaluation.totalLatency);
  console.log("Total Adjusted Cost:", evaluation.totalAdjustedCost.toFixed(2));
  console.log("Score:", evaluation.score.toFixed(2));
}

function printHybridResult(result) {
  if (!result) {
    console.log("\nTidak ada jalur ditemukan.");
    return;
  }

  console.log("\n=== HASIL HYBRID ROUTING ===");
  console.log("Best Source:", result.bestPath.source);
  console.log("Best Path:", result.bestPath.path.join(" -> "));
  console.log("Total Latency:", result.bestPath.totalLatency);
  console.log(
    "Total Adjusted Cost:",
    result.bestPath.totalAdjustedCost.toFixed(2)
  );
  console.log("Final Score:", result.bestPath.score.toFixed(2));

  console.log("\n=== KANDIDAT PATH ===");

  result.candidates.forEach((candidate, index) => {
    console.log(`\nCandidate ${index + 1}`);
    console.log("Source:", candidate.source);
    console.log("Path:", candidate.path.join(" -> "));
    console.log("Latency:", candidate.totalLatency);
    console.log("Adjusted Cost:", candidate.totalAdjustedCost.toFixed(2));
    console.log("Score:", candidate.score.toFixed(2));
  });
}

// ================= MENU =================
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function menu() {
  console.log("\n=== NETWORK-AWARE ROUTING SIMULATOR ===");
  console.log("1. Dijkstra Only - Latency Optimization");
  console.log("2. Bellman-Ford Only - Cost Optimization");
  console.log("3. Hybrid Routing - Balanced α = 0.5");
  console.log("4. Hybrid Routing - Cost Priority α = 0.2");
  console.log("5. Hybrid Routing - Latency Priority α = 0.8");
  console.log("6. Debug Adjusted Cost");
  console.log("0. Exit");

  rl.question("Pilih metode: ", (choice) => {
    if (choice === "0") {
      rl.close();
      return;
    }

    if (choice === "6") {
      debugWeights(graph, DEFAULT_K);
      return menu();
    }

    rl.question("Node awal: ", (start) => {
      rl.question("Node tujuan: ", (end) => {
        const k = DEFAULT_K;

        try {
          if (choice === "1") {
            const alpha = 1.0;
            const result = dijkstraLatency(graph, start);
            printSinglePathResult(
              "DIJKSTRA - LATENCY OPTIMIZATION",
              result,
              start,
              end,
              k,
              alpha
            );
          } else if (choice === "2") {
            const alpha = 0.0;
            const result = bellmanFordCost(graph, start, k);
            printSinglePathResult(
              "BELLMAN-FORD - COST OPTIMIZATION",
              result,
              start,
              end,
              k,
              alpha
            );
          } else if (choice === "3") {
            const alpha = 0.5;
            const result = hybridRouting(graph, start, end, alpha, k);
            printHybridResult(result);
          } else if (choice === "4") {
            const alpha = 0.2;
            const result = hybridRouting(graph, start, end, alpha, k);
            printHybridResult(result);
          } else if (choice === "5") {
            const alpha = 0.8;
            const result = hybridRouting(graph, start, end, alpha, k);
            printHybridResult(result);
          } else {
            console.log("Pilihan tidak valid.");
          }
        } catch (error) {
          console.log("\nERROR:", error.message);
        }

        menu();
      });
    });
  });
}

menu();
