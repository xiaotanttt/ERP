import { useEffect, useState } from 'react';
import './index.css';
import WorkoutFlow from './components/TodayWorkout/WorkoutFlow';
import CalendarPage from './components/Calendar/CalendarPage';
import ExerciseLibraryPage from './components/ExerciseLibrary/ExerciseLibraryPage';
import SettingsPage from './components/Settings/SettingsPage';
import BottomNav from './components/Layout/BottomNav';
import { useAppStore } from './stores/appStore';
import { useWorkoutStore } from './stores/workoutStore';
import { db } from './db/schema';
import { getDefaultBlocks } from './lib/periodization';
import {
  getScheduleForDate,
  hasRestBetween,
} from './lib/scheduler';
import {
  getBlockForWeek,
  getEffectiveIntensity,
  getWeekPrescription,
} from './lib/periodization';
import { calcFatigueCoeff } from './lib/fatigue';
import type { CyclePlan, Exercise, TrainingDay } from './types';

function formatToday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function App() {
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [tomorrowDayName, setTomorrowDayName] = useState<string | null>(null);
  const currentPage = useAppStore((s) => s.currentPage);
  const initWorkout = useWorkoutStore((s) => s.initWorkout);
  const setRestDay = useWorkoutStore((s) => s.setRestDay);

  useEffect(() => {
    loadTodayWorkout();
  }, []);

  async function loadTodayWorkout() {
    try {
      const today = formatToday();

      // Check if we have a cycle plan
      const plans = await db.cyclePlans.toArray();
      if (plans.length === 0) {
        setNeedsSetup(true);
        setLoading(false);
        return;
      }

      const plan: CyclePlan = plans[0];
      const blocks = plan.blocks;

      // Check if today's workout already completed
      const existingLogs = await db.trainingLogs
        .where('date')
        .equals(today)
        .toArray();

      if (existingLogs.length > 0) {
        // Today already trained — show summary
        useWorkoutStore.setState({
          phase: 'summary',
          completedLog: existingLogs[0],
          date: today,
        });
        setLoading(false);
        return;
      }

      // Get today's schedule
      const schedule = getScheduleForDate(
        today,
        plan.startDate,
        plan.dayOrder,
        plan.restDays,
      );

      // Load tomorrow preview
      await loadTomorrowPreview(plan);

      if (!schedule || schedule.isRest) {
        setRestDay();
        useWorkoutStore.setState({ date: today });
        setLoading(false);
        return;
      }

      // Load the training day template
      const trainingDay = await db.trainingDays.get(schedule.trainingDayId!);
      if (!trainingDay) {
        setNeedsSetup(true);
        setLoading(false);
        return;
      }

      // Load exercises
      const exerciseIds = trainingDay.exercises.map((s) => s.exerciseId);
      const exercises: Exercise[] = [];
      for (const id of exerciseIds) {
        const ex = await db.exercises.get(id);
        if (ex) exercises.push(ex);
      }

      // Get week prescription
      const prescription = getWeekPrescription(schedule.weekNum, blocks);
      if (!prescription) {
        setNeedsSetup(true);
        setLoading(false);
        return;
      }

      // Calculate effective intensity with day wave
      const intensity = getEffectiveIntensity(
        schedule.weekNum,
        trainingDay.dayWave,
        blocks,
      );

      // Calculate fatigue coefficient from previous sRPE
      const logs = await db.trainingLogs
        .where('date')
        .below(today)
        .reverse()
        .limit(1)
        .toArray();

      const prevLog = logs[0];
      const block = getBlockForWeek(schedule.weekNum, blocks);
      const expectedSRPE = block?.expectedSRPE ?? 5;

      // Determine if there's a rest buffer
      const dayIndex = plan.dayOrder.indexOf(schedule.trainingDayId!);
      let restBuffer = false;
      if (prevLog) {
        const prevDayIndex = plan.dayOrder.indexOf(prevLog.trainingDayId);
        restBuffer = hasRestBetween(prevDayIndex, dayIndex, plan.restDays);
      }

      const fatigueCoeff = calcFatigueCoeff(
        prevLog?.sRPE ?? null,
        expectedSRPE,
        restBuffer,
      );

      // Get round unit from settings or default
      const settings = await db.userSettings.toArray();
      const roundUnit = settings[0]?.roundUnit ?? 2.5;

      initWorkout({
        trainingDay,
        exercises,
        weekNum: schedule.weekNum,
        blockPhase: prescription.phase,
        fatigueCoeff,
        date: today,
        prescribedSets: prescription.sets,
        prescribedReps: prescription.reps,
        effectiveIntensity: intensity ?? 0.7,
        roundUnit,
      });

      setLoading(false);
    } catch (err) {
      console.error('Failed to load workout:', err);
      setNeedsSetup(true);
      setLoading(false);
    }
  }

  async function loadTomorrowPreview(plan: CyclePlan) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

    const tomorrowSchedule = getScheduleForDate(
      tomorrowStr,
      plan.startDate,
      plan.dayOrder,
      plan.restDays,
    );

    if (tomorrowSchedule && !tomorrowSchedule.isRest && tomorrowSchedule.trainingDayId) {
      const day = await db.trainingDays.get(tomorrowSchedule.trainingDayId);
      setTomorrowDayName(day?.name ?? null);
    } else if (tomorrowSchedule?.isRest) {
      setTomorrowDayName('休息日');
    }
  }

  async function seedDemoData() {
    const addEx = (data: Omit<Exercise, 'id'>) =>
      db.exercises.add(data as Exercise) as Promise<number>;
    const addDay = (data: Omit<TrainingDay, 'id'>) =>
      db.trainingDays.add(data as TrainingDay) as Promise<number>;

    const pullExIds = [
      await addEx({ name: '硬拉', autoRegulate: true, roundUnit: 2.5, initialWeight: 100 }),
      await addEx({ name: '杠铃划船', autoRegulate: true, roundUnit: 2.5, initialWeight: 60 }),
      await addEx({ name: '二头弯举', autoRegulate: false }),
    ];
    const squatExIds = [
      await addEx({ name: '深蹲', autoRegulate: true, roundUnit: 2.5, initialWeight: 80 }),
      await addEx({ name: '罗马尼亚硬拉', autoRegulate: true, roundUnit: 2.5, initialWeight: 70 }),
      await addEx({ name: '腿弯举', autoRegulate: false }),
    ];
    const pushExIds = [
      await addEx({ name: '卧推', autoRegulate: true, roundUnit: 2.5, initialWeight: 60 }),
      await addEx({ name: '肩推', autoRegulate: true, roundUnit: 2.5, initialWeight: 40 }),
      await addEx({ name: '三头下压', autoRegulate: false }),
    ];

    const pullDayId = await addDay({
      name: '拉日', dayWave: 0,
      exercises: pullExIds.map((id, i) => ({ exerciseId: id, order: i })),
    });
    const squatDayId = await addDay({
      name: '蹲日', dayWave: -2,
      exercises: squatExIds.map((id, i) => ({ exerciseId: id, order: i })),
    });
    const pushDayId = await addDay({
      name: '推日', dayWave: -3,
      exercises: pushExIds.map((id, i) => ({ exerciseId: id, order: i })),
    });

    const today = formatToday();
    await db.cyclePlans.add({
      name: '默认周期',
      startDate: today,
      dayOrder: [pullDayId, squatDayId, pushDayId],
      restDays: 1,
      blocks: getDefaultBlocks(),
    } as CyclePlan);

    await db.userSettings.add({ roundUnit: 2.5 });

    setNeedsSetup(false);
    setLoading(true);
    await loadTodayWorkout();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-gray-400">加载中...</div>
      </div>
    );
  }

  if (needsSetup) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">{'\u{1F4AA}'}</div>
          <h1 className="text-2xl font-bold text-white mb-2">
            RPE 自动调节训练
          </h1>
          <p className="text-gray-400 mb-6">
            基于 RIR-RPE + Epley 公式的智能训练系统
          </p>
          <button
            onClick={seedDemoData}
            className="w-full py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 transition-colors"
          >
            使用默认模板开始
          </button>
          <p className="text-gray-600 text-xs mt-3">
            拉-蹲-推 练三休一，12周三板块周期
          </p>
        </div>
      </div>
    );
  }

  function renderPage() {
    switch (currentPage) {
      case 'workout':
        return <WorkoutFlow tomorrowDayName={tomorrowDayName} />;
      case 'calendar':
        return <CalendarPage />;
      case 'exercises':
        return <ExerciseLibraryPage />;
      case 'settings':
        return <SettingsPage />;
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 pb-20">
      <div className="p-4 max-w-lg mx-auto">
        {renderPage()}
      </div>
      <BottomNav />
    </div>
  );
}

export default App;
