import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CaretDown, MagnifyingGlass, X } from '@phosphor-icons/react';
import {
  EQUIPMENT_FILTERS,
  type AnesthesiaEquipment,
  type EquipmentCategory,
} from '../data/equipment';
import {
  loadPublishedEquipmentContent,
  localEquipmentContent,
  type RuntimeEquipmentContent,
} from '../data/publishedEquipmentContent';
import type { ContentMediaItem, EquipmentMediaSection } from '../types/contentMedia';
import { BilingualLabel } from './BilingualLabel';
import { MixedDirectionText } from './MixedDirectionText';
import { useModalSheetA11y } from '../hooks/useModalSheetA11y';
import {
  NotificationStackMenu,
  type StackMenuItem,
} from './ui/NotificationStackMenu';
import { MedicalSiteIcon, type MedicalSiteIconName } from './ui/MedicalSiteIcon';

const equipmentCategoryIcon: Record<'all' | EquipmentCategory, MedicalSiteIconName> = {
  all: 'equipment',
  machine: 'equipment',
  'gas-supply': 'gas',
  breathing: 'breathing',
  airway: 'airway',
  monitoring: 'monitoring',
  tools: 'tools',
};

function equipmentIcon(item: AnesthesiaEquipment): MedicalSiteIconName {
  return equipmentCategoryIcon[item.category];
}

function sortedVisible(media: ContentMediaItem[]) {
  return media
    .filter((item) => !item.hidden)
    .sort((a, b) => a.order - b.order);
}

function coverImage(media: ContentMediaItem[]) {
  return sortedVisible(media).find((item) => item.placement === 'cover');
}

function sectionImages(media: ContentMediaItem[], sectionKey: EquipmentMediaSection) {
  return sortedVisible(media).filter(
    (item) => item.placement === 'section' && item.sectionKey === sectionKey,
  );
}

function galleryImages(media: ContentMediaItem[]) {
  return sortedVisible(media).filter((item) => item.placement === 'gallery');
}

