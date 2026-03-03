/**
 * 板块周期化参数定义
 *
 * 三板块12周：
 * - 积累期 (Accumulation): 周1-4, 4×12, 强度 67/69/65/63
 * - 变换期 (Transmutation): 周5-8, 4×8, 强度 75/77/73/71
 * - 实现期 (Realization):   周9-12, 4×5, 强度 82/83/84/80
 *
 * 日间波动（在基础强度上加减）：拉日+0, 蹲日-2, 推日-3
 */

import type { BlockConfig, BlockPhase } from '../types';

/**
 * 获取默认的三板块配置
 */
export function getDefaultBlocks(): BlockConfig[] {
  return [
    {
      name: '积累期',
      phase: 'accumulation',
      weeks: 4,
      sets: 4,
      reps: 12,
      baseIntensities: [67, 69, 65, 63],
      expectedSRPE: 5,
    },
    {
      name: '变换期',
      phase: 'transmutation',
      weeks: 4,
      sets: 4,
      reps: 8,
      baseIntensities: [75, 77, 73, 71],
      expectedSRPE: 6,
    },
    {
      name: '实现期',
      phase: 'realization',
      weeks: 4,
      sets: 4,
      reps: 5,
      baseIntensities: [82, 83, 84, 80],
      expectedSRPE: 7,
    },
  ];
}

/**
 * 根据周数获取所在的板块配置
 *
 * @param weekNum - 第几周（1-based）
 * @param blocks - 板块配置数组
 * @returns 该周所在的板块配置，超出范围返回 null
 */
export function getBlockForWeek(
  weekNum: number,
  blocks: BlockConfig[],
): BlockConfig | null {
  if (weekNum <= 0) return null;

  let accumulated = 0;
  for (const block of blocks) {
    accumulated += block.weeks;
    if (weekNum <= accumulated) {
      return block;
    }
  }
  return null;
}

/**
 * 获取某周在其所属板块中的索引（0-based）
 *
 * @param weekNum - 第几周（1-based）
 * @param blocks - 板块配置数组
 * @returns 该周在板块内的索引，超出范围返回 -1
 */
export function getWeekIndexInBlock(
  weekNum: number,
  blocks: BlockConfig[],
): number {
  let accumulated = 0;
  for (const block of blocks) {
    if (weekNum <= accumulated + block.weeks) {
      return weekNum - accumulated - 1;
    }
    accumulated += block.weeks;
  }
  return -1;
}

/**
 * 获取某周的基础强度百分比（%1RM）
 *
 * @param weekNum - 第几周（1-based）
 * @param blocks - 板块配置数组
 * @returns 基础强度百分比，如 67 表示 67%1RM。超出范围返回 null
 */
export function getWeekIntensity(
  weekNum: number,
  blocks: BlockConfig[],
): number | null {
  const block = getBlockForWeek(weekNum, blocks);
  if (!block) return null;

  const index = getWeekIndexInBlock(weekNum, blocks);
  if (index < 0 || index >= block.baseIntensities.length) return null;

  return block.baseIntensities[index];
}

/**
 * 获取某周某训练日的实际强度百分比（应用日间波动）
 *
 * @param weekNum - 第几周（1-based）
 * @param dayWave - 日间波动值（如 拉+0, 蹲-2, 推-3）
 * @param blocks - 板块配置数组
 * @returns 实际强度百分比（如 65），以 0-1 比例返回（如 0.65）。超出范围返回 null
 */
export function getEffectiveIntensity(
  weekNum: number,
  dayWave: number,
  blocks: BlockConfig[],
): number | null {
  const baseIntensity = getWeekIntensity(weekNum, blocks);
  if (baseIntensity === null) return null;

  return (baseIntensity + dayWave) / 100;
}

/**
 * 获取某周的训练参数（组数、次数、预期sRPE）
 *
 * @param weekNum - 第几周（1-based）
 * @param blocks - 板块配置数组
 * @returns 训练参数，超出范围返回 null
 */
export function getWeekPrescription(
  weekNum: number,
  blocks: BlockConfig[],
): { sets: number; reps: number; expectedSRPE: number; phase: BlockPhase } | null {
  const block = getBlockForWeek(weekNum, blocks);
  if (!block) return null;

  return {
    sets: block.sets,
    reps: block.reps,
    expectedSRPE: block.expectedSRPE,
    phase: block.phase,
  };
}

/**
 * 计算整个周期的总周数
 */
export function getTotalWeeks(blocks: BlockConfig[]): number {
  return blocks.reduce((sum, block) => sum + block.weeks, 0);
}
