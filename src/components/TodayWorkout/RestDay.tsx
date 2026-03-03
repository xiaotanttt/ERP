interface RestDayProps {
  date: string;
  tomorrowDayName?: string | null;
}

export default function RestDay({ date, tomorrowDayName }: RestDayProps) {
  return (
    <div className="text-center py-16">
      <div className="text-6xl mb-4">{'\u{1F634}'}</div>
      <h2 className="text-2xl font-bold text-white mb-2">今日休息</h2>
      <p className="text-gray-400">{date}</p>
      {tomorrowDayName && (
        <div className="mt-6 bg-gray-800 rounded-xl p-4 inline-block">
          <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">明天</p>
          <p className="text-white font-medium">{tomorrowDayName}</p>
        </div>
      )}
      <p className="text-gray-500 mt-6 text-sm">
        好好恢复，明天继续
      </p>
    </div>
  );
}
