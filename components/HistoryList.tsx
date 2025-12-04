import React from 'react';
import { HistoryItem } from '../types';
import { Clock, Trash2 } from 'lucide-react';

interface HistoryListProps {
  history: HistoryItem[];
  onClear: () => void;
  onSelect: (item: HistoryItem) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, onClear, onSelect }) => {
  if (history.length === 0) return null;

  return (
    <div className="mt-8 bg-white/50 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Lịch sử / History
        </h3>
        <button
          onClick={onClear}
          className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          Xóa / Clear
        </button>
      </div>
      <div className="space-y-3">
        {history.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelect(item)}
            className="p-3 bg-white rounded-lg border border-gray-100 hover:border-indigo-300 cursor-pointer transition-all hover:shadow-md group"
          >
            <div className="flex justify-between items-center">
              <span className="font-bold text-gray-800">{item.formattedNumber} <span className="text-xs text-gray-500 font-normal">{item.currency}</span></span>
              <span className="text-xs text-gray-400">{new Date(item.timestamp).toLocaleTimeString()}</span>
            </div>
            <p className="text-sm text-gray-600 truncate mt-1 group-hover:text-indigo-600 transition-colors">
              {item.vietnameseText}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};