import { useRef, type ReactNode } from 'react';
import { BadgeInfo, X } from 'lucide-react';
import { useModalSheetA11y } from '../hooks/useModalSheetA11y';
import { FlaticonEducationIcon } from './ui/FlaticonEducationIcon';
import { MedicalSiteIcon, type MedicalSiteIconName } from './ui/MedicalSiteIcon';
import type { GuideSection } from './GuideScreen';
import { FEATURES } from '../config/features';

/** Every place the side panel can take the reader. */
export type NavTarget =
  | { kind: 'home' }
  | { kind: 'guide'; section: GuideSection }
  | { kind: 'games' }
  | { kind: 'education' }
  | { kind: 'favorites' };

export type NavLocation = 'home' | 'games' | 'education' | 'favorites' | `guide:${GuideSection}`;

interface SideNavProps {
  location: NavLocation;
  favoritesCount: number;
  onNavigate: (target: NavTarget) => void;
  onOpenAbout: () => void;
}

const guideLinks: Array<{ section: GuideSection; label: string; icon: MedicalSiteIconName }> = [
  { section: 'drugs', label: 'الأدوية', icon: 'drugs' },
  { section: 'equipment', label: 'عربة التخدير والمعدات', icon: 'equipment' },
  { section: 'fluids', label: 'السوائل الوريدية', icon: 'fluids' },
  { section: 'stages', label: 'مراحل التخدير', icon: 'stages' },
  { section: 'clinical', label: 'المفاهيم والإجراءات', icon: 'clinical' },
  { section: 'terms', label: 'المصطلحات', icon: 'terms' },
  { section: 'abbreviations', label: 'الاختصارات', icon: 'abbreviations' }
];

function NavGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      {title ? (
        <p className="px-3 pb-1 pt-2 text-[10px] font-black tracking-[0.04em] text-[#8A97A1]">{title}</p>
      ) : null}
      {children}
    </div>
  );
}

function NavItem({
  active,
  icon,
  label,
  trailing,
  disabled = false,
  onClick
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  trailing?: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-current={active ? 'page' : undefined}
      className={
        'relative flex min-h-11 w-full items-center gap-3 rounded-[14px] px-3 text-right text-[12px] font-black outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#CCA039]/60 ' +
        (disabled
          ? 'cursor-default text-[#8A97A1]'
          : active
            ? 'bg-[#F7F9FA] text-[#8A6426]'
            : 'text-[#183149] hover:bg-[#F7F9FA] active:bg-[#F3F6F8]')
      }
    >
      {active ? (
        <span aria-hidden="true" className="absolute inset-y-2 right-0 w-1 rounded-full bg-[#D9A441]" />
      ) : null}
      <span className={'grid h-8 w-8 shrink-0 place-items-center' + (disabled ? ' opacity-45 grayscale' : '')}>{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {trailing}
    </button>
  );
}

/** The navigation list itself, shared by the desktop column and the phone drawer. */
export function SideNavLinks({ location, favoritesCount, onNavigate, onOpenAbout }: SideNavProps) {
  return (
    <nav aria-label="أقسام التطبيق" className="space-y-3">
      <NavGroup>
        <NavItem
          active={location === 'home'}
          icon={<MedicalSiteIcon name="home" size={24} play={location === 'home'} />}
          label="الرئيسية"
          onClick={() => onNavigate({ kind: 'home' })}
        />
      </NavGroup>

      <NavGroup title="الدليل">
        {guideLinks.map((link) => {
          const active = location === `guide:${link.section}`;
          return (
            <NavItem
              key={link.section}
              active={active}
              icon={<MedicalSiteIcon name={link.icon} size={24} play={active} />}
              label={link.label}
              onClick={() => onNavigate({ kind: 'guide', section: link.section })}
            />
          );
        })}
      </NavGroup>

      <NavGroup title="تعلّم">
        <NavItem
          active={location === 'games'}
          icon={<MedicalSiteIcon name="learn" size={24} play={location === 'games'} />}
          label="المحاكاة والألعاب"
          disabled={!FEATURES.simulation}
          trailing={
            FEATURES.simulation ? null : (
              <span className="rounded-full border border-[#EAD9B4] bg-[#FBF5E8] px-2 py-0.5 text-[10px] font-black text-[#8A6426]">
                قريباً
              </span>
            )
          }
          onClick={() => onNavigate({ kind: 'games' })}
        />
        <NavItem
          active={location === 'education'}
          icon={<FlaticonEducationIcon name="intro" size={26} />}
          label="عالم التخدير"
          onClick={() => onNavigate({ kind: 'education' })}
        />
      </NavGroup>

      <NavGroup title="لك">
        <NavItem
          active={location === 'favorites'}
          icon={<MedicalSiteIcon name="saved" size={24} play={location === 'favorites'} />}
          label="المحفوظات"
          trailing={
            favoritesCount > 0 ? (
              <span className="rounded-full bg-[#F4E9D2] px-2 py-0.5 text-[10px] font-black tabular-nums text-[#8A6426]">
                {favoritesCount}
              </span>
            ) : null
          }
          onClick={() => onNavigate({ kind: 'favorites' })}
        />
        <NavItem
          active={false}
          icon={<BadgeInfo size={20} strokeWidth={2.15} className="text-[#A87916]" />}
          label="حول التطبيق"
          onClick={onOpenAbout}
        />
      </NavGroup>
    </nav>
  );
}

/** Persistent column on wide screens. Sits on the right because the page is RTL. */
export function SideNavColumn(props: SideNavProps) {
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <div className="sticky top-[124px] max-h-[calc(100vh-140px)] overflow-y-auto rounded-[22px] border border-[#DCE5EA] bg-white p-2.5 shadow-[0_9px_24px_rgba(16,45,79,0.06)] [scrollbar-width:thin]">
        <SideNavLinks {...props} />
      </div>
    </aside>
  );
}

/** Slide-in drawer for phones and tablets, opened from the header's menu button. */
export function SideNavDrawer({ onClose, ...props }: SideNavProps & { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  useModalSheetA11y(panelRef, onClose);

  return (
    <div
      className="fixed inset-0 z-[80] bg-[#07182c]/55 lg:hidden"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="القائمة"
        tabIndex={-1}
        dir="rtl"
        className="side-nav-drawer fixed inset-y-0 right-0 flex w-[84%] max-w-[320px] flex-col bg-white shadow-[0_18px_48px_rgba(7,24,44,0.28)] outline-none"
      >
        <div className="flex items-center gap-3 border-b border-[#0A2037] bg-[#0A2037] px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <img
            src="/brand/kingdom-emblem.webp"
            alt=""
            aria-hidden="true"
            className="h-11 w-11 shrink-0 object-contain"
            draggable={false}
          />
          <span className="font-mohawla-brand min-w-0 flex-1 truncate text-[22px] leading-none text-white">
            مملكة التخدير
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-white/20 text-white outline-none focus-visible:ring-2 focus-visible:ring-[#CCA039]/70 active:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2.5 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <SideNavLinks {...props} />
        </div>
      </div>
    </div>
  );
}
