import { useEffect, useState } from 'react';
import type { TrainingDay, Exercise } from '../../types';
import {
  getAllTrainingDays,
  addTrainingDay,
  updateTrainingDay,
  deleteTrainingDay,
  getAllExercises,
} from '../../db/operations';
import DayEditorForm from './DayEditorForm';

type Mode = 'list' | 'add' | 'edit';

export default function DayEditorPage() {
  const [days, setDays] = useState<TrainingDay[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [mode, setMode] = useState<Mode>('list');
  const [editTarget, setEditTarget] = useState<TrainingDay | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [allDays, allEx] = await Promise.all([
      getAllTrainingDays(),
      getAllExercises(),
    ]);
    setDays(allDays);
    setExercises(allEx);
  }

  async function handleAdd(data: Omit<TrainingDay, 'id'>) {
    await addTrainingDay(data);
    await loadData();
    setMode('list');
  }

  async function handleEdit(data: Omit<TrainingDay, 'id'>) {
    if (!editTarget?.id) return;
    await updateTrainingDay(editTarget.id, data);
    await loadData();
    setMode('list');
    setEditTarget(null);
  }

  async function handleDelete(id: number) {
    await deleteTrainingDay(id);
    await loadData();
    setConfirmDelete(null);
  }

  function getExerciseName(id: number) {
    return exercises.find((e) => e.id === id)?.name ?? `#${id}`;
  }

  if (mode === 'add') {
    return (
      <DayEditorForm
        exercises={exercises}
        onSave={handleAdd}
        onCancel={() => setMode('list')}
      />
    );
  }

  if (mode === 'edit' && editTarget) {
    return (
      <DayEditorForm
        initial={editTarget}
        exercises={exercises}
        onSave={handleEdit}
        onCancel={() => { setMode('list'); setEditTarget(null); }}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">训练日编排</h1>
        <button
          onClick={() => setMode('add')}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition-colors"
        >
          + 新增
        </button>
      </div>

      {days.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">暂无训练日，点击右上角新增</p>
        </div>
      )}

      <div className="space-y-2">
        {days.map((day) => (
          <div
            key={day.id}
            className="bg-gray-800 rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white">{day.name}</span>
                <span className="text-xs text-gray-500">
                  波动 {day.dayWave >= 0 ? '+' : ''}{day.dayWave}%
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { setEditTarget(day); setMode('edit'); }}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
                {confirmDelete === day.id ? (
                  <button
                    onClick={() => handleDelete(day.id!)}
                    className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-500 transition-colors"
                  >
                    确认
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(day.id!)}
                    className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            {day.exercises.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {day.exercises
                  .sort((a, b) => a.order - b.order)
                  .map((slot, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-1 rounded bg-gray-700 text-gray-300"
                    >
                      {getExerciseName(slot.exerciseId)}
                    </span>
                  ))}
              </div>
            ) : (
              <p className="text-xs text-gray-600">暂无动作</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
