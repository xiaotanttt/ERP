import { describe, it, expect } from 'vitest';
import {
  estimateEpley1RM,
  calcTargetWeight,
  calcExpectedRPE,
  calcWarmup,
} from '../calculator';

describe('estimateEpley1RM', () => {
  it('RPE 10, 1 rep → weight itself (single max)', () => {
    // effectiveReps = 1 + 0 = 1, 1RM = 100 * (1 + 1/30) ≈ 103.33
    expect(estimateEpley1RM(100, 1, 10)).toBeCloseTo(103.33, 1);
  });

  it('RPE 10, 1 rep special case: single rep at RPE10 is a true max attempt reference', () => {
    // 1 rep RPE 10 → effectiveReps = 1, not 0
    // actual 1RM test is 0 reps at RPE10 (but we never really have 0 reps)
    const result = estimateEpley1RM(100, 1, 10);
    expect(result).toBeGreaterThan(100);
  });

  it('RPE 9, 5 reps → correct 1RM', () => {
    // RIR = 1, effectiveReps = 6
    // 1RM = 100 × (1 + 6/30) = 100 × 1.2 = 120
    expect(estimateEpley1RM(100, 5, 9)).toBeCloseTo(120, 1);
  });

  it('RPE 8, 5 reps → correct 1RM', () => {
    // RIR = 2, effectiveReps = 7
    // 1RM = 100 × (1 + 7/30) ≈ 123.33
    expect(estimateEpley1RM(100, 5, 8)).toBeCloseTo(123.33, 1);
  });

  it('RPE 10, 5 reps → correct 1RM', () => {
    // RIR = 0, effectiveReps = 5
    // 1RM = 100 × (1 + 5/30) ≈ 116.67
    expect(estimateEpley1RM(100, 5, 10)).toBeCloseTo(116.67, 1);
  });

  it('RPE 7.5, 3 reps → correct 1RM', () => {
    // RIR = 2.5, effectiveReps = 5.5
    // 1RM = 100 × (1 + 5.5/30) ≈ 118.33
    expect(estimateEpley1RM(100, 3, 7.5)).toBeCloseTo(118.33, 1);
  });

  it('RPE 7, 8 reps → correct 1RM', () => {
    // RIR = 3, effectiveReps = 11
    // 1RM = 80 × (1 + 11/30) ≈ 109.33
    expect(estimateEpley1RM(80, 8, 7)).toBeCloseTo(109.33, 1);
  });

  it('handles heavy singles: 1 rep RPE 10 with 0 effective reps would be edge case', () => {
    // 0 reps is not realistic but testing: effectiveReps = 0 + 0 = 0
    // should return weight directly
    expect(estimateEpley1RM(150, 0, 10)).toBe(150);
  });
});

describe('calcTargetWeight', () => {
  it('rounds to 2.5kg with no fatigue', () => {
    // 1RM=120, intensity=0.8, fatigueCoeff=1.0 → 96 → round to 95 (2.5)
    const result = calcTargetWeight(120, 0.8, 1.0, 2.5);
    expect(result).toBe(95);
  });

  it('rounds to 5kg with no fatigue', () => {
    // 1RM=120, intensity=0.8, fatigueCoeff=1.0 → 96 → round to 95 (5)
    const result = calcTargetWeight(120, 0.8, 1.0, 5);
    expect(result).toBe(95);
  });

  it('applies fatigue coefficient (fatigued, coeff < 1)', () => {
    // 1RM=100, intensity=0.85, fatigueCoeff=0.95 → 100*0.85*0.95 = 80.75 → 80 (2.5)
    const result = calcTargetWeight(100, 0.85, 0.95, 2.5);
    expect(result).toBe(80);
  });

  it('applies recovery boost (coeff > 1)', () => {
    // 1RM=100, intensity=0.85, fatigueCoeff=1.05 → 100*0.85*1.05 = 89.25 → 90 (2.5)
    const result = calcTargetWeight(100, 0.85, 1.05, 2.5);
    expect(result).toBe(90);
  });

  it('rounds to 2.5kg with another example', () => {
    // 1RM=150, intensity=0.75, fatigueCoeff=1.0 → 112.5 → 112.5 (exact)
    const result = calcTargetWeight(150, 0.75, 1.0, 2.5);
    expect(result).toBe(112.5);
  });

  it('rounds to 5kg with different value', () => {
    // 1RM=150, intensity=0.75, fatigueCoeff=1.0 → 112.5 → 115 (5kg round)
    const result = calcTargetWeight(150, 0.75, 1.0, 5);
    expect(result).toBe(115);
  });

  it('neutral fatigue returns intensity × 1RM rounded', () => {
    // 1RM=200, intensity=0.7, fatigueCoeff=1.0 → 140 → 140
    expect(calcTargetWeight(200, 0.7, 1.0, 2.5)).toBe(140);
    expect(calcTargetWeight(200, 0.7, 1.0, 5)).toBe(140);
  });
});

