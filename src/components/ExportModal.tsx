import { useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import type { WorkbenchState } from "../types/workbench";
import { buildPortfolioSummaryMarkdown, downloadTextFile } from "../utils/exportMarkdown";

interface ExportModalProps {
  open: boolean;
  state: WorkbenchState;
  onClose: () => void;
}

export function ExportModal({ open, state, onClose }: ExportModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const markdown = buildPortfolioSummaryMarkdown(state);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 flex flex-col max-h-[85vh]">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">一键汇总素材单（作品集 / 复盘贴可用）</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              自动整理减法清单、四维分布、已点亮里程碑与近期进账流水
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

        <div className="p-5 flex-1 overflow-y-auto">
          <pre className="whitespace-pre-wrap rounded-2xl bg-slate-900 text-slate-100 p-4 text-xs leading-relaxed font-mono">
            {markdown}
          </pre>
        </div>

        <div className="p-4 border-t border-slate-200 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => downloadTextFile(`${state.profile.nickname}-阶段素材单.md`, markdown)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            导出 Markdown
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "已复制" : "一键复制全文"}
          </button>
        </div>
      </div>
    </div>
  );
}
