import { useEffect, useState } from 'react';
import type { TrainingLog, TrainingDay } from '../../types';
import { db } from '../../db/schema';
import { getScheduleForDate } from '../../lib/scheduler';

interface DayCell {
  date: string;
  dayNum: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  dayName?: string;
  isRest?: boolean;
  log?: TrainingLog;
}

const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

function formatMonth(year: number, month: number): string {
  return `${year}年${month + 1}月`;
}

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function CalendarPage() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth());
  const [cells, setCells] = useState<DayCell[]>([]);
  const [weeklyLoads, setWeeklyLoads] = useState<{ label: string; load: number }[]>([]);

  const todayStr = toDateStr(new Date());

  useEffect(() => {
    loadData();
  }, [year, month]);

  async function loadData() {
    const plans = await db.cyclePlans.toArray();
    const currentPlan = plans[0] ?? null;

    const allDays = await db.trainingDays.toArray();
    const dm = new Map<number, TrainingDay>();
    for (const d of allDays) if (d.id) dm.set(d.id, d);

    // Build calendar grid
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Monday-based: getDay() returns 0=Sun, we want 0=Mon
    let startOffset = firstDay.getDay() - 1;
    if (startOffset < 0) startOffset = 6;

    // Get logs for the visible range
    const gridStart = new Date(firstDay);
    gridStart.setDate(gridStart.getDate() - startOffset);
    const totalCells = startOffset + lastDay.getDate();
    const gridRows = Math.ceil(totalCells / 7);
    const gridEnd = new Date(gridStart);
    gridEnd.setDate(gridEnd.getDate() + gridRows * 7);

    const startStr = toDateStr(gridStart);
    const endStr = toDateStr(gridEnd);
    const logs = await db.trainingLogs
      .where('date')
      .between(startStr, endStr, true, true)
      .toArray();
    const logMap = new Map<string, TrainingLog>();
    for (const l of logs) logMap.set(l.date, l);

    const newCells: DayCell[] = [];
    for (let i = 0; i < gridRows * 7; i++) {
      const d = new Date(gridStart);
      d.setDate(d.getDate() + i);
      const dateStr = toDateStr(d);
      const isCurrentMonth = d.getMonth() === month;

      let dayName: string | undefined;
      let isRest: boolean | undefined;

      if (currentPlan) {
        const sched = getScheduleForDate(
          dateStr,
          currentPlan.startDate,
          currentPlan.dayOrder,
          currentPlan.restDays,
        );
        if (sched) {
          isRest = sched.isRest;
          if (sched.trainingDayId) {
            dayName = dm.get(sched.trainingDayId)?.name;
          }
        }
      }

      newCells.push({
        date: dateStr,
        dayNum: d.getDate(),
        isCurrentMonth,
        isToday: dateStr === todayStr,
        dayName,
        isRest,
        log: logMap.get(dateStr),
      });
    }
    setCells(newCells);

    // Build 4-week load chart
    await buildLoadChart();
  }

  async function buildLoadChart() {
    const loads: { label: string; load: number }[] = [];
    const today = new Date();

    for (let w = 3; w >= 0; w--) {
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() - w * 7);
      const weekStart = new Date(weekEnd);
      weekStart.setDate(weekStart.getDate() - 6);

      const startStr = toDateStr(weekStart);
      const endStr = toDateStr(weekEnd);

      const weekLogs = await db.trainingLogs
        .where('date')
        .between(startStr, endStr, true, true)
        .toArray();

      const totalLoad = weekLogs.reduce((sum, l) => sum + (l.load ?? 0), 0);

      const label = `${weekStart.getMonth() + 1}/${weekStart.getDate()}`;
      loads.push({ label, load: totalLoad });
    }

    setWeeklyLoads(loads);
  }

  function prevMonth() {
    if (month === 0) { setYear(year - 1); setMonth(11); }
    else setMonth(month - 1);
  }

  function nextMonth() {
    if (month === 11) { setYear(year + 1); setMonth(0); }
    else setMonth(month + 1);
  }

  function getSrpeColor(sRPE?: number): string {
    if (!sRPE) return 'bg-gray-600';
    if (sRPE <= 4) return 'bg-green-600';
    if (sRPE <= 6) return 'bg-yellow-600';
    if (sRPE <= 8) return 'bg-orange-500';
    return 'bg-red-600';
  }

  function getDayTypeColor(cell: DayCell): string {
    if (!cell.isCurrentMonth) return '';
    if (cell.log) return '';
    if (cell.isRest) return 'text-gray-600';
    if (!cell.dayName) return '';
    // Color by day type
    if (cell.dayName.includes('拉')) return 'text-blue-400/60';
    if (cell.dayName.includes('蹲')) return 'text-purple-400/60';
    if (cell.dayName.includes('推')) return 'text-orange-400/60';
    return 'text-gray-400/60';
  }

  const maxLoad = Math.max(...weeklyLoads.map((w) => w.load), 1);

  return (
    <div className="space-y-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="p-2 text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-bold text-white">
          {formatMonth(year, month)}
        </h1>
        <button
          onClick={nextMonth}
          className="p-2 text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="text-center text-xs text-gray-500 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => (
          <div
            key={cell.date}
            className={`relative aspect-square flex flex-col items-center justify-center rounded-lg text-sm ${
              cell.isCurrentMonth ? 'bg-gray-800' : 'bg-transparent'
            } ${cell.isToday ? 'ring-2 ring-blue-500' : ''}`}
          >
            <span
              className={`${
                cell.isCurrentMonth ? 'text-white' : 'text-gray-700'
              } ${cell.isToday ? 'font-bold' : ''}`}
            >
              {cell.dayNum}
            </span>

            {cell.isCurrentMonth && cell.log && (
              <div
                className={`w-2 h-2 rounded-full mt-0.5 ${getSrpeColor(cell.log.sRPE)}`}
                title={`sRPE ${cell.log.sRPE}`}
              />
            )}

            {cell.isCurrentMonth && !cell.log && cell.dayName && (
              <span className={`text-[9px] leading-tight truncate max-w-full px-0.5 ${getDayTypeColor(cell)}`}>
                {cell.dayName}
              </span>
            )}

            {cell.isCurrentMonth && !cell.log && cell.isRest && (
              <span className="text-[9px] text-gray-600">休</span>
            )}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-600" /> 轻松
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-yellow-600" /> 中等
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-orange-500" /> 较难
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-600" /> 极限
        </span>
      </div>

      {/* 4-week load chart */}
      <div className="bg-gray-800 rounded-xl p-4">
        <h3 className="text-sm font-medium text-gray-400 mb-3">
          近4周训练负荷 (AU)
        </h3>
        {weeklyLoads.every((w) => w.load === 0) ? (
          <p className="text-xs text-gray-600 text-center py-4">暂无负荷数据</p>
        ) : (
          <div className="flex items-end gap-2 h-24">
            {weeklyLoads.map((w, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-400">
                  {w.load > 0 ? w.load.toFixed(0) : ''}
                </span>
                <div
                  className="w-full bg-blue-500/80 rounded-t transition-all"
                  style={{
                    height: `${maxLoad > 0 ? (w.load / maxLoad) * 80 : 0}%`,
                    minHeight: w.load > 0 ? '4px' : '0px',
                  }}
                />
                <span className="text-[10px] text-gray-500">{w.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
