import React, { useState, useMemo, useRef, useEffect } from "react";
import { graph } from "./logic/dataset";
import {
  dijkstraLatency,
  bellmanFordCost,
  hybridRouting,
  reconstructPath,
  evaluatePath,
} from "./logic/routing";
import {
  Network,
  Settings2,
  Route,
  Info,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  BarChart3,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import NetworkGraph from "./components/NetworkGraph";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const DEFAULT_K = 8;

function App() {
  const [startNode, setStartNode] = useState("A");
  const [endNode, setEndNode] = useState("Z");
  const [strategy, setStrategy] = useState("hybrid-balanced");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  const resultRef = useRef(null);

  const nodes = useMemo(() => Object.keys(graph).sort(), []);

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 640px)");
    const updateIsMobile = () => setIsMobile(mediaQuery.matches);

    updateIsMobile();
    mediaQuery.addEventListener("change", updateIsMobile);

    return () => mediaQuery.removeEventListener("change", updateIsMobile);
  }, []);

  const handleCalculate = (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    try {
      let calculationResult = null;
      const k = DEFAULT_K;

      if (strategy === "latency") {
        const res = dijkstraLatency(graph, startNode);
        const path = reconstructPath(res.prev, startNode, endNode);
        if (path.length > 0) {
          const candidate = {
            source: "Dijkstra - Latency Optimization",
            ...evaluatePath(graph, path, k, 1.0),
          };
          calculationResult = {
            type: "single",
            title: "Latency Optimization (Dijkstra)",
            bestPath: candidate,
            candidates: [candidate],
          };
        }
      } else if (strategy === "cost") {
        const res = bellmanFordCost(graph, startNode, k);
        const path = reconstructPath(res.prev, startNode, endNode);
        if (path.length > 0) {
          const candidate = {
            source: "Bellman-Ford - Cost Optimization",
            ...evaluatePath(graph, path, k, 0.0),
          };
          calculationResult = {
            type: "single",
            title: "Cost Optimization (Bellman-Ford)",
            bestPath: candidate,
            candidates: [candidate],
          };
        }
      } else {
        let alpha = 0.5;
        let title = "Hybrid Optimization";

        if (strategy === "hybrid-cost") {
          alpha = 0.2;
          title = "Hybrid Optimization (Cost Priority)";
        } else if (strategy === "hybrid-latency") {
          alpha = 0.8;
          title = "Hybrid Optimization (Latency Priority)";
        } else {
          alpha = 0.5;
          title = "Hybrid Optimization (Balanced)";
        }

        const res = hybridRouting(graph, startNode, endNode, alpha, k);
        if (res) {
          calculationResult = {
            type: "hybrid",
            ...res,
            title: title,
          };
        }
      }

      if (!calculationResult) {
        setError("Tidak ada jalur yang ditemukan antara node tersebut.");
      } else {
        setResult(calculationResult);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const chartData = useMemo(() => {
    if (!result || !result.candidates) return null;

    return {
      labels: result.candidates.map((candidate) => {
        if (!isMobile) return candidate.source;

        if (candidate.source.includes("Dijkstra")) return ["Dijkstra", "Latency"];
        if (candidate.source.includes("Bellman-Ford")) return ["Bellman-Ford", "Cost"];
        if (candidate.source.includes("Hybrid")) return ["Hybrid", "Balanced"];

        return candidate.source;
      }),
      datasets: [
        {
          label: isMobile ? "Latency" : "Total Latency",
          data: result.candidates.map((c) => c.totalLatency),
          backgroundColor: "rgba(54, 162, 235, 0.6)",
        },
        {
          label: isMobile ? "Cost" : "Adjusted Cost",
          data: result.candidates.map((c) => c.totalAdjustedCost),
          backgroundColor: "rgba(255, 99, 132, 0.6)",
        },
        {
          label: "Final Score",
          data: result.candidates.map((c) => c.score),
          backgroundColor: "rgba(75, 192, 192, 0.6)",
        },
      ],
    };
  }, [isMobile, result]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap sticky top-0 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Network className="text-white w-6 h-6" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight leading-tight">
            Network Routing <span className="text-indigo-600">Simulator</span>
          </h1>
        </div>
        <div className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-widest bg-slate-100 px-2 sm:px-3 py-1 rounded-full">
          v1.0.0 Stable
        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Sidebar: Controls & Dataset */}
        <div className="lg:col-span-4 space-y-6">
          {/* Controls */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-indigo-600" />
              <h2 className="font-semibold text-slate-700 text-sm">
                Configuration
              </h2>
            </div>
            <form onSubmit={handleCalculate} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
                    Start Node
                  </label>
                  <select
                    value={startNode}
                    onChange={(e) => setStartNode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  >
                    {nodes.map((node) => (
                      <option key={node} value={node}>
                        {node}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
                    End Node
                  </label>
                  <select
                    value={endNode}
                    onChange={(e) => setEndNode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  >
                    {nodes.map((node) => (
                      <option key={node} value={node}>
                        {node}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">
                  Routing Strategy
                </label>
                <select
                  value={strategy}
                  onChange={(e) => setStrategy(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                >
                  <option value="latency">
                    Dijkstra (Latency Optimization)
                  </option>
                  <option value="cost">Bellman-Ford (Cost Optimization)</option>
                  <option value="hybrid-balanced">
                    Hybrid (Balanced α=0.5)
                  </option>
                  <option value="hybrid-cost">
                    Hybrid (Cost Priority α=0.2)
                  </option>
                  <option value="hybrid-latency">
                    Hybrid (Latency Priority α=0.8)
                  </option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-md shadow-indigo-200 transition-all flex items-center justify-center gap-2 mt-2"
              >
                <Route className="w-4 h-4" />
                Calculate Path
              </button>
            </form>
          </section>

          {/* Network Graph Visualization */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2">
              <Network className="w-4 h-4 text-indigo-600" />
              <h2 className="font-semibold text-slate-700 text-sm">
                Network Topology
              </h2>
            </div>
            <div className="h-[320px] sm:h-[400px]">
              <NetworkGraph highlightPath={result?.bestPath?.path || []} />
            </div>
          </section>

          {/* Dataset Table */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col max-h-[500px]">
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2">
              <Info className="w-4 h-4 text-indigo-600" />
              <h2 className="font-semibold text-slate-700 text-sm">
                Network Dataset
              </h2>
            </div>
            <div className="overflow-auto flex-1">
              <table className="w-full min-w-[360px] sm:min-w-0 text-left text-xs">
                <thead className="sticky top-0 bg-white border-b border-slate-100">
                  <tr className="text-slate-400 font-medium">
                    <th className="px-5 py-3">Edge</th>
                    <th className="px-5 py-3 text-center">Lat</th>
                    <th className="px-5 py-3 text-center">Cost</th>
                    <th className="px-5 py-3 text-center">Util</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {Object.entries(graph).map(([from, edges]) =>
                    edges.map((edge, i) => (
                      <tr
                        key={`${from}-${edge.to}-${i}`}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-5 py-3 font-medium text-slate-700">
                          {from} → {edge.to}
                        </td>
                        <td className="px-5 py-3 text-center text-slate-500">
                          {edge.latency}ms
                        </td>
                        <td className="px-5 py-3 text-center text-slate-500">
                          ${edge.cost}
                        </td>
                        <td className="px-5 py-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full ${
                              edge.utilization > 0.8
                                ? "bg-red-100 text-red-600"
                                : edge.utilization > 0.5
                                ? "bg-amber-100 text-amber-600"
                                : "bg-green-100 text-green-600"
                            }`}
                          >
                            {(edge.utilization * 100).toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Content: Results & Diagrams */}
        <div className="lg:col-span-8 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-start gap-3 text-red-700">
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-sm">Calculation Error</h3>
                <p className="text-sm opacity-90">{error}</p>
              </div>
            </div>
          )}

          {!result && !error && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 flex flex-col items-center justify-center text-center h-[420px] sm:h-[600px]">
              <div className="bg-indigo-50 p-5 sm:p-6 rounded-full mb-6">
                <Route className="w-10 h-10 sm:w-12 sm:h-12 text-indigo-600" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mb-2">Ready to Calculate</h3>
              <p className="text-slate-500 max-w-md">
                Select your source and destination nodes, choose a routing strategy, and click calculate to find the optimal path.
              </p>
            </div>
          )}

          {result && (
            <div
              ref={resultRef}
              className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500"
            >
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Total Latency
                  </p>
                  <p className="text-2xl font-bold text-slate-800">
                    {result.bestPath.totalLatency}{" "}
                    <span className="text-sm font-normal text-slate-400">
                      ms
                    </span>
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Adjusted Cost
                  </p>
                  <p className="text-2xl font-bold text-slate-800">
                    {result.bestPath.totalAdjustedCost.toFixed(2)}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-indigo-100 bg-indigo-50/30 shadow-sm shadow-indigo-50">
                  <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
                    Overall Score
                  </p>
                  <p className="text-2xl font-bold text-indigo-600">
                    {result.bestPath.score.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Path Visualization */}
              <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    <h2 className="font-semibold text-slate-700 text-sm">
                      Optimal Route
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                    {result.type === "hybrid"
                      ? result.bestPath.source
                      : result.title}
                  </span>
                </div>
                <div className="p-4 sm:p-8">
                  <div className="flex items-center flex-wrap gap-3">
                    {result.bestPath.path.map((node, i) => (
                      <React.Fragment key={node}>
                        <div
                          className={`
                          w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-bold text-base sm:text-lg
                          ${
                            i === 0 || i === result.bestPath.path.length - 1
                              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                              : "bg-slate-100 text-slate-600"
                          }
                        `}
                        >
                          {node}
                        </div>
                        {i < result.bestPath.path.length - 1 && (
                          <ArrowRight className="text-slate-300 w-5 h-5" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </section>

              {/* Result Diagram */}
              {chartData && (
                <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-600" />
                    <h2 className="font-semibold text-slate-700 text-sm">
                      {result.type === "hybrid"
                        ? "Strategy Comparison Score"
                        : "Selected Strategy Metrics"}
                    </h2>
                  </div>
                  <div className="p-3 sm:p-6 h-[320px] sm:h-[400px]">
                    <Bar
                      data={chartData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: {
                            position: "bottom",
                            labels: {
                              boxWidth: isMobile ? 10 : 40,
                              padding: isMobile ? 10 : 12,
                              font: {
                                size: isMobile ? 11 : 12,
                              },
                            },
                          },
                          title: { display: false },
                        },
                        scales: {
                          x: {
                            ticks: {
                              maxRotation: 0,
                              minRotation: 0,
                              font: {
                                size: isMobile ? 10 : 12,
                              },
                            },
                          },
                          y: {
                            beginAtZero: true,
                            ticks: {
                              font: {
                                size: isMobile ? 10 : 12,
                              },
                            },
                          },
                        },
                      }}
                    />
                  </div>
                </section>
              )}

              {/* Candidates Detail (Hybrid only) */}
              {result.type === "hybrid" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.candidates.map((candidate, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border transition-all ${
                        candidate === result.bestPath
                          ? "border-indigo-200 bg-indigo-50/20"
                          : "border-slate-100 bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <h4 className="text-sm font-bold text-slate-700 min-w-0">
                          {candidate.source}
                        </h4>
                        {candidate === result.bestPath && (
                          <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full font-bold uppercase shrink-0">
                            Best
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 text-xs text-slate-500">
                        <p className="break-words">
                          <span className="font-medium text-slate-400">
                            Path:
                          </span>{" "}
                          {candidate.path.join(" → ")}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-2">
                          <p>
                            <span className="font-medium text-slate-400">
                              Lat:
                            </span>{" "}
                            {candidate.totalLatency}
                          </p>
                          <p>
                            <span className="font-medium text-slate-400">
                              Cost:
                            </span>{" "}
                            {candidate.totalAdjustedCost.toFixed(2)}
                          </p>
                          <p className="font-bold text-indigo-600">
                            Score: {candidate.score.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 px-6 py-4 text-center text-slate-400 text-sm">
        Network Routing Simulator &copy; 2026 - Strategi Algoritma
      </footer>
    </div>
  );
}

export default App;