function MediaGrid({ items }: { items: ContentMediaItem[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {items.map((image) => (
        <figure key={image.id} className="overflow-hidden rounded-[18px] border border-[#DCE5EA] bg-white">
          <div className="flex min-h-36 items-center justify-center bg-[#F8FAFB] p-2">
            <img src={image.url} alt={image.alt} loading="lazy" decoding="async" className="max-h-56 w-full object-contain" />
          </div>
          {image.caption && (
            <figcaption className="border-t border-[#E7EDF1] px-3 py-2 text-right text-[10px] leading-5 text-[#526675]">
              {image.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

function SoftList({
  title,
  items,
  media = [],
}: {
  title: string;
  items: string[];
  media?: ContentMediaItem[];
}) {
  if (!items.length) return null;

  const body = (
    <div className="space-y-2.5">
      {items.map((text, index) => (
        <div key={index} className="flex items-start gap-2.5">
          <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#5F7E95]" />
          <p className="flex-1 text-right text-[11.5px] leading-[1.8] text-[#526675]">{text}</p>
        </div>
      ))}
      <MediaGrid items={media} />
    </div>
  );

  if (items.length === 1) {
    return (
      <section className="rounded-[18px] border border-[#DCE5EA] bg-white px-3.5 py-3.5">
        <BilingualLabel label={title} className="text-[11px] font-black text-[#405E75]" />
        <div className="mt-2.5">{body}</div>
      </section>
    );
  }

  return (
    <details className="group rounded-[18px] border border-[#DCE5EA] bg-white px-3.5 py-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#EEF3F6] px-2 py-0.5 text-[10px] font-black text-[#5F7280]">{items.length}</span>
          <BilingualLabel label={title} className="text-[11px] font-black text-[#405E75]" />
        </div>
        <CaretDown size={15} weight="bold" className="text-[#526F85] transition group-open:rotate-180" />
      </summary>
      <div className="mt-3 border-t border-black/[0.05] pt-3">{body}</div>
    </details>
  );
}

export function EquipmentSheet({
  item,
  media = [],
  onClose,
}: {
  item: AnesthesiaEquipment;
  media?: ContentMediaItem[];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalSheetA11y(dialogRef, onClose);

  const cover = coverImage(media);
  const summaryMedia = sectionImages(media, 'summary');
  const clinicalMedia = sectionImages(media, 'clinicalNote');
  const purposeMedia = sectionImages(media, 'purpose');
  const keyPointsMedia = sectionImages(media, 'keyPoints');
  const gallery = galleryImages(media);

  return (
    <motion.div
      className="fixed inset-0 z-[85] bg-[#0A2037]/48"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`تفاصيل ${item.nameAr}`}
        className="absolute inset-x-0 bottom-0 mx-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-[30px] border-t border-[#D6E1E8] bg-[#F5F7F9] shadow-[0_-18px_55px_rgba(7,23,37,0.22)]"
        initial={{ y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ duration: 0.14 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 border-b border-[#DDE5EA] bg-white px-4 pb-3.5 pt-3">
          <div className="mx-auto mb-3 h-1 w-11 rounded-full bg-[#B7C5CE]" />
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span className="grid h-[72px] w-[72px] shrink-0 place-items-center overflow-hidden rounded-[20px] border border-[#D7E2E9] bg-[linear-gradient(145deg,#F8FBFC,#EEF4F7)] text-[#315672]">
                {cover ? <img src={cover.url} alt={cover.alt || item.nameAr} decoding="async" className="h-full w-full bg-white object-contain" /> : <MedicalSiteIcon name={equipmentIcon(item)} size={34} />}
              </span>
              <div className="min-w-0 flex-1 text-right">
                <span className="inline-flex rounded-full border border-[#DCE5EA] bg-[#EEF3F6] px-2.5 py-1 text-[10px] font-black text-[#405E75]">{item.categoryAr}</span>
                <h3 className="mt-2 truncate text-[21px] font-black leading-7 text-[#183149]">{item.nameAr}</h3>
                <p className="mt-0.5 truncate text-[13px] font-bold text-[#526675]" dir="ltr">{item.nameEn}</p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#D6E1EA] bg-[#F7F9FA] text-[#526675] outline-none active:bg-[#EEF3F6] focus-visible:ring-2 focus-visible:ring-[#CCA039]/55" aria-label="إغلاق">
              <X size={17} weight="bold" />
            </button>
          </div>
        </div>

        <div className="space-y-3 px-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-4">
          <section className="overflow-hidden rounded-[22px] border border-[#DCE5EA] bg-white">
            <div className="grid grid-cols-2 border-b border-[#E3EAF0] bg-[#F8FAFB] text-center">
              <div className="px-2 py-2.5">
                <div className="text-[15px] font-black text-[#183149]">{item.purpose.length}</div>
                <div className="mt-0.5 text-[9px] font-bold text-[#71808B]">وظائف</div>
              </div>
              <div className="border-r border-[#E3EAF0] px-2 py-2.5">
                <div className="text-[15px] font-black text-[#183149]">{item.keyPoints.length}</div>
                <div className="mt-0.5 text-[9px] font-bold text-[#71808B]">نقاط مهمة</div>
              </div>
            </div>
            <div className="px-3.5 py-3.5">
              <BilingualLabel label="ما هو؟ | What is it?" className="text-[11px] font-black text-[#405E75]" />
              <p className="mt-2 text-[12px] leading-6 text-[#465866]"><MixedDirectionText text={item.summary} /></p>
              <MediaGrid items={summaryMedia} />
            </div>
          </section>

          {item.clinicalNote && (
            <section className="rounded-[18px] border border-[#E8DFC9] bg-[#FFF9EE] px-3.5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#D9A441]" />
                <BilingualLabel label="ملاحظة سريرية | Clinical note" className="text-[11px] font-black text-[#8A6426]" />
              </div>
              <p className="mt-2 text-[11.5px] leading-[1.8] text-[#5B5142]"><MixedDirectionText text={item.clinicalNote} /></p>
              <MediaGrid items={clinicalMedia} />
            </section>
          )}

          <SoftList title="الوظيفة | Purpose" items={item.purpose} media={purposeMedia} />
          <SoftList title="نقاط مهمة | Key points" items={item.keyPoints} media={keyPointsMedia} />

          {gallery.length > 0 && (
            <section className="rounded-[18px] border border-[#DCE5EA] bg-white px-3.5 py-3.5">
              <BilingualLabel label="صور توضيحية | Illustrations" className="text-[11px] font-black text-[#405E75]" />
              <MediaGrid items={gallery} />
            </section>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function EquipmentDirectory({ initialQuery = '' }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'all' | EquipmentCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [equipmentContent, setEquipmentContent] = useState<RuntimeEquipmentContent>(() => localEquipmentContent());

  useEffect(() => {
    let active = true;
    void loadPublishedEquipmentContent().then((content) => {
      if (active) setEquipmentContent(content);
    });
    return () => {
      active = false;
    };
  }, []);

  // Reset search/filter only for a new incoming query, not when published
  // content finishes loading (that used to wipe what the user typed).
  const autoOpenedQuery = useRef<string | null>(null);
  useEffect(() => {
    setQuery(initialQuery);
    autoOpenedQuery.current = null;
    if (initialQuery.trim()) setCategory('all');
    else setSelectedId(null);
  }, [initialQuery]);

  // Open the exact match once per incoming query.
  useEffect(() => {
    const normalized = initialQuery.trim().toLowerCase();
    if (!normalized || autoOpenedQuery.current === normalized) return;
    const exact = equipmentContent.items.find(
      (item) => item.nameEn.toLowerCase() === normalized || item.nameAr.toLowerCase() === normalized,
    );
    if (exact) {
      autoOpenedQuery.current = normalized;
      setSelectedId(exact.id);
    }
  }, [initialQuery, equipmentContent.items]);

  const currentCategory = EQUIPMENT_FILTERS.find((item) => item.id === category)?.label ?? 'الكل';

  const categoryItems: StackMenuItem[] = EQUIPMENT_FILTERS.map((item) => ({
    id: item.id,
    title: item.label,
    description: item.id === 'all' ? 'كل المعدات والأدوات' : 'تصفية هذا القسم',
    leading: <MedicalSiteIcon name={equipmentCategoryIcon[item.id]} size={24} />,
    onSelect: () => setCategory(item.id as 'all' | EquipmentCategory),
  }));

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return equipmentContent.items.filter((item) => {
      const categoryMatch = category === 'all' || item.category === category;
      const queryMatch = !normalized || [
        item.nameAr,
        item.nameEn,
        item.categoryAr,
        item.summary,
        ...item.purpose,
        ...item.keyPoints,
        item.clinicalNote ?? '',
        ...item.tags,
      ].some((value) => value.toLowerCase().includes(normalized));
      return categoryMatch && queryMatch;
    });
  }, [category, query, equipmentContent.items]);

  const selected = selectedId ? equipmentContent.items.find((item) => item.id === selectedId) ?? null : null;
  const clearFilters = () => { setQuery(''); setCategory('all'); };

  return (
    <div className="space-y-3">
      <section className="rounded-[22px] border border-[#DCE5EA] bg-[#F8FAFB] p-3 shadow-[0_8px_22px_rgba(16,45,79,0.045)]">
        <div className="relative">
          <MagnifyingGlass size={19} weight="bold" className="absolute right-4 top-1/2 -translate-y-1/2 text-[#526F85]" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="البحث في عربة التخدير والمعدات" dir="auto" placeholder="Laryngoscope، منظار الحنجرة، OPA..." className="h-12 w-full rounded-[16px] border border-[#D8E2E9] bg-white pr-11 pl-3 text-xs font-semibold text-[#183149] outline-none placeholder:text-[#7A8995] focus:border-[#B58B2A] focus:ring-2 focus:ring-[#CCA039]/15" />
        </div>

        <div className="mt-2.5">
          <NotificationStackMenu title={currentCategory} description="قسم عربة التخدير والمعدات" icon={<MedicalSiteIcon name={equipmentCategoryIcon[category]} size={27} />} items={categoryItems} selectedId={category} />
        </div>

        <div className="mt-2.5 flex items-center justify-between px-1 text-[10px] font-bold text-[#66737F]">
          <span>عرض {filtered.length} من {equipmentContent.items.length}</span>
          {(query || category !== 'all') ? <button type="button" onClick={clearFilters} className="rounded-full px-2 py-1 text-[#8A6426] active:bg-[#F2E9D5]">مسح التصفية</button> : <span />}
        </div>
      </section>

      <div className="space-y-2.5">
        {filtered.map((item) => {
          const cover = coverImage(equipmentContent.mediaByEquipment[item.id] ?? []);
          return (
            <motion.button key={item.id} type="button" onClick={() => setSelectedId(item.id)} className="w-full rounded-[20px] border border-[#DCE5EA] bg-white px-3.5 py-3 text-right shadow-[0_5px_16px_rgba(16,45,79,0.045)] outline-none active:bg-[#F8FAFB] focus-visible:ring-2 focus-visible:ring-[#CCA039]/55">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[12px] border border-[#D7E2E9] bg-[#F4F7F9]">
                  {cover ? <img src={cover.url} alt={cover.alt || item.nameAr} decoding="async" className="h-full w-full object-contain" /> : <MedicalSiteIcon name={equipmentIcon(item)} size={26} />}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13px] font-black text-[#183149]">{item.nameAr}</h3>
                  <p className="mt-0.5 truncate text-[11px] font-bold text-[#526675]" dir="ltr">{item.nameEn}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#EEF3F6] px-2.5 py-1 text-[11px] font-black text-[#405E75]">{item.categoryAr}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-[#526675]">{item.summary}</p>
              <div className="mt-2 border-t border-[#DDE6EB] pt-2 text-[11px] font-black text-[#405E75]"><BilingualLabel label="التفاصيل | Details" /></div>
            </motion.button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-[24px] border border-dashed border-[#C9D6DF] bg-[linear-gradient(145deg,#F8FAFB,#F2F6F9)] p-7 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-[15px] border border-[#D7E2E9] bg-white"><MedicalSiteIcon name="equipment" size={29} /></div>
          <h3 className="mt-3 text-[13px] font-black text-[#183149]">ماكو جهاز أو أداة مطابقة</h3>
          <p className="mt-1.5 text-[10px] font-semibold text-[#66737F]">غيّر البحث أو ارجع لكل أقسام المعدات.</p>
          <button type="button" onClick={clearFilters} className="mt-3 min-h-10 rounded-[13px] bg-[#173A63] px-4 text-[10px] font-black text-white">عرض كل المعدات</button>
        </div>
      )}

      <AnimatePresence>
        {selected && <EquipmentSheet item={selected} media={equipmentContent.mediaByEquipment[selected.id] ?? []} onClose={() => setSelectedId(null)} />}
      </AnimatePresence>
    </div>
  );
}
