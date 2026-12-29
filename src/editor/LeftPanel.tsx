import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  Plus,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  SECTION_TYPE_LABELS,
  type InvitationSection,
  type SectionType,
} from '../types';
import { AddSectionModal } from './AddSectionModal';

interface LeftPanelProps {
  sections: InvitationSection[];
  selectedSectionId: string | null;
  onSelectSection: (id: string) => void;
  onMoveSection: (fromIndex: number, toIndex: number) => void;
  onToggleVisibility: (sectionId: string) => void;
  onAddSection: (type: SectionType) => void;
  onDuplicateSection: (sectionId: string) => void;
  onRemoveSection: (sectionId: string) => void;
  onUndoDelete: () => void;
}

function getSectionSummary(section: InvitationSection): string {
  switch (section.type) {
    case 'cover':
      return section.content.heading;
    case 'hero':
      return section.content.heading;
    case 'profile':
      return section.content.heading;
    case 'events':
      return section.content.heading || `${section.content.items.length} acara`;
    case 'countdown':
      return section.content.heading;
    case 'location':
      return section.content.venue;
    case 'story':
      return section.content.heading;
    case 'gallery':
      return section.content.heading;
    case 'gift':
      return section.content.heading;
    case 'rsvp':
      return section.content.heading;
    case 'closing':
      return section.content.heading;
  }
}

interface SortableSectionRowProps {
  section: InvitationSection;
  index: number;
  isSelected: boolean;
  canDelete: boolean;
  onSelect: () => void;
  onToggleVisibility: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function SortableSectionRow({
  section,
  index,
  isSelected,
  canDelete,
  onSelect,
  onToggleVisibility,
  onDuplicate,
  onDelete,
}: SortableSectionRowProps) {
  const isCover = section.type === 'cover';
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id, disabled: isCover });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`rounded-md border bg-white transition-colors ${
        isDragging ? 'z-10 border-zinc-900 shadow-md opacity-95' : ''
      } ${
        isSelected && !isDragging
          ? 'border-zinc-900 bg-zinc-50'
          : !isDragging
            ? 'border-transparent hover:border-zinc-200 hover:bg-zinc-50'
            : ''
      }`}
    >
      <div className="flex items-center gap-1 px-1.5 py-2">
        {isCover ? (
          <span
            title="Bagian sampul selalu di paling atas"
            className="flex h-7 w-6 shrink-0 items-center justify-center text-zinc-300"
          >
            <Lock className="h-3.5 w-3.5" />
          </span>
        ) : (
          <button
            type="button"
            aria-label={`Seret urutan ${SECTION_TYPE_LABELS[section.type]}`}
            className="flex h-7 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700 active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={onSelect}
          className="flex min-w-0 flex-1 flex-col text-left"
        >
          <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <span className="tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span>{SECTION_TYPE_LABELS[section.type]}</span>
          </span>
          <span
            className={`truncate text-xs font-medium ${
              section.visible ? 'text-zinc-900' : 'text-zinc-400 line-through'
            }`}
          >
            {getSectionSummary(section)}
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onToggleVisibility}
            title={section.visible ? 'Sembunyikan' : 'Tampilkan'}
            aria-label={section.visible ? 'Sembunyikan bagian' : 'Tampilkan bagian'}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-800"
          >
            {section.visible ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            title="Gandakan bagian"
            aria-label="Gandakan bagian"
            className="rounded p-1 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-800"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canDelete}
            onClick={onDelete}
            title="Hapus bagian"
            aria-label="Hapus bagian"
            className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-700 disabled:opacity-30"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </li>
  );
}

export function LeftPanel({
  sections,
  selectedSectionId,
  onSelectSection,
  onMoveSection,
  onToggleVisibility,
  onAddSection,
  onDuplicateSection,
  onRemoveSection,
  onUndoDelete,
}: LeftPanelProps) {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deletedBanner, setDeletedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!deletedBanner) {
      return undefined;
    }
    const timer = window.setTimeout(() => setDeletedBanner(null), 5000);
    return () => window.clearTimeout(timer);
  }, [deletedBanner]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    const fromIndex = sections.findIndex((s) => s.id === active.id);
    const toIndex = sections.findIndex((s) => s.id === over.id);
    if (fromIndex === -1 || toIndex === -1) {
      return;
    }
    onMoveSection(fromIndex, toIndex);
  };

  const handleDelete = (section: InvitationSection) => {
    onRemoveSection(section.id);
    setDeletedBanner(SECTION_TYPE_LABELS[section.type]);
  };

  return (
    <aside
      aria-label="Daftar bagian undangan"
      className="flex h-full w-full flex-col bg-white min-[900px]:w-[280px] min-[900px]:shrink-0 min-[900px]:border-r min-[900px]:border-zinc-200"
    >
      <div className="border-b border-zinc-200 px-4 py-3.5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-zinc-900">Bagian</h2>
          <span className="text-xs text-zinc-500 tabular-nums">
            {sections.length}
          </span>
        </div>
      </div>

      {deletedBanner ? (
        <div
          role="status"
          className="flex items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700"
        >
          <span className="truncate">{deletedBanner} dihapus</span>
          <button
            type="button"
            onClick={() => {
              onUndoDelete();
              setDeletedBanner(null);
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 font-semibold text-zinc-900 hover:bg-zinc-200/70"
          >
            <Undo2 className="h-3 w-3" />
            <span>Urungkan</span>
          </button>
        </div>
      ) : null}

      <div className="flex-1 overflow-y-auto px-2 py-2">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={sections.map((s) => s.id)}
            strategy={verticalListSortingStrategy}
          >
            <ul className="space-y-1">
              {sections.map((section, index) => (
                <SortableSectionRow
                  key={section.id}
                  section={section}
                  index={index}
                  isSelected={section.id === selectedSectionId}
                  canDelete={sections.length > 1 && section.type !== 'cover'}
                  onSelect={() => onSelectSection(section.id)}
                  onToggleVisibility={() => onToggleVisibility(section.id)}
                  onDuplicate={() => onDuplicateSection(section.id)}
                  onDelete={() => handleDelete(section)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </div>

      <div className="border-t border-zinc-200 p-3">
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Tambah bagian</span>
        </button>
      </div>

      <AddSectionModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSelect={onAddSection}
      />
    </aside>
  );
}
