import type { Diagram } from "@/lib/schemas";

const LAYERS = ["client", "edge", "server", "data", "external"] as const;
const LAYER_LABEL = { client: "Browser", edge: "Edge", server: "Server", data: "Data", external: "External" };

/**
 * Structured-data diagram (nodes + edges), rendered as SVG with a full text
 * alternative. Used on case-study pages, by the assistant and as the WebGPU fallback.
 */
export function ArchitectureDiagram({ diagram, compact = false }: { diagram: Diagram; compact?: boolean }) {
  const layers = LAYERS.filter((l) => diagram.nodes.some((n) => n.layer === l));
  const colW = 210, nodeW = 160, nodeH = 44, gapY = 30, padTop = 50;
  const rows = Math.max(...layers.map((l) => diagram.nodes.filter((n) => n.layer === l).length));
  const height = padTop + rows * (nodeH + gapY) + 18;
  const laneTop = 32, laneBottom = height - 14;
  const width = layers.length * colW;
  const pos = new Map<string, { x: number; y: number }>();
  layers.forEach((l, ci) => {
    const col = diagram.nodes.filter((n) => n.layer === l);
    const offset = ((rows - col.length) * (nodeH + gapY)) / 2;
    col.forEach((n, ri) => pos.set(n.id, { x: ci * colW + (colW - nodeW) / 2, y: padTop + offset + ri * (nodeH + gapY) }));
  });
  const titleId = `dg-${diagram.id}-title`;
  const descId = `dg-${diagram.id}-desc`;

  return (
    <figure className="rounded-xl border border-line bg-elev p-4">
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${diagram.title} (scrollable)`}>
        <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[560px] w-full" role="img" aria-labelledby={`${titleId} ${descId}`}>
          <title id={titleId}>{diagram.title}</title>
          <desc id={descId}>{diagram.summary}</desc>
          <defs>
            <marker id={`arrow-${diagram.id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" fill="var(--fg-subtle)" />
            </marker>
          </defs>
          {layers.map((l, ci) => (
            <text key={l} x={ci * colW + colW / 2} y={16} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--fg-subtle)" letterSpacing="1.5">
              {LAYER_LABEL[l].toUpperCase()}
            </text>
          ))}
          {diagram.edges.map((e, i) => {
            const a = pos.get(e.from)!, b = pos.get(e.to)!;
            const colSpan = Math.round(Math.abs(b.x - a.x) / colW);
            const between = (n: { x: number; y: number }) => n.x === a.x && n.y > Math.min(a.y, b.y) && n.y < Math.max(a.y, b.y);
            let d: string;
            if (colSpan === 0 && [...pos.values()].some(between)) {
              // Same column with a node in between: detour along the right-hand side.
              const xr = a.x + nodeW + 14;
              d = `M${a.x + nodeW} ${a.y + nodeH / 2} H${xr} V${b.y + nodeH / 2} H${b.x + nodeW}`;
            } else if (colSpan > 1) {
              // Skips a column: route through the top or bottom lane so it never crosses a box.
              const top = (a.y + b.y) / 2 + nodeH / 2 < height / 2;
              const lane = top ? laneTop : laneBottom;
              const ax = a.x + nodeW / 2 + 12, bx = b.x + nodeW / 2 - 12;
              d = top
                ? `M${ax} ${a.y} V${lane} H${bx} V${b.y}`
                : `M${ax} ${a.y + nodeH} V${lane} H${bx} V${b.y + nodeH}`;
            } else {
              const forward = b.x >= a.x;
              const x1 = a.x + (b.x === a.x ? nodeW / 2 : forward ? nodeW : 0);
              const y1 = a.y + (b.x === a.x ? (b.y > a.y ? nodeH : 0) : nodeH / 2);
              const x2 = b.x + (b.x === a.x ? nodeW / 2 : forward ? 0 : nodeW);
              const y2 = b.y + (b.x === a.x ? (b.y > a.y ? 0 : nodeH) : nodeH / 2);
              const mx = (x1 + x2) / 2;
              d = `M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
            }
            return (
              <g key={i}>
                <path d={d} strokeLinejoin="round" fill="none" stroke="var(--border-strong)" strokeWidth="1.4" markerEnd={`url(#arrow-${diagram.id})`}><title>{`${e.from} → ${e.to}: ${e.label}`}</title></path>
              </g>
            );
          })}
          {diagram.nodes.map((n) => {
            const p = pos.get(n.id)!;
            return (
              <g key={n.id}>
                <rect x={p.x} y={p.y} width={nodeW} height={nodeH} rx="8" fill={n.layer === "external" ? "var(--bg-sunk)" : "var(--bg)"} stroke={n.layer === "server" ? "var(--accent)" : "var(--border-strong)"} strokeWidth="1.2" strokeDasharray={n.layer === "external" ? "4 3" : undefined} />
                <text x={p.x + nodeW / 2} y={p.y + nodeH / 2 + 4} textAnchor="middle" fontSize="12" fill="var(--fg)">{n.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        <span className="font-medium text-fg">{diagram.title}.</span> {diagram.summary}
        <details className="mt-2" open={!compact}>
          <summary className="cursor-pointer text-accent-text">Connections</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {diagram.edges.map((e, i) => {
              const from = diagram.nodes.find((n) => n.id === e.from)!.label;
              const to = diagram.nodes.find((n) => n.id === e.to)!.label;
              return <li key={i}>{from} → {to}: {e.label}</li>;
            })}
          </ul>
        </details>
      </figcaption>
    </figure>
  );
}
