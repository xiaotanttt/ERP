import { useEffect, useState } from 'react';
import type { CyclePlan, UserSettings } from '../../types';
import { db } from '../../db/schema';
import { getAllTrainingDays } from '../../db/operations';
import type { TrainingDay } from '../../types';

const BLOCK_NAMES: Record<string, string> = {
  accumulation: '积累期',
  transmutation: '变换期',
  realization: '实现期',
};

export default function SettingsPage() {
  const [plan, setPlan] = useState<CyclePlan | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [days, setDays] = useState<TrainingDay[]>([]);
  const [editStartDate, setEditStartDate] = useState('');
  const [editRestDays, setEditRestDays] = useState('1');
  const [editRoundUnit, setEditRoundUnit] = useState('2.5');
  const [editing, setEditing] = useState(false);
  const [exportData, setExportData] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const plans = await db.cyclePlans.toArray();
    const p = plans[0] ?? null;
    setPlan(p);
    if (p) {
      setEditStartDate(p.startDate);
      setEditRestDays(p.restDays.toString());
    }

    const s = await db.userSettings.toArray();
    const us = s[0] ?? null;
    setSettings(us);
    if (us) setEditRoundUnit(us.roundUnit.toString());

    const allDays = await getAllTrainingDays();
    setDays(allDays);
  }

  function getDayName(id: number): string {
    return days.find((d) => d.id === id)?.name ?? `#${id}`;
  }

  async function handleSave() {
    if (plan?.id) {
      await db.cyclePlans.update(plan.id, {
        startDate: editStartDate,
        restDays: parseInt(editRestDays) || 1,
      });
    }

    const roundUnit = parseFloat(editRoundUnit) || 2.5;
    if (settings?.id) {
      await db.userSettings.update(settings.id, { roundUnit });
    } else {
      await db.userSettings.add({ roundUnit } as UserSettings);
    }

    await loadData();
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleExport() {
    const exercises = await db.exercises.toArray();
    const trainingDays = await db.trainingDays.toArray();
    const trainingLogs = await db.trainingLogs.toArray();
    const cyclePlans = await db.cyclePlans.toArray();
    const userSettings = await db.userSettings.toArray();

    const data = {
      exportDate: new Date().toISOString(),
      version: 1,
      exercises,
      trainingDays,
      trainingLogs,
      cyclePlans,
      userSettings,
    };

    const json = JSON.stringify(data, null, 2);
    setExportData(json);

    // Also trigger download
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rpe-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);

        // Clear existing data
        await db.exercises.clear();
        await db.trainingDays.clear();
        await db.trainingLogs.clear();
        await db.cyclePlans.clear();
        await db.userSettings.clear();

        // Import
        if (data.exercises?.length) await db.exercises.bulkAdd(data.exercises);
        if (data.trainingDays?.length) await db.trainingDays.bulkAdd(data.trainingDays);
        if (data.trainingLogs?.length) await db.trainingLogs.bulkAdd(data.trainingLogs);
        if (data.cyclePlans?.length) await db.cyclePlans.bulkAdd(data.cyclePlans);
        if (data.userSettings?.length) await db.userSettings.bulkAdd(data.userSettings);

        await loadData();
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch {
        alert('导入失败，请检查文件格式');
      }
    };
    input.click();
  }

  async function handleReset() {
    if (!confirm('确定要清除所有数据？此操作不可恢复！')) return;
    await db.exercises.clear();
    await db.trainingDays.clear();
    await db.trainingLogs.clear();
    await db.cyclePlans.clear();
    await db.userSettings.clear();
    window.location.reload();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-white">设置</h1>

      {saved && (
        <div className="bg-green-900/30 border border-green-800 rounded-lg p-3 text-green-400 text-sm">
          保存成功
        </div>
      )}

      {/* Cycle settings */}
      <div className="bg-gray-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-400">周期设置</h3>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              编辑
            </button>
          )}
        </div>

        {editing ? (
          <>
            <div>
              <label className="text-xs text-gray-500 block mb-1">起始日期</label>
              <input
                type="date"
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">
                每轮休息天数
              </label>
              <input
                type="number"
                value={editRestDays}
                onChange={(e) => setEditRestDays(e.target.value)}
                min={0}
                max={7}
                className="w-full bg-gray-700 text-white rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">
                默认取整单位 (kg)
              </label>
              <div className="flex gap-2">
                {[1.25, 2.5, 5].map((u) => (
                  <button
                    key={u}
                    onClick={() => setEditRoundUnit(u.toString())}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      parseFloat(editRoundUnit) === u
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(false)}
                className="flex-1 py-2 rounded-lg bg-gray-700 text-gray-300 text-sm hover:bg-gray-600 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition-colors"
              >
                保存
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">起始日期</span>
              <span className="text-white">{plan?.startDate ?? '未设置'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">训练日顺序</span>
              <span className="text-white">
                {plan?.dayOrder.map((id) => getDayName(id)).join(' → ') ?? '未设置'}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">每轮休息</span>
              <span className="text-white">{plan?.restDays ?? 1} 天</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">默认取整</span>
              <span className="text-white">{settings?.roundUnit ?? 2.5} kg</span>
            </div>
          </>
        )}
      </div>

      {/* Block config (read-only) */}
      {plan && (
        <div className="bg-gray-800 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-medium text-gray-400">板块配置</h3>
          {plan.blocks.map((block, i) => (
            <div key={i} className="bg-gray-700/50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-white text-sm font-medium">
                  {BLOCK_NAMES[block.phase] ?? block.name}
                </span>
                <span className="text-xs text-gray-500">
                  {block.weeks}周
                </span>
              </div>
              <div className="text-xs text-gray-400 space-y-0.5">
                <div>{block.sets}组 × {block.reps}次</div>
                <div>
                  强度: {block.baseIntensities.map((i) => `${i}%`).join(' / ')}
                </div>
                <div>预期 sRPE: {block.expectedSRPE}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Data management */}
      <div className="bg-gray-800 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-medium text-gray-400">数据管理</h3>
        <button
          onClick={handleExport}
          className="w-full py-2.5 rounded-lg bg-gray-700 text-white text-sm font-medium hover:bg-gray-600 transition-colors"
        >
          导出数据 (JSON)
        </button>
        <button
          onClick={handleImport}
          className="w-full py-2.5 rounded-lg bg-gray-700 text-white text-sm font-medium hover:bg-gray-600 transition-colors"
        >
          导入数据
        </button>
        <button
          onClick={handleReset}
          className="w-full py-2.5 rounded-lg bg-red-900/30 text-red-400 text-sm font-medium hover:bg-red-900/50 transition-colors"
        >
          清除所有数据
        </button>
      </div>

      {/* Export preview */}
      {exportData && (
        <div className="bg-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-400">导出预览</h3>
            <button
              onClick={() => setExportData(null)}
              className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              关闭
            </button>
          </div>
          <pre className="text-xs text-gray-400 bg-gray-900 rounded-lg p-3 overflow-auto max-h-48">
            {exportData.slice(0, 2000)}
            {exportData.length > 2000 && '\n...'}
          </pre>
        </div>
      )}
    </div>
  );
}
