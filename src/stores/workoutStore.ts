import { create } from 'zustand';
import type {
  Exercise,
  ExerciseEntry,
  TrainingDay,
  TrainingLog,
  BlockPhase,
} from '../types';
import { estimateEpley1RM, calcTargetWeight, calcWarmup } from '../lib/calculator';
import { calcTrainingLoad } from '../lib/fatigue';

/** 单个动作卡片的运行时状态 */
export interface ExerciseCardState {
  exercise: Exercise;
  entry: ExerciseEntry;
  warmupWeights: number[];
  /** 是否已完成填写 */
  completed: boolean;
}

/** 训练流程的阶段 */
export type WorkoutPhase = 'training' | 'srpe' | 'summary' | 'rest';

interface WorkoutState {
  // ─── 当前训练元数据 ───
  phase: WorkoutPhase;
  trainingDay: TrainingDay | null;
  weekNum: number;
  blockPhase: BlockPhase;
  fatigueCoeff: number;
  date: string;

  // ─── 动作卡片列表 ───
  cards: ExerciseCardState[];
  activeCardIndex: number;

  // ─── sRPE 对话框 ───
  sRPE: number | null;
  duration: number | null;

  // ─── 完成的日志 ───
  completedLog: TrainingLog | null;

  // ─── Actions ───
  /** 初始化今日训练 */
  initWorkout: (params: {
    trainingDay: TrainingDay;
    exercises: Exercise[];
    weekNum: number;
    blockPhase: BlockPhase;
    fatigueCoeff: number;
    date: string;
    prescribedSets: number;
    prescribedReps: number;
    effectiveIntensity: number;
    roundUnit: number;
  }) => void;

  /** 设置为休息日 */
  setRestDay: () => void;

  /** 更新某个动作的实际重量 */
  updateActualWeight: (index: number, weight: number) => void;

  /** 更新某个动作的 RPE */
  updateRPE: (index: number, rpe: number) => void;

  /** 更新记录模式动作的备注 */
  updateNote: (index: number, note: string) => void;

  /** 标记动作完成 */
  completeCard: (index: number) => void;

  /** 进入下一个动作 */
  nextCard: () => void;

  /** 设置活跃的卡片索引 */
  setActiveCard: (index: number) => void;

  /** 所有动作完成，显示 sRPE 对话框 */
  showSRPEDialog: () => void;

  /** 设置 sRPE */
  setSRPE: (value: number) => void;

  /** 设置训练时长 */
  setDuration: (value: number) => void;

  /** 完成训练，生成日志 */
  finishWorkout: () => TrainingLog | null;

  /** 重置状态 */
  reset: () => void;
}

const initialState = {
  phase: 'rest' as WorkoutPhase,
  trainingDay: null,
  weekNum: 1,
  blockPhase: 'accumulation' as BlockPhase,
  fatigueCoeff: 1.0,
  date: '',
  cards: [],
  activeCardIndex: 0,
  sRPE: null,
  duration: null,
  completedLog: null,
};

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  ...initialState,

  initWorkout: ({
    trainingDay,
    exercises,
    weekNum,
    blockPhase,
    fatigueCoeff,
    date,
    prescribedSets,
    prescribedReps,
    effectiveIntensity,
    roundUnit,
  }) => {
    const sortedSlots = [...trainingDay.exercises].sort(
      (a, b) => a.order - b.order,
    );

    const cards: ExerciseCardState[] = sortedSlots.map((slot) => {
      const exercise = exercises.find((e) => e.id === slot.exerciseId);
      if (!exercise) {
        // Fallback for missing exercise
        return {
          exercise: {
            id: slot.exerciseId,
            name: '未知动作',
            autoRegulate: false,
          },
          entry: {
            exerciseId: slot.exerciseId,
            autoRegulated: false,
            note: '',
          },
          warmupWeights: [],
          completed: false,
        };
      }

      const exRoundUnit = exercise.roundUnit ?? roundUnit;

      if (exercise.autoRegulate) {
        const prev1RM =
          exercise.latestEstimated1RM ?? exercise.initialWeight ?? 0;
        const targetWeight =
          prev1RM > 0
            ? calcTargetWeight(
                prev1RM,
                effectiveIntensity,
                fatigueCoeff,
                exRoundUnit,
              )
            : 0;
        const warmupWeights =
          targetWeight > 0 ? calcWarmup(targetWeight, exRoundUnit) : [];

        return {
          exercise,
          entry: {
            exerciseId: exercise.id!,
            autoRegulated: true,
            targetWeight,
            actualWeight: targetWeight,
            prescribedSets,
            prescribedReps,
          },
          warmupWeights,
          completed: false,
        };
      } else {
        return {
          exercise,
          entry: {
            exerciseId: exercise.id!,
            autoRegulated: false,
            note: '',
          },
          warmupWeights: [],
          completed: false,
        };
      }
    });

    set({
      phase: 'training',
      trainingDay,
      weekNum,
      blockPhase,
      fatigueCoeff,
      date,
      cards,
      activeCardIndex: 0,
      sRPE: null,
      duration: null,
      completedLog: null,
    });
  },

  setRestDay: () => {
    set({ ...initialState, phase: 'rest' });
  },

  updateActualWeight: (index, weight) => {
    set((state) => {
      const cards = [...state.cards];
      const card = { ...cards[index] };
      card.entry = { ...card.entry, actualWeight: weight };
      cards[index] = card;
      return { cards };
    });
  },

  updateRPE: (index, rpe) => {
    set((state) => {
      const cards = [...state.cards];
      const card = { ...cards[index] };
      const entry = { ...card.entry, rpe };

      // Auto-calculate 1RM if we have weight and reps
      if (entry.actualWeight && entry.prescribedReps && rpe) {
        entry.estimated1RM = estimateEpley1RM(
          entry.actualWeight,
          entry.prescribedReps,
          rpe,
        );
      }

      card.entry = entry;
      cards[index] = card;
      return { cards };
    });
  },

  updateNote: (index, note) => {
    set((state) => {
      const cards = [...state.cards];
      const card = { ...cards[index] };
      card.entry = { ...card.entry, note };
      cards[index] = card;
      return { cards };
    });
  },

  completeCard: (index) => {
    set((state) => {
      const cards = [...state.cards];
      const card = { ...cards[index] };
      card.completed = true;
      cards[index] = card;
      return { cards };
    });
  },

  nextCard: () => {
    const { activeCardIndex, cards } = get();
    if (activeCardIndex < cards.length - 1) {
      set({ activeCardIndex: activeCardIndex + 1 });
    }
  },

  setActiveCard: (index) => {
    set({ activeCardIndex: index });
  },

  showSRPEDialog: () => {
    set({ phase: 'srpe' });
  },

  setSRPE: (value) => {
    set({ sRPE: value });
  },

  setDuration: (value) => {
    set({ duration: value });
  },

  finishWorkout: () => {
    const state = get();
    if (!state.trainingDay || state.sRPE === null) return null;

    const load =
      state.sRPE && state.duration
        ? calcTrainingLoad(state.sRPE, state.duration)
        : undefined;

    const log: TrainingLog = {
      trainingDayId: state.trainingDay.id!,
      date: state.date,
      weekNum: state.weekNum,
      blockPhase: state.blockPhase,
      entries: state.cards.map((c) => c.entry),
      sRPE: state.sRPE,
      duration: state.duration ?? undefined,
      load,
      fatigueCoeff: state.fatigueCoeff,
    };

    set({ phase: 'summary', completedLog: log });
    return log;
  },

  reset: () => {
    set(initialState);
  },
}));
