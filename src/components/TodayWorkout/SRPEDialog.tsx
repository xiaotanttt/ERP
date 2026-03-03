import { useState } from 'react';
import RPEInput from './RPEInput';

interface SRPEDialogProps {
  onConfirm: (sRPE: number, duration: number | null) => void;
  onCancel: () => void;
}

export default function SRPEDialog({ onConfirm, onCancel }: SRPEDialogProps) {
  const [sRPE, setSRPE] = useState<number | undefined>(undefined);
  const [duration, setDuration] = useState('');

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50">
      <div className="bg-gray-800 w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-1">训练完成</h2>
        <p className="text-sm text-gray-400 mb-6">
          整体评价这次训练的疲劳程度
        </p>

        {/* sRPE input */}
        <div className="mb-6">
          <RPEInput
            value={sRPE}
            onChange={setSRPE}
            label="整体疲劳 sRPE"
          />
        </div>

        {/* Duration input */}
        <div className="mb-6">
          <label className="text-sm font-medium text-gray-400 block mb-2">
            训练时长（分钟，选填）
          </label>
          <input
            type="number"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="60"
            className="w-full bg-gray-700 text-white rounded-lg p-3 text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-lg bg-gray-700 text-gray-300 font-medium hover:bg-gray-600 transition-colors"
          >
            返回
          </button>
          <button
            onClick={() => {
              if (sRPE !== undefined) {
                const dur = parseFloat(duration);
                onConfirm(sRPE, isNaN(dur) ? null : dur);
              }
            }}
            disabled={sRPE === undefined}
            className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
              sRPE !== undefined
                ? 'bg-blue-600 text-white hover:bg-blue-500'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
          >
            确认保存
          </button>
        </div>
      </div>
    </div>
  );
}
