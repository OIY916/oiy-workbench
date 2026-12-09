import { useState } from "react";
import {
  BatteryCharging,
  BookOpen,
  Download,
  FileText,
  Flame,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Users,
  Upload,
} from "lucide-react";
import type { EnergyMode, Profile } from "../types/workbench";

interface HeaderBarProps {
  profile: Profile;
  totalScore: number;
  energyMode: EnergyMode;
  isCampusMode: boolean;
  onToggleTemplate: () => void;
  onToggleEnergy: (mode: EnergyMode) => void;
  onUpdateProfile: (profile: Profile) => void;
  onOpenManual: () => void;
  onOpenExport: () => void;
  onOpenLogModal: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onReset: () => void;
}

export function HeaderBar({
  profile,
  totalScore,
  energyMode,
  isCampusMode,
  onToggleTemplate,
  onToggleEnergy,
  onUpdateProfile,
  onOpenManual,
  onOpenExport,
  onOpenLogModal,
  onExportJson,
  onImportJson,
  onReset,
}: HeaderBarProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Profile>(profile);
  const [backupMenuOpen, setBackupMenuOpen] = useState(false);

  const pct = Math.min(100, Math.round((totalScore / Math.max(1, profile.goalScore)) * 100));
  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const saveProfile = () => {
    onUpdateProfile({
      ...draft,
      nickname: draft.nickname.trim() || "OIY",
      handle: draft.handle.trim() || "fang49426",
      role: draft.role.trim() || "自由职业",
      tagline: draft.tagline.trim() || profile.tagline,
      goalScore: Math.max(50, Number(draft.goalScore) || 400),
    });
    setEditing(false);
  };

  return (
    <header className="rounded-3xl bg-white p-5 sm:p-6 shadow-sm border border-slate-200/70">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        {/* Left: Avatar + Identity */}
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <div className="h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-500/20">
            {profile.nickname.slice(0, 2).toUpperCase()}
          </div>

          {!editing ? (
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  {profile.nickname} 个人蓝图工作台
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 border border-indigo-100">
                  <Sparkles className="w-3 h-3" />
                  抖音号 {profile.handle}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(profile);
                    setEditing(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  title="编辑身份信息"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  改资料
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-600">{profile.role}</p>
              <p className="mt-0.5 text-xs text-slate-400 truncate">{profile.tagline}</p>
            </div>
          ) : (
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <input
                value={draft.nickname}
                onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
                placeholder="昵称"
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                value={draft.handle}
                onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
                placeholder="抖音号"
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                value={draft.role}
                onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                placeholder="职业/定位"
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:col-span-2"
              />
              <input
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                placeholder="个人原则/标语"
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-500 whitespace-nowrap">阶段目标分</label>
                <input
                  type="number"
                  min={50}
                  step={50}
                  value={draft.goalScore}
                  onChange={(e) => setDraft({ ...draft, goalScore: Number(e.target.value) })}
                  className="w-24 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={saveProfile}
                  className="ml-auto rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 cursor-pointer"
                >
                  保存
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-xl bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-300 cursor-pointer"
                >
                  取消
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Center/Right: Ring Score + Actions */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 justify-between lg:justify-end">
          {/* Total Asset Ring */}
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3.5 py-2 border border-slate-200/80">
            <div className="relative h-16 w-16 flex items-center justify-center">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="7"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="url(#scoreGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#0D9488" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-bold text-slate-900 leading-none">{totalScore}</span>
                <span className="text-[10px] text-slate-400 mt-0.5">总资产</span>
              </div>
            </div>
            <div className="text-xs">
              <div className="font-semibold text-slate-700">阶段目标 {profile.goalScore} 分</div>
              <div className="text-slate-500 mt-0.5">已完成 {pct}%</div>
            </div>
          </div>

          {/* Energy Mode Switch */}
          <div
            className="inline-flex rounded-2xl bg-slate-100 p-1 border border-slate-200/70"
            role="group"
            aria-label="状态模式切换"
          >
            <button
              type="button"
              onClick={() => onToggleEnergy("full")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                energyMode === "full"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              满血开冲
            </button>
            <button
              type="button"
              onClick={() => onToggleEnergy("low")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                energyMode === "low"
                  ? "bg-amber-500 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <BatteryCharging className="w-3.5 h-3.5" />
              低电保底
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenLogModal}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              记一笔进账
            </button>

            <button
              type="button"
              onClick={onOpenManual}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              我的使用说明书
            </button>

            <button
              type="button"
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-teal-600" />
              汇总素材单
            </button>

            <button
              type="button"
              onClick={onToggleTemplate}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-violet-50 px-3 py-2.5 text-xs font-semibold text-violet-700 border border-violet-200 hover:bg-violet-100 transition cursor-pointer"
              title="切换试用模板（数据存在你自己的浏览器本地）"
            >
              <Users className="w-3.5 h-3.5" />
              {isCampusMode ? "切回 OIY 版" : "大学生试用版"}
            </button>

            {/* Backup Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setBackupMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-2xl bg-white px-3 py-2.5 text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
              >
                备份
              </button>
              {backupMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-44 rounded-2xl bg-white p-1.5 shadow-lg border border-slate-200 z-30"
                  onMouseLeave={() => setBackupMenuOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onExportJson();
                      setBackupMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    导出 JSON 备份
                  </button>
                  <label className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    导入 JSON 恢复
                    <input
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onImportJson(file);
                        e.target.value = "";
                        setBackupMenuOpen(false);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setBackupMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    重置为初稿数据
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
