interface RPEInputProps {
  value: number | undefined;
  onChange: (rpe: number) => void;
  label?: string;
}

const RPE_VALUES = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10];

const RPE_LABELS: Record<number, string> = {
  6: '轻松',
  7: '还能做3个',
  8: '还能做2个',
  9: '还能做1个',
  10: '极限',
};

function getRPEColor(rpe: number): string {
  if (rpe <= 6.5) return 'bg-green-500';
  if (rpe <= 7.5) return 'bg-yellow-500';
  if (rpe <= 8.5) return 'bg-orange-500';
  return 'bg-red-500';
}

export default function RPEInput({ value, onChange, label = 'RPE' }: RPEInputProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-400">{label}</span>
        {value !== undefined && (
          <span className="text-sm text-gray-400">
            {RPE_LABELS[Math.floor(value)] ?? ''}
          </span>
        )}
      </div>
      <div className="grid grid-cols-9 gap-1">
        {RPE_VALUES.map((rpe) => (
          <button
            key={rpe}
            onClick={() => onChange(rpe)}
            className={`
              py-2 rounded text-sm font-medium transition-all
              ${
                value === rpe
                  ? `${getRPEColor(rpe)} text-white scale-105`
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }
            `}
          >
            {rpe % 1 === 0 ? rpe : rpe.toFixed(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
