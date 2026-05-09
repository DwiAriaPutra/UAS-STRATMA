// ================= UTIL =================
export function adjustedCost(edge, k) {
  return edge.cost - k * (1 - edge.utilization);
}

export function getEdge(graph, from, to) {
  return graph[from].find((edge) => edge.to === to);
}

export function reconstructPath(prev, start, end) {
  const path = [];
  let curr = end;

  while (curr) {
    path.unshift(curr);
    curr = prev[curr];
  }

  return path[0] === start ? path : [];
}

export function evaluatePath(graph, path, k, alpha) {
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

// ================= DIJKSTRA LATENCY ONLY =================
export function dijkstraLatency(graph, start) {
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
export function bellmanFordCost(graph, start, k) {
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
export function hybridRouting(graph, start, end, alpha, k) {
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
