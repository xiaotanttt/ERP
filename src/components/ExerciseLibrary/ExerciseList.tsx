import { useEffect, useState } from 'react';
import type { Exercise } from '../../types';
import { getAllExercises, addExercise, updateExercise, deleteExercise } from '../../db/operations';
import ExerciseForm from './ExerciseForm';

type Mode = 'list' | 'add' | 'edit';

export default function ExerciseList() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [mode, setMode] = useState<Mode>('list');
  const [editTarget, setEditTarget] = useState<Exercise | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  useEffect(() => {
    loadExercises();
  }, []);

  async function loadExercises() {
    const all = await getAllExercises();
    setExercises(all);
  }

  async function handleAdd(data: Omit<Exercise, 'id'>) {
    await addExercise(data);
    await loadExercises();
    setMode('list');
  }

  async function handleEdit(data: Omit<Exercise, 'id'>) {
    if (!editTarget?.id) return;
    await updateExercise(editTarget.id, data);
    await loadExercises();
    setMode('list');
    setEditTarget(null);
  }

  async function handleDelete(id: number) {
    await deleteExercise(id);
    await loadExercises();
    setConfirmDelete(null);
  }

  if (mode === 'add') {
    return <ExerciseForm onSave={handleAdd} onCancel={() => setMode('list')} />;
  }

  if (mode === 'edit' && editTarget) {
    return (
      <ExerciseForm
        initial={editTarget}
        onSave={handleEdit}
        onCancel={() => { setMode('list'); setEditTarget(null); }}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">全部动作</h2>
        <button
          onClick={() => setMode('add')}
          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition-colors"
        >
          + 新增
        </button>
      </div>

      {exercises.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500 text-sm">暂无动作，点击新增</p>
        </div>
      )}

      <div className="space-y-2">
        {exercises.map((ex) => (
          <div
            key={ex.id}
            className="bg-gray-800 rounded-xl p-4 flex items-center justify-between"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white truncate">{ex.name}</span>
                {ex.autoRegulate ? (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-blue-900/50 text-blue-400">
                    自动
                  </span>
                ) : (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-gray-700 text-gray-400">
                    记录
                  </span>
                )}
              </div>
              {ex.autoRegulate && (
                <div className="text-xs text-gray-500 mt-1 flex gap-3">
                  {ex.roundUnit && <span>取整 {ex.roundUnit}kg</span>}
                  {ex.latestEstimated1RM && (
                    <span>e1RM {ex.latestEstimated1RM.toFixed(1)}kg</span>
                  )}
                  {ex.initialWeight && <span>初始 {ex.initialWeight}kg</span>}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 ml-3">
              <button
                onClick={() => { setEditTarget(ex); setMode('edit'); }}
                className="p-2 text-gray-400 hover:text-white transition-colors"
                aria-label="编辑"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              {confirmDelete === ex.id ? (
                <button
                  onClick={() => handleDelete(ex.id!)}
                  className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-500 transition-colors"
                >
                  确认
                </button>
              ) : (
                <button
                  onClick={() => setConfirmDelete(ex.id!)}
                  className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                  aria-label="删除"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
