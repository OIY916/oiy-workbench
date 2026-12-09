import { BatteryCharging, CheckCircle2, Flame, Clock } from "lucide-react";
import type { DimensionConfig, DimensionKey, EnergyMode, LowEnergyAction } from "../types/workbench";

interface EnergyBannerProps {
  energyMode: EnergyMode;
  lowEnergyActions: LowEnergyAction[];
  dimensions: Record<DimensionKey, DimensionConfig>;
  onQuickCompleteLowAction: (action: LowEnergyAction) => void;
  onSwitchToFull: () => void;
}

export function EnergyBanner({
  energyMode,
  lowEnergyActions,
  dimensions,
  onQuickCompleteLowAction,
  onSwitchToFull,
}: EnergyBannerProps) {
  if (energyMode === "full") {
    return (
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-teal-500 px-5 py-3.5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <Flame className="w-4 h-4 text-amber-200 shrink-0" />
          <span>
            <strong>满血模式</strong>：今天只盯紧减法清单里的前 5 件事，做完一件就在下面「+ 记一笔进账」攒资产。
          </span>
        </div>
        <span className="text-xs text-indigo-100 whitespace-nowrap">累了随时切右上角「低电保底」</span>
      </div>
    );
  }

  return (
    <section className="rounded-3xl bg-amber-50/90 border border-amber-200/90 p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-white">
            <BatteryCharging className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-amber-950">
              低电保底模式已开启 · 挑 1 件 5 分钟小事就算今天没断更
            </h2>
            <p className="text-xs text-amber-800/80">
              来自《OIY 个人使用说明书》：状态一般时不强求大项目，做完下面任意一条直接打卡 +10 分。
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitchToFull}
          className="self-start sm:self-auto text-xs font-semibold text-amber-900 underline underline-offset-4 hover:text-amber-700 cursor-pointer"
        >
          恢复满血，切回正常视图
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {lowEnergyActions.map((act) => {
          const dim = dimensions[act.dimension];
          return (
            <div
              key={act.id}
              className="rounded-2xl bg-white/95 p-3.5 border border-amber-200/70 flex flex-col justify-between gap-3 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] mb-1.5">
                  <span
                    className="inline-flex items-center rounded-full px-2 py-0.5 font-medium"
                    style={{ backgroundColor: `${dim.color}15`, color: dim.color }}
                  >
                    {dim.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Clock className="w-3 h-3" />
                    {act.minutes} 分钟
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-800 leading-snug">{act.title}</p>
              </div>
              <button
                type="button"
                onClick={() => onQuickCompleteLowAction(act)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500 hover:text-white text-amber-900 py-2 text-xs font-semibold transition cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                完成并 +{act.points} 分
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
