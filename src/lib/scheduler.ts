/**
 * 练三休一日历计算
 *
 * 训练日按固定顺序循环（如 拉-蹲-推），每轮之间插入休息日。
 * 例如：拉-蹲-推-休-拉-蹲-推-休-...
 */

/** 日历中某一天的安排 */
export interface ScheduleDay {
  /** 日期 ISO string（YYYY-MM-DD） */
  date: string;
  /** 训练日模板 ID，null 表示休息日 */
  trainingDayId: number | null;
  /** 该天在周期中的第几周（1-based） */
  weekNum: number;
  /** 是否为休息日 */
  isRest: boolean;
}

/**
 * 将 Date 格式化为 YYYY-MM-DD
 */
function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 解析 YYYY-MM-DD 为 Date（UTC 午夜）
 */
function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * 计算两个日期之间的天数差
 */
function daysBetween(a: Date, b: Date): number {
  const msPerDay = 86400000;
  return Math.floor((b.getTime() - a.getTime()) / msPerDay);
}

/**
 * 生成训练日历
 *
 * @param startDate - 周期起始日期（YYYY-MM-DD）
 * @param dayOrder - 训练日模板 ID 的顺序（如 [拉日ID, 蹲日ID, 推日ID]）
 * @param restDays - 每轮循环后的休息天数（默认 1）
 * @param totalDays - 生成的总天数
 * @returns 日历数组
 */
export function generateSchedule(
  startDate: string,
  dayOrder: number[],
  restDays: number,
  totalDays: number,
): ScheduleDay[] {
  const start = parseDate(startDate);
  const cycleLength = dayOrder.length + restDays;
  const schedule: ScheduleDay[] = [];

  for (let i = 0; i < totalDays; i++) {
    const current = new Date(start);
    current.setDate(current.getDate() + i);

    const posInCycle = i % cycleLength;
    const isRest = posInCycle >= dayOrder.length;
    const trainingDayId = isRest ? null : dayOrder[posInCycle];

    // 周数：每7天为一周
    const weekNum = Math.floor(i / 7) + 1;

    schedule.push({
      date: formatDate(current),
      trainingDayId,
      weekNum,
      isRest,
    });
  }

  return schedule;
}

/**
 * 获取指定日期的训练安排
 *
 * @param targetDate - 查询日期（YYYY-MM-DD）
 * @param startDate - 周期起始日期（YYYY-MM-DD）
 * @param dayOrder - 训练日模板 ID 的顺序
 * @param restDays - 每轮循环后的休息天数
 * @returns 该日安排，如果在起始日期之前则返回 null
 */
export function getScheduleForDate(
  targetDate: string,
  startDate: string,
  dayOrder: number[],
  restDays: number,
): ScheduleDay | null {
  const start = parseDate(startDate);
  const target = parseDate(targetDate);
  const offset = daysBetween(start, target);

  if (offset < 0) return null;

  const cycleLength = dayOrder.length + restDays;
  const posInCycle = offset % cycleLength;
  const isRest = posInCycle >= dayOrder.length;
  const trainingDayId = isRest ? null : dayOrder[posInCycle];
  const weekNum = Math.floor(offset / 7) + 1;

  return {
    date: targetDate,
    trainingDayId,
    weekNum,
    isRest,
  };
}

/**
 * 判断两个训练日之间是否有休息日缓冲
 *
 * 在练三休一中：前三天训练日之间无休息缓冲，第三天到下一轮第一天之间有休息缓冲。
 *
 * @param prevDayIndex - 上一训练日在 dayOrder 中的索引
 * @param currDayIndex - 当前训练日在 dayOrder 中的索引
 * @param restDays - 每轮循环后的休息天数
 * @returns 是否有休息日缓冲
 */
export function hasRestBetween(
  prevDayIndex: number,
  currDayIndex: number,
  restDays: number,
): boolean {
  // 如果当前在上一个之后（同一轮），没有休息
  // 如果当前在上一个之前或相同位置（跨轮），有休息日
  return currDayIndex <= prevDayIndex && restDays > 0;
}
