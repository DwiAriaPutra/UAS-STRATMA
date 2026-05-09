import React, { useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { graph } from "../logic/dataset";

const NetworkGraph = ({ width, height, highlightPath = [] }) => {
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 320, height: 320 });

  const data = useMemo(() => {
    const nodes = Object.keys(graph).map((id) => ({ id, name: `Node ${id}` }));
    const links = [];

    Object.entries(graph).forEach(([from, edges]) => {
      edges.forEach((edge) => {
        links.push({
          source: from,
          target: edge.to,
          latency: edge.latency,
          cost: edge.cost,
          utilization: edge.utilization,
        });
      });
    });

    return { nodes, links };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateDimensions = () => {
      const rect = container.getBoundingClientRect();
      setDimensions({
        width: Math.max(280, Math.floor(rect.width)),
        height: Math.max(280, Math.floor(rect.height)),
      });
    };

    updateDimensions();

    const resizeObserver = new ResizeObserver(updateDimensions);
    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, []);

  const isLinkInPath = (link) => {
    if (!highlightPath || highlightPath.length < 2) return false;
    const sourceId = link.source.id || link.source;
    const targetId = link.target.id || link.target;

    for (let i = 0; i < highlightPath.length - 1; i++) {
      if (highlightPath[i] === sourceId && highlightPath[i + 1] === targetId) {
        return true;
      }
    }
    return false;
  };

  const isNodeInPath = (nodeId) => highlightPath.includes(nodeId);

  return (
    <div ref={containerRef} className="w-full h-full bg-white rounded-2xl overflow-hidden relative">
      <ForceGraph2D
        graphData={data}
        width={width || dimensions.width}
        height={height || dimensions.height}
        nodeLabel="id"
        linkDirectionalArrowLength={3.5}
        linkDirectionalArrowRelPos={1}
        linkCurvature={0.25}
        linkColor={(link) => (isLinkInPath(link) ? "#4f46e5" : "#cbd5e1")}
        linkWidth={(link) => (isLinkInPath(link) ? 4 : 1)}
        linkDirectionalParticles={(link) => (isLinkInPath(link) ? 4 : 0)}
        linkDirectionalParticleSpeed={0.01}
        linkLabel={(link) =>
          `From: ${link.source.id || link.source} → To: ${
            link.target.id || link.target
          }<br/>Latency: ${link.latency}ms<br/>Cost: $${link.cost}<br/>Util: ${(
            link.utilization * 100
          ).toFixed(0)}%`
        }
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = node.id;
          const fontSize = 12 / globalScale;
          ctx.font = `${fontSize}px Sans-Serif`;
          const textWidth = ctx.measureText(label).width;
          const bckgDimensions = [textWidth, fontSize].map(
            (n) => n + fontSize * 0.4
          );

          const inPath = isNodeInPath(node.id);

          ctx.fillStyle = inPath ? "#4f46e5" : "rgba(255, 255, 255, 0.9)";
          ctx.beginPath();
          const r = bckgDimensions[0] / 2 + 2;
          ctx.arc(node.x, node.y, r, 0, 2 * Math.PI, false);
          ctx.fill();
          
          if (inPath) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1 / globalScale;
            ctx.stroke();
          } else {
            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 0.5 / globalScale;
            ctx.stroke();
          }

          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = inPath ? "#ffffff" : "#334155";
          ctx.font = `${inPath ? "bold " : ""}${fontSize}px Sans-Serif`;
          ctx.fillText(label, node.x, node.y);

          node.__bckgDimensions = bckgDimensions;
        }}
        nodePointerAreaPaint={(node, color, ctx) => {
          ctx.fillStyle = color;
          const bckgDimensions = node.__bckgDimensions;
          if (bckgDimensions) {
            ctx.beginPath();
            ctx.arc(node.x, node.y, bckgDimensions[0] / 2 + 2, 0, 2 * Math.PI, false);
            ctx.fill();
          }
        }}
      />
    </div>
  );
};

export default NetworkGraph;
