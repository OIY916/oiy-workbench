import { useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Check, ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import type { SubtractionGoal } from "../types/workbench";

interface SubtractionListProps {
  goals: SubtractionGoal[];
  onToggleDoneToday: (id: string) => void;
  onMovePool: (id: string, toTop5: boolean) => void;
  onAddGoal: (title: string, tag: string, inTop5: boolean) => void;
  onDeleteGoal: (id: string) => void;
}

export function SubtractionList({
  goals,
  onToggleDoneToday,
  onMovePool,
  onAddGoal,
  onDeleteGoal,
}: SubtractionListProps) {
  const [showPool, setShowPool] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTag, setNewTag] = useState("主线");

  const top5 = goals.filter((g) => g.inTop5);
  const pool = goals.filter((g) => !g.inTop5);
  const doneCount = top5.filter((g) => g.doneToday).length;
  const isFull = top5.length >= 5;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const t = newTitle.trim();
    if (!t) return;
    onAddGoal(t, newTag.trim() || "想法", !isFull);
    setNewTitle("");
  };

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200/70">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">减法清单 · 只留 5 件事</h2>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
              {top5.length}/5
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            把发散想法放进待选池，桌面只钉死最重要的 5 项（今日已勾 {doneCount}/{top5.length}）
          </p>
        </div>
      </div>

      {/* Top 5 list */}
      <ul className="space-y-2">
        {top5.map((goal, idx) => (
          <li
            key={goal.id}
            className={`group flex items-center gap-2.5 rounded-2xl px-3 py-2.5 border transition ${
              goal.doneToday
                ? "bg-emerald-50/60 border-emerald-200/80"
                : "bg-slate-50/70 border-slate-200/70 hover:bg-white"
            }`}
          >
            <button
              type="button"
              onClick={() => onToggleDoneToday(goal.id)}
              className={`h-5 w-5 shrink-0 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                goal.doneToday
                  ? "bg-emerald-500 border-emerald-500 text-white"
                  : "border-slate-300 bg-white hover:border-indigo-400"
              }`}
              aria-label={`勾选 ${goal.title}`}
            >
              {goal.doneToday && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
            </button>
            <span className="text-xs font-bold text-slate-400 w-4">{idx + 1}.</span>
            <span
              className={`flex-1 text-sm leading-snug ${
                goal.doneToday ? "line-through text-slate-400" : "text-slate-800 font-medium"
              }`}
            >
              {goal.title}
            </span>
            <span className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500 border border-slate-200/70">
              {goal.tag}
            </span>
            <button
              type="button"
              onClick={() => onMovePool(goal.id, false)}
              className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-amber-600 p-1 rounded-lg transition cursor-pointer"
              title="移入待选池（腾出名额）"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ul>

      {/* Add new idea */}
      <form onSubmit={handleAdd} className="mt-3 flex gap-2">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder={isFull ? "前 5 已满，新想法会先存进待选池..." : "新增一条核心主线目标..."}
          className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          placeholder="标签"
          className="w-16 rounded-xl border border-slate-200 bg-slate-50/70 px-2 py-2 text-xs text-center focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          添加
        </button>
      </form>

      {/* Backlog Pool */}
      <div className="mt-3 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setShowPool((v) => !v)}
          className="w-full flex items-center justify-between text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <span>待选愿望池（{pool.length} 项暂时搁置）</span>
          {showPool ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showPool && (
          <ul className="mt-2.5 space-y-1.5">
            {pool.length === 0 ? (
              <li className="text-xs text-slate-400 py-2 text-center">待选池为空</li>
            ) : (
              pool.map((goal) => (
                <li
                  key={goal.id}
                  className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600"
                >
                  <span className="flex-1 truncate">{goal.title}</span>
                  <button
                    type="button"
                    disabled={isFull}
                    onClick={() => onMovePool(goal.id, true)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                      isFull
                        ? "text-slate-300 cursor-not-allowed"
                        : "text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                    }`}
                    title={isFull ? "请先从前 5 移出一条" : "提升到前 5 主线"}
                  >
                    <ArrowUpFromLine className="w-3 h-3" />
                    进前5
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGoal(goal.id)}
                    className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    title="删除"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </section>
  );
}