describe('calcExpectedRPE', () => {
  it('high intensity low reps → high RPE', () => {
    // intensity=0.9, reps=3
    // effectiveReps = 30*(1/0.9 - 1) ≈ 3.33
    // RIR = 3.33 - 3 = 0.33, RPE = 9.67 → round to 9.5
    const rpe = calcExpectedRPE(0.9, 3);
    expect(rpe).toBe(9.5);
  });

  it('moderate intensity moderate reps', () => {
    // intensity=0.8, reps=5
    // effectiveReps = 30*(1/0.8 - 1) = 30*0.25 = 7.5
    // RIR = 7.5 - 5 = 2.5, RPE = 7.5
    const rpe = calcExpectedRPE(0.8, 5);
    expect(rpe).toBe(7.5);
  });

  it('low intensity high reps → lower RPE', () => {
    // intensity=0.7, reps=5
    // effectiveReps = 30*(1/0.7 - 1) ≈ 12.86
    // RIR = 12.86 - 5 = 7.86, RPE = 2.14 → clamped to 6
    const rpe = calcExpectedRPE(0.7, 5);
    expect(rpe).toBe(6);
  });

  it('clamps to minimum RPE 6', () => {
    const rpe = calcExpectedRPE(0.5, 3);
    expect(rpe).toBe(6);
  });

  it('clamps to maximum RPE 10', () => {
    // intensity=0.95, reps=5
    // effectiveReps = 30*(1/0.95 - 1) ≈ 1.58
    // RIR = 1.58 - 5 = -3.42, RPE = 13.42 → clamped to 10
    const rpe = calcExpectedRPE(0.95, 5);
    expect(rpe).toBe(10);
  });

  it('returns RPE in 0.5 increments', () => {
    const rpe = calcExpectedRPE(0.8, 5);
    expect(rpe % 0.5).toBe(0);
  });
});

describe('calcWarmup', () => {
  it('generates warmup sets for heavy target', () => {
    // target=140, roundUnit=2.5
    // 20, 40%=56→55, 60%=84→82.5, 80%=112→112.5
    const warmups = calcWarmup(140, 2.5);
    expect(warmups[0]).toBe(20); // bar
    expect(warmups.length).toBeGreaterThanOrEqual(3);
    expect(warmups[warmups.length - 1]).toBeLessThan(140);
  });

  it('generates warmup with 5kg rounding', () => {
    // target=140, roundUnit=5
    // 20, 40%=56→55, 60%=84→85, 80%=112→110
    const warmups = calcWarmup(140, 5);
    expect(warmups[0]).toBe(20);
    warmups.forEach((w) => {
      expect(w % 5).toBe(0);
    });
  });

  it('skips warmup sets at or below bar weight', () => {
    // target=40, roundUnit=2.5
    // 40%=16→17.5 (below 20, skip), 60%=24→25, 80%=32→32.5
    const warmups = calcWarmup(40, 2.5);
    expect(warmups[0]).toBe(20);
    warmups.slice(1).forEach((w) => {
      expect(w).toBeGreaterThan(20);
    });
  });

  it('handles light target weight (all warmups ≤ bar)', () => {
    // target=25, roundUnit=2.5
    // 40%=10, 60%=15, 80%=20 → all ≤ 20, skip all
    const warmups = calcWarmup(25, 2.5);
    expect(warmups).toEqual([20]);
  });

  it('removes duplicate warmup weights', () => {
    const warmups = calcWarmup(60, 5);
    const unique = [...new Set(warmups)];
    expect(warmups).toEqual(unique);
  });

  it('all warmup weights are below target', () => {
    const warmups = calcWarmup(100, 2.5);
    warmups.forEach((w) => {
      expect(w).toBeLessThan(100);
    });
  });
});
