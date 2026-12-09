import { useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import type { ManualSection, WorkbenchState } from "../types/workbench";
import { buildManualMarkdown, downloadTextFile } from "../utils/exportMarkdown";

interface ManualDrawerProps {
  open: boolean;
  state: WorkbenchState;
  onClose: () => void;
  onUpdateSections: (sections: ManualSection[]) => void;
}

export function ManualDrawer({ open, state, onClose, onUpdateSections }: ManualDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const fullMd = buildManualMarkdown(state);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullMd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const updateContent = (id: string, content: string) => {
    onUpdateSections(state.manualSections.map((s) => (s.id === id ? { ...s, content } : s)));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">《{state.profile.nickname} 个人使用说明书》</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              下次换豆包 / Claude / Gemini，一键复制这段交给 AI 就能秒懂你的工作方式
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.manualSections.map((sec) => (
            <div key={sec.id} className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
              <label className="block text-sm font-bold text-slate-800 mb-2">{sec.title}</label>
              <textarea
                rows={4}
                value={sec.content}
                onChange={(e) => updateContent(sec.id, e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-slate-500">编辑后自动保存到本地浏览器</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadTextFile(`${state.profile.nickname}-个人使用说明书.md`, fullMd)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-100 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              下载 .md
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "已复制全部 Markdown" : "一键复制喂给 AI"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
