import { useWorkoutStore } from '../../stores/workoutStore';
import { addTrainingLog, updateExercise } from '../../db/operations';
import ExerciseCard from './ExerciseCard';
import SRPEDialog from './SRPEDialog';
import WorkoutSummary from './WorkoutSummary';
import RestDay from './RestDay';

const BLOCK_NAMES: Record<string, string> = {
  accumulation: '积累期',
  transmutation: '变换期',
  realization: '实现期',
};

interface WorkoutFlowProps {
  tomorrowDayName?: string | null;
}

export default function WorkoutFlow({ tomorrowDayName }: WorkoutFlowProps) {
  const {
    phase,
    cards,
    activeCardIndex,
    date,
    trainingDay,
    weekNum,
    blockPhase,
    fatigueCoeff,
    completedLog,
    updateActualWeight,
    updateRPE,
    updateNote,
    completeCard,
    setActiveCard,
    showSRPEDialog,
    setSRPE,
    setDuration,
    reset,
  } = useWorkoutStore();

  // ─── Rest day ───
  if (phase === 'rest') {
    return (
      <RestDay
        date={date || new Date().toISOString().slice(0, 10)}
        tomorrowDayName={tomorrowDayName}
      />
    );
  }

  // ─── Summary ───
  if (phase === 'summary' && completedLog) {
    return <WorkoutSummary log={completedLog} onDone={reset} />;
  }

  // ─── sRPE Dialog ───
  if (phase === 'srpe') {
    return (
      <SRPEDialog
        onConfirm={async (sRPE, duration) => {
          setSRPE(sRPE);
          if (duration !== null) setDuration(duration);

          useWorkoutStore.setState({ sRPE, duration });
          const log = useWorkoutStore.getState().finishWorkout();

          if (log) {
            await addTrainingLog(log);

            for (const entry of log.entries) {
              if (entry.autoRegulated && entry.estimated1RM) {
                await updateExercise(entry.exerciseId, {
                  latestEstimated1RM: entry.estimated1RM,
                });
              }
            }
          }
        }}
        onCancel={() => {
          useWorkoutStore.setState({ phase: 'training' });
        }}
      />
    );
  }

  // ─── Training phase ───
  const allCompleted = cards.length > 0 && cards.every((c) => c.completed);

  const handleComplete = (index: number) => {
    completeCard(index);
    const nextIncomplete = cards.findIndex((c, i) => i > index && !c.completed);
    if (nextIncomplete >= 0) {
      setActiveCard(nextIncomplete);
    }
  };

  // Format fatigue coefficient display
  const fatigueDisplay = fatigueCoeff !== 1.0
    ? fatigueCoeff > 1.0
      ? `+${((fatigueCoeff - 1) * 100).toFixed(0)}%`
      : `${((fatigueCoeff - 1) * 100).toFixed(0)}%`
    : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">
            {trainingDay?.name ?? '今日训练'}
          </h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-sm text-gray-400">{date}</span>
            <span className="text-xs text-gray-600">|</span>
            <span className="text-xs text-blue-400">
              {BLOCK_NAMES[blockPhase] ?? blockPhase} W{weekNum}
            </span>
            {fatigueDisplay && (
              <>
                <span className="text-xs text-gray-600">|</span>
                <span className={`text-xs ${fatigueCoeff < 1 ? 'text-orange-400' : 'text-green-400'}`}>
                  疲劳 {fatigueDisplay}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="text-sm text-gray-400">
          {cards.filter((c) => c.completed).length} / {cards.length}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 transition-all duration-300"
          style={{
            width: `${cards.length > 0 ? (cards.filter((c) => c.completed).length / cards.length) * 100 : 0}%`,
          }}
        />
      </div>

      {/* Exercise cards */}
      <div className="space-y-3">
        {cards.map((card, i) => (
          <ExerciseCard
            key={card.exercise.id ?? i}
            card={card}
            index={i}
            isActive={i === activeCardIndex}
            onUpdateWeight={updateActualWeight}
            onUpdateRPE={updateRPE}
            onUpdateNote={updateNote}
            onComplete={handleComplete}
            onActivate={setActiveCard}
          />
        ))}
      </div>

      {/* Complete all button */}
      {allCompleted && (
        <button
          onClick={showSRPEDialog}
          className="w-full py-3 rounded-xl bg-green-600 text-white font-bold text-lg hover:bg-green-500 transition-colors"
        >
          完成训练
        </button>
      )}
    </div>
  );
}
