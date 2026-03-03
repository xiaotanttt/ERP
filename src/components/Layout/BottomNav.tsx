import { useAppStore, type AppPage } from '../../stores/appStore';

const tabs: { page: AppPage; label: string; icon: string }[] = [
  { page: 'workout', label: '训练', icon: '\u{1F3CB}' },
  { page: 'calendar', label: '日历', icon: '\u{1F4C5}' },
  { page: 'exercises', label: '动作库', icon: '\u{1F4DA}' },
  { page: 'settings', label: '设置', icon: '\u{2699}' },
];

export default function BottomNav() {
  const { currentPage, setPage } = useAppStore();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 safe-area-bottom">
      <div className="max-w-lg mx-auto flex">
        {tabs.map((tab) => (
          <button
            key={tab.page}
            onClick={() => setPage(tab.page)}
            className={`flex-1 flex flex-col items-center py-2 pt-3 transition-colors ${
              currentPage === tab.page
                ? 'text-blue-400'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <span className="text-xl leading-none">{tab.icon}</span>
            <span className="text-xs mt-1">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
