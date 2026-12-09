import { useState } from "react";
import { Check, Plus, Trash2, Wallet, Cpu, Megaphone, Compass } from "lucide-react";
import type { DimensionConfig, DimensionKey } from "../types/workbench";

interface AssetCardsProps {
  dimensions: Record<DimensionKey, DimensionConfig>;
  onToggleMilestone: (dimKey: DimensionKey, milestoneId: string) => void;
  onAddMilestone: (dimKey: DimensionKey, title: string) => void;
  onDeleteMilestone: (dimKey: DimensionKey, milestoneId: string) => void;
  onOpenLogForDimension: (dimKey: DimensionKey) => void;
}

const ORDER: DimensionKey[] = ["income", "workflow", "content", "explore"];

const ICONS: Record<DimensionKey, typeof Wallet> = {
  income: Wallet,
  workflow: Cpu,
  content: Megaphone,
  explore: Compass,
};

export function AssetCards({
  dimensions,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onOpenLogForDimension,
}: AssetCardsProps) {
  const [addingFor, setAddingFor] = useState<DimensionKey | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const submitMilestone = (key: DimensionKey) => {
    const t = draftTitle.trim();
    if (t) {
      onAddMilestone(key, t);
    }
    setDraftTitle("");
    setAddingFor(null);
  };

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {ORDER.map((key) => {
        const dim = dimensions[key];
        const Icon = ICONS[key];

        return (
          <div
            key={dim.key}
            className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200/70 flex flex-col justify-between gap-4"
          >
            <div>
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="h-11 w-11 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${dim.color}16`, color: dim.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{dim.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{dim.subtitle}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xl font-extrabold leading-none" style={{ color: dim.color }}>
                    {dim.score}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {dim.entriesCount} 笔 · {dim.lastUpdated.slice(5)}
                  </div>
                </div>
              </div>

              {/* Milestones */}
              <ul className="mt-4 space-y-2">
                {dim.milestones.map((m) => (
                  <li key={m.id} className="group flex items-start gap-2.5 text-sm">
                    <button
                      type="button"
                      onClick={() => onToggleMilestone(dim.key, m.id)}
                      className={`mt-0.5 h-4.5 w-4.5 shrink-0 rounded-md border flex items-center justify-center transition cursor-pointer ${
                        m.done
                          ? "border-transparent text-white"
                          : "border-slate-300 bg-white hover:border-slate-400"
                      }`}
                      style={m.done ? { backgroundColor: dim.color } : undefined}
                      aria-label={`切换里程碑 ${m.title}`}
                    >
                      {m.done && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </button>
                    <span
                      className={`flex-1 leading-snug ${
                        m.done ? "line-through text-slate-400" : "text-slate-700"
                      }`}
                    >
                      {m.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteMilestone(dim.key, m.id)}
                      className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 p-0.5 transition cursor-pointer"
                      title="删除里程碑"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              {/* Add Milestone inline */}
              {addingFor === dim.key ? (
                <div className="mt-3 flex gap-2">
                  <input
                    autoFocus
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") submitMilestone(dim.key);
                      if (e.key === "Escape") setAddingFor(null);
                    }}
                    placeholder="输入一条具体可交付的小里程碑..."
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => submitMilestone(dim.key)}
                    className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-medium text-white cursor-pointer"
                  >
                    确定
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAddingFor(dim.key);
                    setDraftTitle("");
                  }}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  添加里程碑
                </button>
              )}
            </div>

            {/* Bottom Button */}
            <button
              type="button"
              onClick={() => onOpenLogForDimension(dim.key)}
              className="w-full rounded-2xl py-2.5 text-xs font-semibold text-white shadow-xs transition hover:opacity-95 cursor-pointer flex items-center justify-center gap-1.5"
              style={{ backgroundColor: dim.color }}
            >
              <Plus className="w-4 h-4" />
              记一笔{dim.name}进账
            </button>
          </div>
        );
      })}
    </section>
  );
}
