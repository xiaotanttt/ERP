/** 动作定义 */
export interface Exercise {
  id?: number;
  name: string;
  /** 是否启用自动调节 */
  autoRegulate: boolean;
  /** 取整单位（kg），覆盖全局设置；如 2.5 或 5 */
  roundUnit?: number;
  /** 最近估算的 1RM（kg） */
  latestEstimated1RM?: number;
  /** 初始建议重量（kg），用于尚无历史数据时 */
  initialWeight?: number;
}

/** 训练日模板中的动作槽位 */
export interface ExerciseSlot {
  exerciseId: number;
  /** 排序 */
  order: number;
}

/** 训练日模板 */
export interface TrainingDay {
  id?: number;
  name: string;
  /** 日间波动值（在目标强度%上加减），如 拉+0, 蹲-2, 推-3 */
  dayWave: number;
  exercises: ExerciseSlot[];
}

/** 板块阶段类型 */
export type BlockPhase = 'accumulation' | 'transmutation' | 'realization';

/** 单个动作的训练记录条目 */
export interface ExerciseEntry {
  exerciseId: number;
  /** 是否启用自动调节 */
  autoRegulated: boolean;

  // ─── 自动调节动作字段 ───
  /** 系统计算的目标重量 */
  targetWeight?: number;
  /** 实际使用重量（可覆盖目标） */
  actualWeight?: number;
  /** 该板块规定次数 */
  prescribedReps?: number;
  /** 规定组数 */
  prescribedSets?: number;
  /** 训练后填入的 RPE（1-10，支持半格） */
  rpe?: number;
  /** Epley 估算的 1RM */
  estimated1RM?: number;

  // ─── 记录模式动作字段 ───
  /** 自由文本记录，如 "10kg 3×15" */
  note?: string;
}

/** 训练日志 */
export interface TrainingLog {
  id?: number;
  /** 关联的训练日模板 ID */
  trainingDayId: number;
  /** 训练日期 ISO string */
  date: string;
  /** 第几周（1-12） */
  weekNum: number;
  /** 所处板块阶段 */
  blockPhase: BlockPhase;

  entries: ExerciseEntry[];

  /** 整体主观疲劳 sRPE（1-10），训练结束后填 */
  sRPE?: number;
  /** 训练时长（分钟） */
  duration?: number;
  /** 训练负荷 = sRPE × duration (AU) */
  load?: number;
  /** 从上一训练日 sRPE 计算得出的疲劳系数（0.85-1.10） */
  fatigueCoeff: number;
}

/** 周期中的阶段配置 */
export interface BlockConfig {
  /** 阶段名称，如 "积累期"、"变换期"、"实现期" */
  name: string;
  /** 板块阶段类型 */
  phase: BlockPhase;
  /** 持续周数 */
  weeks: number;
  /** 每组组数 */
  sets: number;
  /** 每组次数 */
  reps: number;
  /** 各周基础强度 %1RM（如 [67, 69, 65, 63]） */
  baseIntensities: number[];
  /** 预期 sRPE */
  expectedSRPE: number;
}

/** 周期计划 */
export interface CyclePlan {
  id?: number;
  name: string;
  /** 周期起始日期 ISO string */
  startDate: string;
  /** 训练日顺序（训练日模板 ID 列表），如 [拉日ID, 蹲日ID, 推日ID] */
  dayOrder: number[];
  /** 每轮循环中的休息天数（默认 1） */
  restDays: number;
  /** 板块配置 */
  blocks: BlockConfig[];
}

/** 用户全局设置 */
export interface UserSettings {
  id?: number;
  /** 全局默认取整单位（kg），如 2.5 */
  roundUnit: number;
}
