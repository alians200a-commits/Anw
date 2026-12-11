import { Menu } from 'lucide-react';

interface KingdomHeaderProps {
  /** Opens the side panel on phones; the button is hidden where the panel is always shown. */
  onOpenMenu: () => void;
}

export function KingdomHeader({ onOpenMenu }: KingdomHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#0A2037] bg-[#0A2037]">
      <div className="mx-auto grid min-h-[108px] max-w-6xl grid-cols-[72px_1fr_72px] items-center px-4 py-3">
        <div className="flex justify-start">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="فتح القائمة"
            className="grid h-11 w-11 place-items-center rounded-2xl border border-white/20 text-white outline-none focus-visible:ring-2 focus-visible:ring-[#CCA039]/70 active:bg-white/10 lg:hidden"
          >
            <Menu size={24} strokeWidth={2.2} />
          </button>
        </div>

        <div className="flex flex-col items-center justify-center gap-[7px] text-center">
          <h1
            dir="rtl"
            lang="ar"
            className="font-mohawla-brand whitespace-nowrap text-[30px] leading-[1.08] text-white"
          >
            دليلي
          </h1>
          <p
            dir="rtl"
            lang="ar"
            className="font-mohawla-brand whitespace-nowrap text-[30px] leading-[1.08] text-white"
          >
            مملكة التخدير
          </p>
        </div>

        <div className="flex justify-end">
          <img
            src="/brand/kingdom-emblem.webp"
            alt="شعار مملكة التخدير"
            className="h-[70px] w-[70px] shrink-0 object-contain"
            draggable={false}
          />
        </div>
      </div>
    </header>
  );
}
