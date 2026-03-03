/**
 * sRPE 疲劳系数计算
 *
 * 训练日之间通过 sRPE（整体主观疲劳）传递疲劳系数。
 * 疲劳链：拉日sRPE → 蹲日系数 → 蹲日sRPE → 推日系数 → 推日sRPE →（休息×0.5）→ 拉日系数
 *
 * 公式：fatigueCoeff = clamp(1 - (实际sRPE - 预期sRPE) × 0.03 × dampening, 0.85, 1.10)
 * - 如果实际sRPE > 预期：系数 < 1（需要降重）
 * - 如果实际sRPE < 预期：系数 > 1（可以加重）
 * - 休息日后偏差衰减 50%
 */

/** 每单位 sRPE 偏差对应的系数修正量 */
const DEVIATION_RATE = 0.03;

/** 休息日后的偏差衰减因子 */
const REST_DAMPENING = 0.5;

/** 疲劳系数下限 */
const MIN_COEFF = 0.85;

/** 疲劳系数上限 */
const MAX_COEFF = 1.10;

/**
 * 计算疲劳系数
 *
 * @param prevSRPE - 上一训练日的 sRPE（1-10），null 表示无历史数据
 * @param expectedSRPE - 当前板块的预期 sRPE（积累期=5，变换期=6，实现期=7）
 * @param hasRestBuffer - 上一训练日与当前之间是否有休息日（练三休一中的休息日）
 * @returns 疲劳系数（0.85-1.10）
 */
export function calcFatigueCoeff(
  prevSRPE: number | null,
  expectedSRPE: number,
  hasRestBuffer: boolean,
): number {
  if (prevSRPE === null) return 1.0;

  const deviation = prevSRPE - expectedSRPE;
  const dampening = hasRestBuffer ? REST_DAMPENING : 1.0;
  const coeff = 1 - deviation * DEVIATION_RATE * dampening;

  return Math.max(MIN_COEFF, Math.min(MAX_COEFF, coeff));
}

/**
 * 计算训练负荷（Arbitrary Units）
 *
 * @param sRPE - 整体主观疲劳（1-10）
 * @param duration - 训练时长（分钟）
 * @returns 训练负荷 AU
 */
export function calcTrainingLoad(sRPE: number, duration: number): number {
  return sRPE * duration;
}
