import { describe, it, expect } from 'vitest';
import { calcFatigueCoeff, calcTrainingLoad } from '../fatigue';

describe('calcFatigueCoeff', () => {
  it('returns 1.0 when no previous sRPE', () => {
    expect(calcFatigueCoeff(null, 5, false)).toBe(1.0);
  });

  it('returns 1.0 when sRPE matches expected', () => {
    expect(calcFatigueCoeff(5, 5, false)).toBe(1.0);
  });

  it('reduces weight when sRPE exceeds expected (fatigued)', () => {
    // sRPE=7, expected=5, deviation=2, coeff = 1 - 2*0.03 = 0.94
    expect(calcFatigueCoeff(7, 5, false)).toBeCloseTo(0.94, 2);
  });

  it('increases weight when sRPE below expected (well recovered)', () => {
    // sRPE=3, expected=5, deviation=-2, coeff = 1 - (-2)*0.03 = 1.06
    expect(calcFatigueCoeff(3, 5, false)).toBeCloseTo(1.06, 2);
  });

  it('applies rest dampening (halves the deviation effect)', () => {
    // sRPE=7, expected=5, deviation=2, dampening=0.5
    // coeff = 1 - 2*0.03*0.5 = 1 - 0.03 = 0.97
    expect(calcFatigueCoeff(7, 5, true)).toBeCloseTo(0.97, 2);
  });

  it('clamps to minimum 0.85', () => {
    // sRPE=10, expected=5, deviation=5, coeff = 1 - 5*0.03 = 0.85 (exactly min)
    expect(calcFatigueCoeff(10, 5, false)).toBeCloseTo(0.85, 2);
    // Even more extreme: would be below 0.85
    expect(calcFatigueCoeff(10, 3, false)).toBe(0.85);
  });

  it('clamps to maximum 1.10', () => {
    // sRPE=1, expected=5, deviation=-4, coeff = 1 - (-4)*0.03 = 1.12 → clamped to 1.10
    expect(calcFatigueCoeff(1, 5, false)).toBe(1.10);
  });

  it('works with transmutation expected sRPE=6', () => {
    // sRPE=8, expected=6, deviation=2, coeff = 1 - 2*0.03 = 0.94
    expect(calcFatigueCoeff(8, 6, false)).toBeCloseTo(0.94, 2);
  });

  it('works with realization expected sRPE=7', () => {
    // sRPE=9, expected=7, deviation=2, coeff = 0.94
    expect(calcFatigueCoeff(9, 7, false)).toBeCloseTo(0.94, 2);
  });

  it('rest buffer with recovery: still clamped to 1.10', () => {
    // sRPE=1, expected=7, deviation=-6, dampening=0.5
    // coeff = 1 - (-6)*0.03*0.5 = 1 + 0.09 = 1.09
    expect(calcFatigueCoeff(1, 7, true)).toBeCloseTo(1.09, 2);
  });
});

describe('calcTrainingLoad', () => {
  it('calculates load as sRPE × duration', () => {
    expect(calcTrainingLoad(7, 60)).toBe(420);
  });

  it('handles light session', () => {
    expect(calcTrainingLoad(3, 45)).toBe(135);
  });

  it('handles max intensity', () => {
    expect(calcTrainingLoad(10, 90)).toBe(900);
  });
});
