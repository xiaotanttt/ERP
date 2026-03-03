import { describe, it, expect } from 'vitest';
import {
  getDefaultBlocks,
  getBlockForWeek,
  getWeekIndexInBlock,
  getWeekIntensity,
  getEffectiveIntensity,
  getWeekPrescription,
  getTotalWeeks,
} from '../periodization';

const blocks = getDefaultBlocks();

describe('getDefaultBlocks', () => {
  it('returns 3 blocks', () => {
    expect(blocks).toHaveLength(3);
  });

  it('has correct phases', () => {
    expect(blocks[0].phase).toBe('accumulation');
    expect(blocks[1].phase).toBe('transmutation');
    expect(blocks[2].phase).toBe('realization');
  });

  it('has 4 weeks per block', () => {
    blocks.forEach((b) => expect(b.weeks).toBe(4));
  });

  it('has correct rep schemes', () => {
    expect(blocks[0].reps).toBe(12);
    expect(blocks[1].reps).toBe(8);
    expect(blocks[2].reps).toBe(5);
  });

  it('all blocks have 4 sets', () => {
    blocks.forEach((b) => expect(b.sets).toBe(4));
  });

  it('has 4 intensity values per block', () => {
    blocks.forEach((b) => expect(b.baseIntensities).toHaveLength(4));
  });

  it('has increasing expected sRPE', () => {
    expect(blocks[0].expectedSRPE).toBe(5);
    expect(blocks[1].expectedSRPE).toBe(6);
    expect(blocks[2].expectedSRPE).toBe(7);
  });
});

describe('getBlockForWeek', () => {
  it('week 1-4 → accumulation', () => {
    for (let w = 1; w <= 4; w++) {
      expect(getBlockForWeek(w, blocks)?.phase).toBe('accumulation');
    }
  });

  it('week 5-8 → transmutation', () => {
    for (let w = 5; w <= 8; w++) {
      expect(getBlockForWeek(w, blocks)?.phase).toBe('transmutation');
    }
  });

  it('week 9-12 → realization', () => {
    for (let w = 9; w <= 12; w++) {
      expect(getBlockForWeek(w, blocks)?.phase).toBe('realization');
    }
  });

  it('week 0 or negative → null', () => {
    expect(getBlockForWeek(0, blocks)).toBeNull();
    expect(getBlockForWeek(-1, blocks)).toBeNull();
  });

  it('week 13 → null (beyond cycle)', () => {
    expect(getBlockForWeek(13, blocks)).toBeNull();
  });
});

describe('getWeekIndexInBlock', () => {
  it('week 1 → index 0 in accumulation', () => {
    expect(getWeekIndexInBlock(1, blocks)).toBe(0);
  });

  it('week 4 → index 3 in accumulation', () => {
    expect(getWeekIndexInBlock(4, blocks)).toBe(3);
  });

  it('week 5 → index 0 in transmutation', () => {
    expect(getWeekIndexInBlock(5, blocks)).toBe(0);
  });

  it('week 12 → index 3 in realization', () => {
    expect(getWeekIndexInBlock(12, blocks)).toBe(3);
  });

  it('week 13 → -1 (out of range)', () => {
    expect(getWeekIndexInBlock(13, blocks)).toBe(-1);
  });
});

describe('getWeekIntensity', () => {
  it('accumulation weeks return correct intensities', () => {
    expect(getWeekIntensity(1, blocks)).toBe(67);
    expect(getWeekIntensity(2, blocks)).toBe(69);
    expect(getWeekIntensity(3, blocks)).toBe(65);
    expect(getWeekIntensity(4, blocks)).toBe(63);
  });

  it('transmutation weeks return correct intensities', () => {
    expect(getWeekIntensity(5, blocks)).toBe(75);
    expect(getWeekIntensity(6, blocks)).toBe(77);
    expect(getWeekIntensity(7, blocks)).toBe(73);
    expect(getWeekIntensity(8, blocks)).toBe(71);
  });

  it('realization weeks return correct intensities', () => {
    expect(getWeekIntensity(9, blocks)).toBe(82);
    expect(getWeekIntensity(10, blocks)).toBe(83);
    expect(getWeekIntensity(11, blocks)).toBe(84);
    expect(getWeekIntensity(12, blocks)).toBe(80);
  });

  it('out of range returns null', () => {
    expect(getWeekIntensity(0, blocks)).toBeNull();
    expect(getWeekIntensity(13, blocks)).toBeNull();
  });
});

describe('getEffectiveIntensity', () => {
  it('pull day (+0 wave): same as base', () => {
    // Week 1, base=67, wave=0 → 67/100 = 0.67
    expect(getEffectiveIntensity(1, 0, blocks)).toBeCloseTo(0.67, 2);
  });

  it('squat day (-2 wave): reduced', () => {
    // Week 1, base=67, wave=-2 → 65/100 = 0.65
    expect(getEffectiveIntensity(1, -2, blocks)).toBeCloseTo(0.65, 2);
  });

  it('push day (-3 wave): further reduced', () => {
    // Week 1, base=67, wave=-3 → 64/100 = 0.64
    expect(getEffectiveIntensity(1, -3, blocks)).toBeCloseTo(0.64, 2);
  });

  it('realization high intensity with wave', () => {
    // Week 11, base=84, wave=0 → 0.84
    expect(getEffectiveIntensity(11, 0, blocks)).toBeCloseTo(0.84, 2);
    // Week 11, wave=-2 → 0.82
    expect(getEffectiveIntensity(11, -2, blocks)).toBeCloseTo(0.82, 2);
  });

  it('out of range returns null', () => {
    expect(getEffectiveIntensity(13, 0, blocks)).toBeNull();
  });
});

describe('getWeekPrescription', () => {
  it('accumulation: 4×12, sRPE=5', () => {
    const p = getWeekPrescription(1, blocks);
    expect(p).toEqual({ sets: 4, reps: 12, expectedSRPE: 5, phase: 'accumulation' });
  });

  it('transmutation: 4×8, sRPE=6', () => {
    const p = getWeekPrescription(6, blocks);
    expect(p).toEqual({ sets: 4, reps: 8, expectedSRPE: 6, phase: 'transmutation' });
  });

  it('realization: 4×5, sRPE=7', () => {
    const p = getWeekPrescription(10, blocks);
    expect(p).toEqual({ sets: 4, reps: 5, expectedSRPE: 7, phase: 'realization' });
  });

  it('out of range returns null', () => {
    expect(getWeekPrescription(13, blocks)).toBeNull();
  });
});

describe('getTotalWeeks', () => {
  it('default blocks total 12 weeks', () => {
    expect(getTotalWeeks(blocks)).toBe(12);
  });

  it('custom blocks sum correctly', () => {
    const custom = [
      { ...blocks[0], weeks: 3 },
      { ...blocks[1], weeks: 5 },
    ];
    expect(getTotalWeeks(custom)).toBe(8);
  });
});
