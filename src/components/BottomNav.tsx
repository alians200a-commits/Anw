import { Dock, DockIcon } from './ui/MagicDock';
import { MedicalSiteIcon, type MedicalSiteIconName } from './ui/MedicalSiteIcon';

export type AppTab = 'home' | 'guide' | 'games' | 'favorites';

interface BottomNavProps {
  active: AppTab;
  onChange: (tab: AppTab) => void;
}

const items: Array<{
  id: AppTab;
  label: string;
  siteIcon: MedicalSiteIconName;
}> = [
  { id: 'home', label: 'الرئيسية', siteIcon: 'home' },
  { id: 'guide', label: 'الدليل', siteIcon: 'guide' },
  { id: 'games', label: 'تعلّم', siteIcon: 'learn' },
  { id: 'favorites', label: 'المحفوظات', siteIcon: 'saved' }
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[#0A2037] bg-[#0A2037] px-3 pb-[max(0.55rem,env(safe-area-inset-bottom))] pt-2 lg:hidden"
    >
      <Dock
        iconSize={52}
        iconMagnification={60}
        iconDistance={92}
        disableMagnification
        className="mx-auto flex h-[62px] max-w-md items-center justify-around gap-1 rounded-[22px] border border-white/70 bg-white px-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.18)]"
      >
        {items.map((item) => {
          const isActive = active === item.id;

          return (
            <DockIcon key={item.id} className="rounded-2xl">
              <button
                type="button"
                onClick={() => onChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className={
                  'flex h-full w-full min-w-[48px] touch-manipulation flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[#183149] outline-none focus-visible:ring-2 focus-visible:ring-[#CCA039]/70 ' +
                  (isActive ? 'bg-[#F7F9FA]' : 'active:bg-[#F3F6F8]')
                }
              >
                <span className="grid h-9 w-9 place-items-center bg-transparent">
                  <MedicalSiteIcon
                    name={item.siteIcon}
                    play={isActive}
                    size={27}
                  />
                </span>
                <span className={'text-[11px] font-black leading-none ' + (isActive ? 'text-[#8A6426]' : 'text-[#183149]')}>
                  {item.label}
                </span>
                {isActive ? <span aria-hidden="true" className="h-1 w-4 rounded-full bg-[#D9A441]" /> : <span aria-hidden="true" className="h-1 w-4" />}
              </button>
            </DockIcon>
          );
        })}
      </Dock>
    </nav>
  );
}
