import { useState } from 'react';
import type { Exercise } from '../../types';

interface ExerciseFormProps {
  initial?: Exercise;
  onSave: (data: Omit<Exercise, 'id'>) => void;
  onCancel: () => void;
}

export default function ExerciseForm({ initial, onSave, onCancel }: ExerciseFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [autoRegulate, setAutoRegulate] = useState(initial?.autoRegulate ?? true);
  const [roundUnit, setRoundUnit] = useState(initial?.roundUnit ?? 2.5);
  const [initialWeight, setInitialWeight] = useState(
    initial?.initialWeight?.toString() ?? '',
  );

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      autoRegulate,
      roundUnit,
      initialWeight: initialWeight ? parseFloat(initialWeight) : undefined,
      latestEstimated1RM: initial?.latestEstimated1RM,
    });
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4 space-y-4">
      <h3 className="text-lg font-semibold text-white">
        {initial ? '编辑动作' : '新增动作'}
      </h3>

      {/* Name */}
      <div>
        <label className="text-sm text-gray-400 block mb-1">动作名称</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="如：深蹲"
          className="w-full bg-gray-700 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Auto-regulate toggle */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">自动调节</span>
        <button
          onClick={() => setAutoRegulate(!autoRegulate)}
          className={`w-12 h-6 rounded-full transition-colors relative ${
            autoRegulate ? 'bg-blue-500' : 'bg-gray-600'
          }`}
        >
          <span
            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
              autoRegulate ? 'left-6' : 'left-0.5'
            }`}
          />
        </button>
      </div>

      {autoRegulate && (
        <>
          {/* Round unit */}
          <div>
            <label className="text-sm text-gray-400 block mb-1">
              取整单位 (kg)
            </label>
            <div className="flex gap-2">
              {[1.25, 2.5, 5].map((u) => (
                <button
                  key={u}
                  onClick={() => setRoundUnit(u)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    roundUnit === u
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          {/* Initial weight */}
          <div>
            <label className="text-sm text-gray-400 block mb-1">
              初始重量 (kg)
            </label>
            <input
              type="number"
              value={initialWeight}
              onChange={(e) => setInitialWeight(e.target.value)}
              placeholder="首次训练建议重量"
              step={roundUnit}
              className="w-full bg-gray-700 text-white rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      )}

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
