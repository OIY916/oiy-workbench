import { AlertTriangle, Sparkles, Trash2 } from "lucide-react";
import type { DimensionConfig, DimensionKey, LedgerEntry } from "../types/workbench";

interface RadarPanelProps {
  dimensions: Record<DimensionKey, DimensionConfig>;
  ledger: LedgerEntry[];
  onDeleteLedger: (id: string) => void;
  onQuickLogDimension: (key: DimensionKey) => void;
}

const ORDER: DimensionKey[] = ["income", "workflow", "content", "explore"];

export function RadarPanel({
  dimensions,
  ledger,
  onDeleteLedger,
  onQuickLogDimension,
}: RadarPanelProps) {
  const list = ORDER.map((k) => dimensions[k]);
  const maxScore = Math.max(100, ...list.map((d) => d.score + 20));
  const minDim = list.reduce((a, b) => (a.score <= b.score ? a : b));
  const maxDim = list.reduce((a, b) => (a.score >= b.score ? a : b));
  const isSkewed = maxDim.score - minDim.score >= 25 || minDim.score === 0;

  // Radar geometry (viewBox 340 x 260, plenty of horizontal room for labels)
  const cx = 170;
  const cy = 130;
  const maxR = 76;
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]; // top, right, bottom, left

  const getPoint = (idx: number, ratio: number) => {
    const r = maxR * ratio;
    const x = cx + r * Math.cos(angles[idx]);
    const y = cy + r * Math.sin(angles[idx]);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const dataPoints = list.map((d, idx) => getPoint(idx, Math.max(0.12, d.score / maxScore))).join(" ");
  const rings = [0.25, 0.5, 0.75, 1];

  const labelOffsets = [
    { x: cx, y: cy - maxR - 18, anchor: "middle" as const },
    { x: cx + maxR + 14, y: cy + 4, anchor: "start" as const },
    { x: cx, y: cy + maxR + 24, anchor: "middle" as const },
    { x: cx - maxR - 14, y: cy + 4, anchor: "end" as const },
  ];

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200/70 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">四维资产平衡雷达</h2>
          <p className="text-xs text-slate-500 mt-0.5">每记一笔进账，雷达图实时重绘</p>
        </div>
        <span className="text-xs font-medium text-slate-400">刻度上限 {maxScore}</span>
      </div>

      {/* SVG Radar */}
      <div className="flex justify-center">
        <svg viewBox="0 0 340 260" className="w-full max-w-[340px] h-auto overflow-visible">
          {rings.map((r) => (
            <polygon
              key={r}
              points={ORDER.map((_, idx) => getPoint(idx, r)).join(" ")}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          ))}
          {ORDER.map((_, idx) => {
            const [px, py] = getPoint(idx, 1).split(",");
            return (
              <line
                key={idx}
                x1={cx}
                y1={cy}
                x2={px}
                y2={py}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            );
          })}

          <polygon
            points={dataPoints}
            fill="rgba(79, 70, 229, 0.16)"
            stroke="#4F46E5"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {list.map((d, idx) => {
            const [px, py] = getPoint(idx, Math.max(0.12, d.score / maxScore)).split(",").map(Number);
            const lbl = labelOffsets[idx];
            return (
              <g key={d.key}>
                <circle cx={px} cy={py} r="4.5" fill={d.color} stroke="#FFFFFF" strokeWidth="1.5" />
                <text
                  x={lbl.x}
                  y={lbl.y}
                  textAnchor={lbl.anchor}
                  className="text-[12px] font-semibold fill-slate-700"
                >
                  {d.name} ({d.score})
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Skew Alert */}
      {isSkewed ? (
        <div className="rounded-2xl bg-amber-50 border border-amber-200/80 p-3.5 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs leading-relaxed text-amber-900">
            <strong>偏科提醒：</strong>【{minDim.name}】目前分数最低（{minDim.score} 分），比【{maxDim.name}】低{" "}
            {maxDim.score - minDim.score} 分。别只顾着一条线猛冲，顺手补一小步更稳！
            <button
              type="button"
              onClick={() => onQuickLogDimension(minDim.key)}
              className="ml-2 font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-900 cursor-pointer"
            >
              去记一笔{minDim.name}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200/80 p-3.5 flex items-center gap-2 text-xs text-emerald-900">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>四维资产发展很均衡，继续按当前节奏推进！</span>
        </div>
      )}

      {/* Recent Ledger */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">最近进账流水</h3>
          <span className="text-[11px] text-slate-400">共 {ledger.length} 笔</span>
        </div>
        <ul className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {ledger.slice(0, 6).map((item) => {
            const dim = dimensions[item.dimension];
            return (
              <li
                key={item.id}
                className="group flex items-start justify-between gap-2 rounded-xl bg-slate-50/80 px-3 py-2 text-xs border border-slate-100"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className="inline-block h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: dim.color }}
                    />
                    <span className="font-semibold" style={{ color: dim.color }}>
                      {dim.name} +{item.points}
                    </span>
                    <span className="text-[11px] text-slate-400">{item.createdAt}</span>
                  </div>
                  <p className="text-slate-700 leading-snug break-words">{item.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteLedger(item.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 p-1 shrink-0 transition cursor-pointer"
                  title="撤销此笔进账"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
