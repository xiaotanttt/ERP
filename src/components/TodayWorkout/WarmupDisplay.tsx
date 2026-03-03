interface WarmupDisplayProps {
  weights: number[];
  targetWeight: number;
}

export default function WarmupDisplay({ weights, targetWeight }: WarmupDisplayProps) {
  if (weights.length === 0) return null;

  return (
    <div className="mb-3">
      <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
        热身
      </span>
      <div className="flex items-center gap-2 mt-1">
        {weights.map((w, i) => (
          <span key={i} className="flex items-center gap-1">
            <span className="text-sm text-gray-400">{w}kg</span>
            {i < weights.length - 1 && (
              <span className="text-gray-600">&rarr;</span>
            )}
          </span>
        ))}
        <span className="text-gray-600">&rarr;</span>
        <span className="text-sm font-semibold text-white">
          {targetWeight}kg
        </span>
      </div>
    </div>
  );
}
