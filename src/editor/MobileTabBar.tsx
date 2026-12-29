import { Layers, SlidersHorizontal, Smartphone } from 'lucide-react';
import type { ComponentType } from 'react';
import type { MobilePanelTab } from '../types';

interface MobileTabBarProps {
  activeTab: MobilePanelTab;
  onSelectTab: (tab: MobilePanelTab) => void;
}

const TABS: ReadonlyArray<{
  id: MobilePanelTab;
  label: string;
  Icon: ComponentType<{ className?: string }>;
}> = [
  { id: 'sections', label: 'Bagian', Icon: Layers },
  { id: 'preview', label: 'Pratinjau', Icon: Smartphone },
  { id: 'properties', label: 'Properti', Icon: SlidersHorizontal },
];

export function MobileTabBar({ activeTab, onSelectTab }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Navigasi panel"
      role="tablist"
      className="grid h-14 shrink-0 grid-cols-3 border-t border-zinc-200 bg-white min-[900px]:hidden"
    >
      {TABS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectTab(id)}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900 ${
              isActive
                ? 'text-zinc-900'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="shrink-0 whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
