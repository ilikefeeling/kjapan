import React from 'react';
import { Home, Map, BookOpen, UserCheck } from 'lucide-react';

export type NavTab = 'home' | 'map' | 'manual' | 'pass';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange
}) => {
  const tabs = [
    { id: 'home' as NavTab, label: '홈', icon: Home },
    { id: 'map' as NavTab, label: '오프라인 지도', icon: Map },
    { id: 'manual' as NavTab, label: '행동 요령', icon: BookOpen },
    { id: 'pass' as NavTab, label: '내 패스', icon: UserCheck }
  ];

  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed bottom-0 left-0 right-0 w-full min-h-[68px] bg-white border-t border-[#c5c6cd]/40 z-40 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-lg"
    >
      <div className="max-w-md mx-auto w-full flex justify-around items-center px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-w-[60px] min-h-[48px] flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                isActive
                  ? 'text-[#c81e1e] font-black'
                  : 'text-[#45474c] font-bold hover:text-gray-900'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} aria-hidden="true" />
              <span className="text-[11px] mt-1">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
