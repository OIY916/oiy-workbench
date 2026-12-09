import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { DimensionConfig, DimensionKey } from "../types/workbench";

interface LogEntryModalProps {
  open: boolean;
  initialDimension: DimensionKey;
  dimensions: Record<DimensionKey, DimensionConfig>;
  onClose: () => void;
  onSubmit: (dimension: DimensionKey, title: string, points: number) => void;
}

const ORDER: DimensionKey[] = ["income", "workflow", "content", "explore"];
const PRESET_POINTS = [10, 20, 30, 50];

export function LogEntryModal({
  open,
  initialDimension,
  dimensions,
  onClose,
  onSubmit,
}: LogEntryModalProps) {
  const [dimension, setDimension] = useState<DimensionKey>(initialDimension);
  const [title, setTitle] = useState("");
  const [points, setPoints] = useState(20);

  useEffect(() => {
    if (open) {
      setDimension(initialDimension);
      setTitle("");
      setPoints(20);
    }
  }, [open, initialDimension]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = title.trim();
    if (!cleaned) return;
    onSubmit(dimension, cleaned, Math.max(1, Number(points) || 10));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">记一笔资产进账</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">存入哪个维度？</label>
            <div className="grid grid-cols-2 gap-2">
              {ORDER.map((k) => {
                const d = dimensions[k];
                const active = dimension === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDimension(k)}
                    className={`rounded-2xl px-3 py-2.5 text-left text-xs font-semibold border transition cursor-pointer ${
                      active ? "text-white shadow-xs" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                    style={active ? { backgroundColor: d.color, borderColor: d.color } : undefined}
                  >
                    {d.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">完成了什么具体成果？</label>
            <textarea
              rows={3}
              autoFocus
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：跑通一条 15 秒 Seedance 2.0 商单片段并交付客户"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">资产分值（按工作量自定）</label>
            <div className="flex items-center gap-2">
              {PRESET_POINTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPoints(p)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                    points === p
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  +{p}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={500}
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
                className="ml-auto w-20 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl bg-slate-100 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 rounded-2xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              确认入账
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
