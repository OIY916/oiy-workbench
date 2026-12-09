import { useEffect, useState } from "react";
import { AssetCards } from "./components/AssetCards";
import { EnergyBanner } from "./components/EnergyBanner";
import { ExportModal } from "./components/ExportModal";
import { HeaderBar } from "./components/HeaderBar";
import { LogEntryModal } from "./components/LogEntryModal";
import { ManualDrawer } from "./components/ManualDrawer";
import { PainPointChecker } from "./components/PainPointChecker";
import { RadarPanel } from "./components/RadarPanel";
import { SubtractionList } from "./components/SubtractionList";
import { CAMPUS_TEMPLATE_STATE, INITIAL_WORKBENCH_STATE } from "./data/seed";
import { exportStateJson, parseImportedState, workbenchStorage } from "./storage/storage";
import type {
  DimensionKey,
  EnergyMode,
  LowEnergyAction,
  ManualSection,
  Profile,
  WorkbenchState,
} from "./types/workbench";
import { downloadTextFile } from "./utils/exportMarkdown";

const DIMENSION_ORDER: DimensionKey[] = ["income", "workflow", "content", "explore"];

function formatNow() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    dateTime: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

export function App() {
  const [state, setState] = useState<WorkbenchState>(() => workbenchStorage.load());
  const [manualOpen, setManualOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logTargetDim, setLogTargetDim] = useState<DimensionKey>("income");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    workbenchStorage.save(state);
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const totalScore = DIMENSION_ORDER.reduce((sum, k) => sum + state.dimensions[k].score, 0);

  const handleAddLedger = (dimension: DimensionKey, title: string, points: number) => {
    const now = formatNow();
    const entry = {
      id: `l-${Date.now()}`,
      dimension,
      title,
      points,
      createdAt: now.dateTime,
    };

    setState((prev) => {
      const dim = prev.dimensions[dimension];
      return {
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [dimension]: {
            ...dim,
            score: dim.score + points,
            entriesCount: dim.entriesCount + 1,
            lastUpdated: now.date,
          },
        },
        ledger: [entry, ...prev.ledger],
      };
    });
    showToast(`已入账：${state.dimensions[dimension].name} +${points} 分`);
  };

  const handleDeleteLedger = (id: string) => {
    setState((prev) => {
      const target = prev.ledger.find((l) => l.id === id);
      if (!target) return prev;
      const dim = prev.dimensions[target.dimension];
      return {
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [target.dimension]: {
            ...dim,
            score: Math.max(0, dim.score - target.points),
            entriesCount: Math.max(0, dim.entriesCount - 1),
          },
        },
        ledger: prev.ledger.filter((l) => l.id !== id),
      };
    });
    showToast("已撤销该笔进账");
  };

  const handleQuickLowAction = (action: LowEnergyAction) => {
    handleAddLedger(action.dimension, `[低电保底] ${action.title}`, action.points);
  };

  const handleToggleMilestone = (dimKey: DimensionKey, milestoneId: string) => {
    setState((prev) => {
      const dim = prev.dimensions[dimKey];
      return {
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [dimKey]: {
            ...dim,
            milestones: dim.milestones.map((m) =>
              m.id === milestoneId ? { ...m, done: !m.done } : m
            ),
          },
        },
      };
    });
  };

  const handleAddMilestone = (dimKey: DimensionKey, title: string) => {
    setState((prev) => {
      const dim = prev.dimensions[dimKey];
      return {
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [dimKey]: {
            ...dim,
            milestones: [...dim.milestones, { id: `m-${Date.now()}`, title, done: false }],
          },
        },
      };
    });
  };

  const handleDeleteMilestone = (dimKey: DimensionKey, milestoneId: string) => {
    setState((prev) => {
      const dim = prev.dimensions[dimKey];
      return {
        ...prev,
        dimensions: {
          ...prev.dimensions,
          [dimKey]: {
            ...dim,
            milestones: dim.milestones.filter((m) => m.id !== milestoneId),
          },
        },
      };
    });
  };

  const handleToggleGoalDone = (id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === id ? { ...g, doneToday: !g.doneToday } : g)),
    }));
  };

  const handleMoveGoalPool = (id: string, toTop5: boolean) => {
    setState((prev) => {
      const topCount = prev.goals.filter((g) => g.inTop5).length;
      if (toTop5 && topCount >= 5) return prev;
      return {
        ...prev,
        goals: prev.goals.map((g) => (g.id === id ? { ...g, inTop5: toTop5 } : g)),
      };
    });
  };

  const handleAddGoal = (title: string, tag: string, inTop5: boolean) => {
    setState((prev) => ({
      ...prev,
      goals: [
        ...prev.goals,
        { id: `g-${Date.now()}`, title, tag, doneToday: false, inTop5 },
      ],
    }));
  };

  const handleDeleteGoal = (id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }));
  };

  const handleUpdateProfile = (profile: Profile) => {
    setState((prev) => ({ ...prev, profile }));
    showToast("身份资料已保存");
  };

  const handleToggleEnergy = (energyMode: EnergyMode) => {
    setState((prev) => ({ ...prev, energyMode }));
  };

  const handleUpdateManual = (manualSections: ManualSection[]) => {
    setState((prev) => ({ ...prev, manualSections }));
  };

  const handleExportJson = () => {
    downloadTextFile(
      `${state.profile.nickname}-workbench-backup.json`,
      exportStateJson(state),
      "application/json;charset=utf-8"
    );
    showToast("已导出 JSON 备份");
  };

  const handleImportJson = async (file: File) => {
    const raw = await file.text();
    const parsed = parseImportedState(raw);
    if (!parsed) {
      showToast("导入失败：JSON 格式不匹配");
      return;
    }
    setState(parsed);
    showToast("已从 JSON 备份恢复数据");
  };

  const handleReset = () => {
    const fresh = workbenchStorage.reset();
    setState(fresh);
    showToast("已恢复为初稿默认数据");
  };

  const isCampusMode = state.profile.handle === "AI夜校-75班";

  const handleToggleTemplate = () => {
    if (isCampusMode) {
      setState(structuredClone(INITIAL_WORKBENCH_STATE));
      showToast("已切回 OIY 自由职业版");
    } else {
      setState(structuredClone(CAMPUS_TEMPLATE_STATE));
      showToast("已切换至「大学生通用试用版」，数据独立保存在本地");
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-slate-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        <HeaderBar
          profile={state.profile}
          totalScore={totalScore}
          energyMode={state.energyMode}
          isCampusMode={isCampusMode}
          onToggleTemplate={handleToggleTemplate}
          onToggleEnergy={handleToggleEnergy}
          onUpdateProfile={handleUpdateProfile}
          onOpenManual={() => setManualOpen(true)}
          onOpenExport={() => setExportOpen(true)}
          onOpenLogModal={() => {
            setLogTargetDim("income");
            setLogModalOpen(true);
          }}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onReset={handleReset}
        />

        <EnergyBanner
          energyMode={state.energyMode}
          lowEnergyActions={state.lowEnergyActions}
          dimensions={state.dimensions}
          onQuickCompleteLowAction={handleQuickLowAction}
          onSwitchToFull={() => handleToggleEnergy("full")}
        />

        {/* Main 2-column responsive layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left column: Subtraction Top 5 + Radar & Ledger */}
          <div className="lg:col-span-5 space-y-5">
            <SubtractionList
              goals={state.goals}
              onToggleDoneToday={handleToggleGoalDone}
              onMovePool={handleMoveGoalPool}
              onAddGoal={handleAddGoal}
              onDeleteGoal={handleDeleteGoal}
            />
            <RadarPanel
              dimensions={state.dimensions}
              ledger={state.ledger}
              onDeleteLedger={handleDeleteLedger}
              onQuickLogDimension={(key) => {
                setLogTargetDim(key);
                setLogModalOpen(true);
              }}
            />
          </div>

          {/* Right column: 2x2 Asset Cards + Extension Slot */}
          <div className="lg:col-span-7 space-y-5">
            <AssetCards
              dimensions={state.dimensions}
              onToggleMilestone={handleToggleMilestone}
              onAddMilestone={handleAddMilestone}
              onDeleteMilestone={handleDeleteMilestone}
              onOpenLogForDimension={(key) => {
                setLogTargetDim(key);
                setLogModalOpen(true);
              }}
            />

            {/* Day 3 Extension Module: Pain Point 3-Gate Checker */}
            <PainPointChecker onToast={showToast} />
          </div>
        </div>
      </div>

      {/* Modals & Drawers */}
      <LogEntryModal
        open={logModalOpen}
        initialDimension={logTargetDim}
        dimensions={state.dimensions}
        onClose={() => setLogModalOpen(false)}
        onSubmit={handleAddLedger}
      />

      <ManualDrawer
        open={manualOpen}
        state={state}
        onClose={() => setManualOpen(false)}
        onUpdateSections={handleUpdateManual}
      />

      <ExportModal
        open={exportOpen}
        state={state}
        onClose={() => setExportOpen(false)}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
