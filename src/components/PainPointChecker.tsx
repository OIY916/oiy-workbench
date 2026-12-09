import { useState } from "react";
import { Check, CheckCircle2, Copy, Lightbulb, Sparkles } from "lucide-react";

interface PainPointCheckerProps {
  onToast: (msg: string) => void;
}

const PRESET_IDEAS = [
  "AI 接单报价总忘算返工成本",
  "选课/DDL 分散在 5 个群里总漏掉",
  "剪辑素材和常用提示词找半天",
];

export function PainPointChecker({ onToast }: PainPointCheckerProps) {
  const [idea, setIdea] = useState(PRESET_IDEAS[0]);
  const [gate1, setGate1] = useState(false); // 一周卡我 3 次以上
  const [gate2, setGate2] = useState(false); // 问 5 位同学/同行也遇到
  const [gate3, setGate3] = useState(false); // 核心解法能缩成 1 个按钮
  const [copied, setCopied] = useState(false);

  const passedCount = [gate1, gate2, gate3].filter(Boolean).length;
  const allPassed = passedCount === 3;

  const buildPrompt = () => {
    const topic = idea.trim() || "高频效率痛点";
    return [
      `我想做一个专门解决「${topic}」的轻量网页小应用（单页即可用）：`,
      `1. 先别急着写复杂后台，只围绕「1 个核心按钮」解决最卡壳的那一步；`,
      `2. 界面用清爽浅灰蓝卡片风，先帮我出首页布局和配色方案，确认后再写代码；`,
      `3. 数据先存本地 localStorage 并配一键导出备份，方便直接部署上线给同学试用。`,
    ].join("\n");
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(buildPrompt());
      setCopied(true);
      onToast("已复制 Day 3 建站提示词，可直接发给豆包");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast("复制失败，请手动复制");
    }
  };

  const gates = [
    {
      id: "g1",
      checked: gate1,
      toggle: () => setGate1((v) => !v),
      title: "一周卡我 3 次以上",
      desc: "高频真需求，不是拍脑袋假需求",
    },
    {
      id: "g2",
      checked: gate2,
      toggle: () => setGate2((v) => !v),
      title: "问 5 位同行/同学也遇到",
      desc: "做出来别人也能直接点开用",
    },
    {
      id: "g3",
      checked: gate3,
      toggle: () => setGate3((v) => !v),
      title: "解法能缩成 1 个按钮",
      desc: "功能聚焦不贪多，今晚就能上线",
    },
  ];

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200/70 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">痛点三关自测</h3>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                Day 3 扩展模块
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              把想做的小应用想法过一遍三道关，合格再动手做
            </p>
          </div>
        </div>

        <span
          className={`self-start sm:self-auto inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
            allPassed
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {allPassed ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              真痛点！值得立刻上线
            </>
          ) : (
            `已过 ${passedCount}/3 关`
          )}
        </span>
      </div>

      {/* Idea input + presets */}
      <div className="space-y-2">
        <input
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="写下你最近想做的小工具点子..."
          className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400 mr-1">示例点子：</span>
          {PRESET_IDEAS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setIdea(preset)}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-medium border transition cursor-pointer ${
                idea === preset
                  ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                  : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Three gates */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {gates.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={g.toggle}
            className={`text-left rounded-2xl p-3 border transition cursor-pointer flex items-start gap-2.5 ${
              g.checked
                ? "bg-emerald-50/70 border-emerald-300 text-emerald-950"
                : "bg-slate-50/70 border-slate-200/80 text-slate-700 hover:bg-white"
            }`}
          >
            <span
              className={`mt-0.5 h-4.5 w-4.5 shrink-0 rounded-md border flex items-center justify-center transition ${
                g.checked
                  ? "bg-emerald-500 border-emerald-500 text-white"
                  : "bg-white border-slate-300"
              }`}
            >
              {g.checked && <Check className="w-3 h-3 stroke-[2.5]" />}
            </span>
            <span className="min-w-0">
              <span className="block text-xs font-bold leading-snug">{g.title}</span>
              <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">{g.desc}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Verdict + Copy Prompt */}
      <div
        className={`rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border ${
          allPassed
            ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
            : "bg-slate-50 border-slate-200/80 text-slate-600"
        }`}
      >
        <div className="flex items-center gap-2 text-xs leading-relaxed">
          <Sparkles className={`w-4 h-4 shrink-0 ${allPassed ? "text-emerald-600" : "text-indigo-500"}`} />
          <span>
            {allPassed
              ? `「${idea || "这个想法"}」三关全过！可以点右侧直接复制建站指令给豆包生成 1.0。`
              : "先点选上面三道关自测；即便还在打磨，也可以先复制建站提示词跟 AI 聊清楚。"}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopyPrompt}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition cursor-pointer shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "已复制建站指令" : "复制 Day 3 建站提示词"}
        </button>
      </div>
    </section>
  );
}
