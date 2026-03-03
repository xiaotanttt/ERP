/**
 * RPE 转换为 RIR（Reps In Reserve）
 * RPE 10 = 0 RIR, RPE 9 = 1 RIR, RPE 8 = 2 RIR, ...
 */
function rpeToRIR(rpe: number): number {
  return 10 - rpe;
}

/**
 * 将数值按指定单位取整
 */
function roundToUnit(value: number, unit: number): number {
  return Math.round(value / unit) * unit;
}

/**
 * 使用 Epley 公式估算 1RM
 *
 * Epley 公式: 1RM = weight × (1 + reps / 30)
 * 但需要考虑 RPE（即 RIR），实际等效次数 = reps + RIR
 *
 * 因此: 1RM = weight × (1 + (reps + RIR) / 30)
 *
 * 当 reps + RIR = 0（即 RPE10 单次）时直接返回 weight
 */
export function estimateEpley1RM(weight: number, reps: number, rpe: number): number {
  const rir = rpeToRIR(rpe);
  const effectiveReps = reps + rir;

  if (effectiveReps === 0) {
    return weight;
  }

  return weight * (1 + effectiveReps / 30);
}

/**
 * 计算目标训练重量
 *
 * @param prev1RM - 上次估算的 1RM（kg）
 * @param targetIntensity - 目标强度百分比（0-1）
 * @param fatigueCoeff - 疲劳系数（0.85-1.10），直接乘法因子。1.0 = 无疲劳
 * @param roundUnit - 取整单位（kg），如 2.5 或 5
 * @returns 取整后的目标重量（kg）
 */
export function calcTargetWeight(
  prev1RM: number,
  targetIntensity: number,
  fatigueCoeff: number,
  roundUnit: number,
): number {
  const raw = prev1RM * targetIntensity * fatigueCoeff;
  return roundToUnit(raw, roundUnit);
}

/**
 * 根据目标强度和次数反推预期 RPE
 *
 * 由 Epley 公式:
 *   intensity = 1 / (1 + effectiveReps / 30)
 *   effectiveReps = 30 × (1 / intensity - 1)
 *   RIR = effectiveReps - reps
 *   RPE = 10 - RIR
 *
 * @param targetIntensity - 目标强度百分比（0-1）
 * @param reps - 目标次数
 * @returns 预期 RPE，限制在 6-10 范围内
 */
export function calcExpectedRPE(targetIntensity: number, reps: number): number {
  const effectiveReps = 30 * (1 / targetIntensity - 1);
  const rir = effectiveReps - reps;
  const rpe = 10 - rir;

  // 限制在合理范围
  return Math.min(10, Math.max(6, Math.round(rpe * 2) / 2));
}

/**
 * 计算热身组重量
 *
 * 生成 3-4 组递增热身：空杆(20kg) → 40% → 60% → 80% 目标重量
 *
 * @param targetWeight - 正式组目标重量（kg）
 * @param roundUnit - 取整单位（kg）
 * @returns 热身组重量数组
 */
export function calcWarmup(targetWeight: number, roundUnit: number): number[] {
  const barWeight = 20;
  const percentages = [0.4, 0.6, 0.8];

  const warmups: number[] = [barWeight];

  for (const pct of percentages) {
    const w = roundToUnit(targetWeight * pct, roundUnit);
    // 跳过比空杆还轻或跟上一组相同的重量
    if (w > barWeight && w !== warmups[warmups.length - 1]) {
      warmups.push(w);
    }
  }

  return warmups;
}
