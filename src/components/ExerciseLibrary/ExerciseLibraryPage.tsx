import { useState } from 'react';
import ExerciseList from './ExerciseList';
import DayEditorPage from '../DayEditor/DayEditorPage';

type SubTab = 'exercises' | 'days';

export default function ExerciseLibraryPage() {
  const [tab, setTab] = useState<SubTab>('exercises');

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="flex gap-1 bg-gray-800 rounded-lg p-1">
        <button
          onClick={() => setTab('exercises')}
          className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === 'exercises'
              ? 'bg-gray-700 text-white'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          动作库
        </button>
        <button
          onClick={() => setTab('days')}
          className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === 'days'
              ? 'bg-gray-700 text-white'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          训练日
        </button>
      </div>

      {tab === 'exercises' ? <ExerciseList /> : <DayEditorPage />}
    </div>
  );
}
