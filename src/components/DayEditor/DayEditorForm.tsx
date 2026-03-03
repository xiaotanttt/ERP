import { useState } from 'react';
import type { Exercise, ExerciseSlot, TrainingDay } from '../../types';

interface DayEditorFormProps {
  initial?: TrainingDay;
  exercises: Exercise[];
  onSave: (data: Omit<TrainingDay, 'id'>) => void;
  onCancel: () => void;
}

export default function DayEditorForm({
  initial,
  exercises,
  onSave,
  onCancel,
}: DayEditorFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [dayWave, setDayWave] = useState(initial?.dayWave?.toString() ?? '0');
  const [slots, setSlots] = useState<ExerciseSlot[]>(
    initial?.exercises ?? [],
  );
  const [showPicker, setShowPicker] = useState(false);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      dayWave: parseFloat(dayWave) || 0,
      exercises: slots.map((s, i) => ({ ...s, order: i })),
    });
  };

  const addExercise = (exId: number) => {
    setSlots([...slots, { exerciseId: exId, order: slots.length }]);
    setShowPicker(false);
  };

  const removeSlot = (index: number) => {
    setSlots(slots.filter((_, i) => i !== index));
  };

  const moveSlot = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= slots.length) return;
    const next = [...slots];
    [next[index], next[target]] = [next[target], next[index]];
    setSlots(next);
  };

  const getExName = (id: number) =>
    exercises.find((e) => e.id === id)?.name ?? `#${id}`;

  // Exercises not yet added
  const available = exercises.filter(
    (e) => !slots.some((s) => s.exerciseId === e.id),
  );

  return (
    <div className="bg-gray-800 rounded-xl p-4 space-y-4">
      <h3 className="text-lg font-semibold text-white">
        {initial ? '编辑训练日' : '新增训练日'}
      </h3>

      {/* Name */}
      <div>
        <label className="text-sm text-gray-400 block mb-1">训练日名称</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="如：拉日"
          className="w-full bg-gray-700 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Day wave */}
      <div>
        <label className="text-sm text-gray-400 block mb-1">
          日间波动 (%)
        </label>
        <input
          type="number"
          value={dayWave}
          onChange={(e) => setDayWave(e.target.value)}
          placeholder="0"
          step={1}
          className="w-full bg-gray-700 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-xs text-gray-600 mt-1">
          正值增加强度，负值降低强度。如蹲日 -2，推日 -3
        </p>
      </div>

      {/* Exercise list */}
      <div>
        <label className="text-sm text-gray-400 block mb-2">动作列表</label>
        {slots.length === 0 && (
          <p className="text-sm text-gray-600 mb-2">尚未添加动作</p>
        )}
        <div className="space-y-1.5">
          {slots.map((slot, i) => (
            <div
              key={`${slot.exerciseId}-${i}`}
              className="flex items-center gap-2 bg-gray-700 rounded-lg px-3 py-2"
            >
              <span className="text-xs text-gray-500 w-5">{i + 1}</span>
              <span className="flex-1 text-white text-sm truncate">
                {getExName(slot.exerciseId)}
              </span>
              <button
                onClick={() => moveSlot(i, -1)}
                disabled={i === 0}
                className="p-1 text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                </svg>
              </button>
              <button
                onClick={() => moveSlot(i, 1)}
                disabled={i === slots.length - 1}
                className="p-1 text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <button
                onClick={() => removeSlot(i)}
                className="p-1 text-gray-400 hover:text-red-400 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* Add exercise picker */}
        {showPicker ? (
          <div className="mt-2 bg-gray-700 rounded-lg p-2 space-y-1">
            {available.length === 0 ? (
              <p className="text-xs text-gray-500 p-2">所有动作已添加</p>
            ) : (
              available.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => addExercise(ex.id!)}
                  className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-600 rounded transition-colors"
                >
                  {ex.name}
                  {ex.autoRegulate && (
                    <span className="ml-2 text-xs text-blue-400">自动</span>
                  )}
                </button>
              ))
            )}
            <button
              onClick={() => setShowPicker(false)}
              className="w-full text-center text-xs text-gray-500 py-1 hover:text-gray-300 transition-colors"
            >
              取消
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowPicker(true)}
            className="mt-2 w-full py-2 rounded-lg border border-dashed border-gray-600 text-gray-400 text-sm hover:border-gray-500 hover:text-gray-300 transition-colors"
          >
            + 添加动作
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-lg bg-gray-700 text-gray-300 font-medium hover:bg-gray-600 transition-colors"
        >
          取消
        </button>
        <button
          onClick={handleSubmit}
          disabled={!name.trim()}
          className={`flex-1 py-2.5 rounded-lg font-medium transition-colors ${
            name.trim()
              ? 'bg-blue-600 text-white hover:bg-blue-500'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          保存
        </button>
      </div>
    </div>
  );
}
