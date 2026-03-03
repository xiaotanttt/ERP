import type { TrainingLog } from '../../types';

interface WorkoutSummaryProps {
  log: TrainingLog;
  onDone: () => void;
}

export default function WorkoutSummary({ log, onDone }: WorkoutSummaryProps) {
  const autoEntries = log.entries.filter((e) => e.autoRegulated);
  const recordEntries = log.entries.filter((e) => !e.autoRegulated);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="text-4xl mb-2">&#127947;</div>
        <h2 className="text-2xl font-bold text-white">训练完成</h2>
        <p className="text-gray-400 mt-1">{log.date}</p>
      </div>

      {/* sRPE & load summary */}
      <div className="flex justify-center gap-6">
        {log.sRPE !== undefined && (
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{log.sRPE}</div>
            <div className="text-xs text-gray-400">sRPE</div>
          </div>
        )}
        {log.duration !== undefined && (
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{log.duration}min</div>
            <div className="text-xs text-gray-400">时长</div>
          </div>
        )}
        {log.load !== undefined && (
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{log.load}</div>
            <div className="text-xs text-gray-400">负荷 AU</div>
          </div>
        )}
      </div>

      {/* Auto-regulated entries */}
      {autoEntries.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
            自动调节动作
          </h3>
          {autoEntries.map((entry, i) => (
            <div key={i} className="flex items-center justify-between">
              <div>
                <span className="text-white font-medium">
                  {entry.actualWeight}kg
                </span>
                <span className="text-gray-400 text-sm ml-2">
                  {entry.prescribedSets}&times;{entry.prescribedReps}
                </span>
              </div>
              <div className="text-right">
                {entry.rpe && (
                  <span className="text-sm text-gray-400">RPE {entry.rpe}</span>
                )}
                {entry.estimated1RM && (
                  <span className="text-sm text-blue-400 ml-2">
                    e1RM {entry.estimated1RM.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Record entries */}
      {recordEntries.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
            记录动作
          </h3>
          {recordEntries.map((entry, i) => (
            <div key={i} className="text-gray-300 text-sm">
              {entry.note || '(无记录)'}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={onDone}
        className="w-full py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 transition-colors"
      >
        完成
      </button>
    </div>
  );
}
