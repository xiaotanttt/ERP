import { useState } from 'react';
import type { ExerciseCardState } from '../../stores/workoutStore';
import RPEInput from './RPEInput';
import WarmupDisplay from './WarmupDisplay';

interface ExerciseCardProps {
  card: ExerciseCardState;
  index: number;
  isActive: boolean;
  onUpdateWeight: (index: number, weight: number) => void;
  onUpdateRPE: (index: number, rpe: number) => void;
  onUpdateNote: (index: number, note: string) => void;
  onComplete: (index: number) => void;
  onActivate: (index: number) => void;
}

export default function ExerciseCard({
  card,
  index,
  isActive,
  onUpdateWeight,
  onUpdateRPE,
  onUpdateNote,
  onComplete,
  onActivate,
}: ExerciseCardProps) {
  const { exercise, entry, warmupWeights, completed } = card;
  const roundUnit = exercise.roundUnit ?? 2.5;
  const [weightInput, setWeightInput] = useState(
    entry.actualWeight?.toString() ?? '',
  );

  // ─── Collapsed card ───
  if (!isActive) {
    return (
      <button
        onClick={() => onActivate(index)}
        className={`w-full text-left p-4 rounded-xl border transition-all ${
          completed
            ? 'border-green-800 bg-green-900/20'
            : 'border-gray-700 bg-gray-800/50'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-medium text-white">{exercise.name}</span>
            {entry.autoRegulated && (
              <span className="text-xs text-blue-400/60">
                {entry.prescribedSets}&times;{entry.prescribedReps}
              </span>
            )}
            {!entry.autoRegulated && (
              <span className="text-xs text-gray-500">记录</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {entry.autoRegulated && entry.actualWeight && (
              <span className="text-sm text-gray-400">
                {entry.actualWeight}kg
              </span>
            )}
            {completed && (
              <span className="text-green-400 text-sm">
                {entry.rpe ? `RPE ${entry.rpe}` : '\u2713'}
              </span>
            )}
          </div>
        </div>
      </button>
    );
  }

  // ─── Record mode (active) ───
  if (!entry.autoRegulated) {
    return (
      <div className="p-4 rounded-xl border-2 border-blue-500 bg-gray-800">
        <h3 className="text-lg font-semibold text-white mb-3">
          {exercise.name}
          <span className="ml-2 text-xs text-gray-400 font-normal">记录模式</span>
        </h3>
        <textarea
          value={entry.note ?? ''}
          onChange={(e) => onUpdateNote(index, e.target.value)}
          placeholder="自由记录，如 10kg 3x15"
          rows={3}
          className="w-full bg-gray-700 text-white rounded-lg p-3 text-sm placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => onComplete(index)}
          className="mt-3 w-full py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-500 transition-colors"
        >
          完成
        </button>
      </div>
    );
  }

  // ─── Auto-regulated mode (active) ───
  const adjustWeight = (delta: number) => {
    const current = entry.actualWeight ?? 0;
    const next = Math.max(0, current + delta);
    setWeightInput(next.toString());
    onUpdateWeight(index, next);
  };

  return (
    <div className="p-4 rounded-xl border-2 border-blue-500 bg-gray-800">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-white">{exercise.name}</h3>
        <span className="text-sm text-blue-400">
          {entry.prescribedSets}&times;{entry.prescribedReps}
        </span>
      </div>

      {/* Target weight hint */}
      {entry.targetWeight !== undefined && entry.targetWeight > 0 && (
        <div className="text-xs text-gray-500 mb-2">
          目标: {entry.targetWeight}kg
        </div>
      )}

      {/* Warmup display */}
      <WarmupDisplay
        weights={warmupWeights}
        targetWeight={entry.targetWeight ?? 0}
      />

      {/* Weight input with +/- buttons */}
      <div className="mb-4">
        <label className="text-sm font-medium text-gray-400 block mb-1">
          实际重量 (kg)
        </label>
        <div className="flex items-center gap-2">
          <button
            onClick={() => adjustWeight(-roundUnit)}
            className="w-12 h-12 rounded-lg bg-gray-700 text-gray-300 text-xl font-bold hover:bg-gray-600 transition-colors flex items-center justify-center"
          >
            -
          </button>
          <input
            type="number"
            value={weightInput}
            onChange={(e) => {
              setWeightInput(e.target.value);
              const v = parseFloat(e.target.value);
              if (!isNaN(v) && v > 0) {
                onUpdateWeight(index, v);
              }
            }}
            step={roundUnit}
            className="flex-1 bg-gray-700 text-white rounded-lg p-3 text-center text-xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-0"
          />
          <button
            onClick={() => adjustWeight(roundUnit)}
            className="w-12 h-12 rounded-lg bg-gray-700 text-gray-300 text-xl font-bold hover:bg-gray-600 transition-colors flex items-center justify-center"
          >
            +
          </button>
        </div>
        {entry.targetWeight !== undefined &&
          entry.actualWeight !== entry.targetWeight && (
            <button
              onClick={() => {
                setWeightInput(entry.targetWeight!.toString());
                onUpdateWeight(index, entry.targetWeight!);
              }}
              className="mt-1 text-xs text-gray-500 hover:text-gray-300 transition-colors"
            >
              重置为目标 {entry.targetWeight}kg
            </button>
          )}
      </div>

      {/* RPE input */}
      <div className="mb-4">
        <RPEInput
          value={entry.rpe}
          onChange={(rpe) => onUpdateRPE(index, rpe)}
        />
      </div>

      {/* Estimated 1RM feedback */}
      {entry.estimated1RM && (
        <div className="text-sm text-gray-400 mb-3">
          估算 1RM:{' '}
          <span className="text-white font-medium">
            {entry.estimated1RM.toFixed(1)}kg
          </span>
        </div>
      )}

      {/* Complete button */}
      <button
        onClick={() => onComplete(index)}
        disabled={!entry.rpe}
        className={`w-full py-2.5 rounded-lg font-medium transition-colors ${
          entry.rpe
            ? 'bg-blue-600 text-white hover:bg-blue-500'
            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
        }`}
      >
        完成动作
      </button>
    </div>
  );
}
