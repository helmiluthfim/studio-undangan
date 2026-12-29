import { create } from 'zustand';
import {
  collectProjectMediaSpecs,
  createDefaultSection,
  createSectionId,
  generateGradientBlob,
  SAMPLE_BY_EVENT_TYPE,
  SAMPLE_PROJECTS,
  SECTION_ANIM_ELEMENTS,
  type AnimationPresetConfig,
  type ThemePreset,
} from '../data';
import {
  blobToDataUrl,
  buildMediaKey,
  cloneMediaForProject,
  deleteProjectAndMedia,
  extractLogicalMediaId,
  getMediaByProject,
  listProjects,
  processUploadedMusic,
  processUploadedPhoto,
  saveMedia,
  saveProject,
} from '../storage';
import {
  parseProjectJson,
  type EventType,
  type GuestItem,
  type InvitationProject,
  type InvitationSection,
  type MobilePanelTab,
  type ProjectAnimation,
  type ProjectMeta,
  type ProjectMusic,
  type ProjectTheme,
  type RsvpConfig,
  type SaveStatus,
  type SectionType,
} from '../types';

const MAX_HISTORY = 50;
const AUTOSAVE_DELAY_MS = 800;
const COALESCE_WINDOW_MS = 1200;

let saveTimer: number | null = null;
let lastCoalesceKey: string | null = null;
let lastCoalesceTime = 0;

function cloneProject(project: InvitationProject): InvitationProject {
  return JSON.parse(JSON.stringify(project)) as InvitationProject;
}

function generateProjectId(): string {
  return `prj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

async function seedProjectMedia(project: InvitationProject): Promise<void> {
  const specs = collectProjectMediaSpecs(project);
  const now = new Date().toISOString();
  await Promise.all(
    specs.map(async (spec) => {
      const blob = await generateGradientBlob(spec);
      if (blob.size > 0) {
        await saveMedia({
          id: buildMediaKey(project.id, spec.id),
          projectId: project.id,
          mimeType: blob.type || 'image/png',
          name: spec.name,
          blob,
          createdAt: now,
        });
      }
    }),
  );
}

async function loadMediaDataUrls(projectId: string): Promise<Record<string, string>> {
  const records = await getMediaByProject(projectId);
  const map: Record<string, string> = {};
  await Promise.all(
    records.map(async (rec) => {
      try {
        const dataUrl = await blobToDataUrl(rec.blob);
        if (dataUrl) {
          map[extractLogicalMediaId(projectId, rec.id)] = dataUrl;
        }
      } catch {
        // Abaikan satu media yang gagal dibaca agar pratinjau tetap tampil
      }
    }),
  );
  return map;
}

function upsertProjectInList(
  projects: InvitationProject[],
  updated: InvitationProject,
): InvitationProject[] {
  const index = projects.findIndex((item) => item.id === updated.id);
  if (index === -1) {
    return [updated, ...projects];
  }
  const next = projects.slice();
  next[index] = updated;
  return next;
}

export interface EditorState {
  initialized: boolean;
  loading: boolean;
  projects: InvitationProject[];
  activeProject: InvitationProject | null;
  mediaUrls: Record<string, string>;
  selectedSectionId: string | null;
  activeMobileTab: MobilePanelTab;
  saveStatus: SaveStatus;
  past: InvitationProject[];
  future: InvitationProject[];

  hydrateStore: () => Promise<void>;
  openProject: (id: string) => Promise<void>;
  closeProject: () => Promise<void>;
  flushSave: () => Promise<void>;
  createProject: (eventType: EventType, customTitle?: string) => Promise<InvitationProject>;
  duplicateProject: (id: string) => Promise<InvitationProject | null>;
  deleteProject: (id: string) => Promise<void>;
  importProjectJson: (
    rawJson: string,
  ) => Promise<{ ok: true; project: InvitationProject } | { ok: false; error: string }>;

  setSelectedSectionId: (id: string | null) => void;
  setActiveMobileTab: (tab: MobilePanelTab) => void;

  updateMeta: (patch: Partial<ProjectMeta>, coalesceKey?: string) => void;
  updateSection: (
    sectionId: string,
    updater: (section: InvitationSection) => InvitationSection,
    coalesceKey?: string,
  ) => void;
  moveSection: (fromIndex: number, toIndex: number) => void;
  addSection: (type: SectionType, afterSectionId?: string) => void;
  duplicateSection: (sectionId: string) => void;
  removeSection: (sectionId: string) => void;
  setTheme: (patch: Partial<ProjectTheme>, coalesceKey?: string) => void;
  applyThemePreset: (preset: ThemePreset) => void;
  setAnimation: (patch: Partial<ProjectAnimation>) => void;
  applyAnimationPreset: (preset: AnimationPresetConfig) => void;
  uploadMedia: (
    file: File,
  ) => Promise<{ ok: true; mediaId: string } | { ok: false; error: string }>;
  uploadMusic: (
    file: File,
  ) => Promise<{ ok: true; mediaId: string } | { ok: false; error: string }>;
  updateMusic: (patch: Partial<ProjectMusic>) => void;
  removeMusic: () => void;
  updateRsvp: (patch: Partial<RsvpConfig>, coalesceKey?: string) => void;
  setGuests: (guests: GuestItem[]) => void;
  undo: () => void;
  redo: () => void;
}

export const useProjectStore = create<EditorState>((set, get) => {
  const scheduleAutosave = (project: InvitationProject) => {
    if (saveTimer !== null) {
      window.clearTimeout(saveTimer);
    }
    set({ saveStatus: 'saving' });
    saveTimer = window.setTimeout(() => {
      saveTimer = null;
      const latest = get().activeProject;
      const target = latest && latest.id === project.id ? latest : project;
      void saveProject(target)
        .then(() => {
          set((state) => ({
            saveStatus: 'saved',
            projects: upsertProjectInList(state.projects, target),
          }));
        })
        .catch(() => {
          set({ saveStatus: 'error' });
        });
    }, AUTOSAVE_DELAY_MS);
  };

  const applyMutation = (
    mutator: (draft: InvitationProject) => InvitationProject,
    coalesceKey?: string,
    nextSelectedId?: string | null,
  ) => {
    const current = get().activeProject;
    if (!current) {
      return;
    }

    const updated = mutator(cloneProject(current));
    const now = Date.now();
    const shouldCoalesce =
      Boolean(coalesceKey) &&
      coalesceKey === lastCoalesceKey &&
      now - lastCoalesceTime < COALESCE_WINDOW_MS;

    let nextPast = get().past;
    if (!shouldCoalesce) {
      nextPast = [...nextPast, cloneProject(current)];
      if (nextPast.length > MAX_HISTORY) {
        nextPast = nextPast.slice(nextPast.length - MAX_HISTORY);
      }
    }

    lastCoalesceKey = coalesceKey ?? null;
    lastCoalesceTime = coalesceKey ? now : 0;

    set((state) => ({
      activeProject: updated,
      projects: upsertProjectInList(state.projects, updated),
      past: nextPast,
      future: [],
      selectedSectionId:
        nextSelectedId !== undefined ? nextSelectedId : state.selectedSectionId,
    }));

    scheduleAutosave(updated);
  };

  return {
    initialized: false,
    loading: false,
    projects: [],
    activeProject: null,
    mediaUrls: {},
    selectedSectionId: null,
    activeMobileTab: 'preview',
    saveStatus: 'idle',
    past: [],
    future: [],

    hydrateStore: async () => {
      if (get().loading) {
        return;
      }
      set({ loading: true });
      try {
        let existing = await listProjects();
        if (existing.length === 0) {
          const seeded: InvitationProject[] = [];
          for (const sample of SAMPLE_PROJECTS) {
            const copy = cloneProject(sample);
            await saveProject(copy);
            await seedProjectMedia(copy);
            seeded.push(copy);
          }
          existing = seeded;
        }
        set({
          projects: existing,
          initialized: true,
          loading: false,
        });
      } catch {
        set({
          projects: SAMPLE_PROJECTS.map((sample) => cloneProject(sample)),
          initialized: true,
          loading: false,
        });
      }
    },

    openProject: async (id) => {
      await get().flushSave();
      const target = get().projects.find((item) => item.id === id);
      if (!target) {
        return;
      }
      lastCoalesceKey = null;
      lastCoalesceTime = 0;

      const mediaUrls = await loadMediaDataUrls(target.id).catch(() => ({}));
      set({
        activeProject: cloneProject(target),
        mediaUrls,
        selectedSectionId: target.sections[0]?.id ?? null,
        activeMobileTab: 'preview',
        saveStatus: 'saved',
        past: [],
        future: [],
      });
    },

    closeProject: async () => {
      await get().flushSave();
      lastCoalesceKey = null;
      lastCoalesceTime = 0;
      set({
        activeProject: null,
        mediaUrls: {},
        selectedSectionId: null,
        past: [],
        future: [],
      });
    },

    flushSave: async () => {
      if (saveTimer !== null) {
        window.clearTimeout(saveTimer);
        saveTimer = null;
      }
      const current = get().activeProject;
      if (!current) {
        return;
      }
      try {
        await saveProject(current);
        set((state) => ({
          saveStatus: 'saved',
          projects: upsertProjectInList(state.projects, current),
        }));
      } catch {
        set({ saveStatus: 'error' });
      }
    },

    createProject: async (eventType, customTitle) => {
      const template = cloneProject(SAMPLE_BY_EVENT_TYPE[eventType]);
      const newProject: InvitationProject = {
        ...template,
        id: generateProjectId(),
        meta: {
          ...template.meta,
          title: customTitle?.trim() || `${template.meta.title} Baru`,
        },
      };
      await saveProject(newProject);
      await seedProjectMedia(newProject);
      set((state) => ({
        projects: [newProject, ...state.projects],
      }));
      return newProject;
    },

    duplicateProject: async (id) => {
      const source = get().projects.find((item) => item.id === id);
      if (!source) {
        return null;
      }
      const duplicated: InvitationProject = {
        ...cloneProject(source),
        id: generateProjectId(),
        meta: {
          ...source.meta,
          title: `${source.meta.title} (Salinan)`,
        },
      };
      await saveProject(duplicated);
      await cloneMediaForProject(source.id, duplicated.id);
      set((state) => ({
        projects: [duplicated, ...state.projects],
      }));
      return duplicated;
    },

    deleteProject: async (id) => {
      await deleteProjectAndMedia(id);
      set((state) => ({
        projects: state.projects.filter((item) => item.id !== id),
        activeProject: state.activeProject?.id === id ? null : state.activeProject,
      }));
    },

    importProjectJson: async (rawJson) => {
      const parsed = parseProjectJson(rawJson);
      if (!parsed.ok) {
        return parsed;
      }
      const existingIds = new Set(get().projects.map((p) => p.id));
      const project = cloneProject(parsed.project);
      if (existingIds.has(project.id)) {
        project.id = generateProjectId();
      }
      await saveProject(project);
      await seedProjectMedia(project);
      set((state) => ({
        projects: [project, ...state.projects],
      }));
      return { ok: true, project };
    },

    setSelectedSectionId: (id) => set({ selectedSectionId: id }),
    setActiveMobileTab: (tab) => set({ activeMobileTab: tab }),

    updateMeta: (patch, coalesceKey) => {
      applyMutation(
        (draft) => ({
          ...draft,
          meta: { ...draft.meta, ...patch },
        }),
        coalesceKey,
      );
    },

    updateSection: (sectionId, updater, coalesceKey) => {
      applyMutation(
        (draft) => ({
          ...draft,
          sections: draft.sections.map((section) =>
            section.id === sectionId ? updater(section) : section,
          ),
        }),
        coalesceKey,
      );
    },

    moveSection: (fromIndex, toIndex) => {
      applyMutation((draft) => {
        const list = draft.sections.slice();
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= list.length ||
          toIndex >= list.length ||
          fromIndex === toIndex
        ) {
          return draft;
        }
        const moving = list[fromIndex];
        if (!moving || moving.type === 'cover') {
          return draft;
        }

        // Bagian cover selalu terkunci di paling atas
        let firstNonCoverIndex = 0;
        while (
          firstNonCoverIndex < list.length &&
          list[firstNonCoverIndex]?.type === 'cover'
        ) {
          firstNonCoverIndex += 1;
        }
        const clampedTo = Math.max(firstNonCoverIndex, toIndex);
        if (clampedTo === fromIndex) {
          return draft;
        }

        const [moved] = list.splice(fromIndex, 1);
        if (!moved) {
          return draft;
        }
        list.splice(clampedTo, 0, moved);
        return { ...draft, sections: list };
      });
    },

    addSection: (type, afterSectionId) => {
      const newSection = createDefaultSection(type);
      applyMutation(
        (draft) => {
          const nextSections = draft.sections.slice();
          if (type === 'cover') {
            nextSections.unshift(newSection);
            return { ...draft, sections: nextSections };
          }
          if (afterSectionId) {
            const idx = nextSections.findIndex((s) => s.id === afterSectionId);
            if (idx !== -1) {
              nextSections.splice(idx + 1, 0, newSection);
              return { ...draft, sections: nextSections };
            }
          }
          nextSections.push(newSection);
          return { ...draft, sections: nextSections };
        },
        undefined,
        newSection.id,
      );
    },

    duplicateSection: (sectionId) => {
      let duplicatedId: string | null = null;
      applyMutation(
        (draft) => {
          const idx = draft.sections.findIndex((s) => s.id === sectionId);
          const source = draft.sections[idx];
          if (idx === -1 || !source) {
            return draft;
          }
          const copy = JSON.parse(JSON.stringify(source)) as InvitationSection;
          copy.id = createSectionId(copy.type);
          duplicatedId = copy.id;
          const nextSections = draft.sections.slice();
          nextSections.splice(idx + 1, 0, copy);
          return { ...draft, sections: nextSections };
        },
        undefined,
      );
      if (duplicatedId) {
        set({ selectedSectionId: duplicatedId });
      }
    },

    removeSection: (sectionId) => {
      const current = get().activeProject;
      if (!current) {
        return;
      }
      const nextSections = current.sections.filter((s) => s.id !== sectionId);
      const nextSelected =
        get().selectedSectionId === sectionId
          ? nextSections[0]?.id ?? null
          : get().selectedSectionId;

      applyMutation(
        (draft) => ({
          ...draft,
          sections: draft.sections.filter((s) => s.id !== sectionId),
        }),
        undefined,
        nextSelected,
      );
    },

    setTheme: (patch, coalesceKey) => {
      applyMutation(
        (draft) => ({
          ...draft,
          theme: {
            ...draft.theme,
            ...patch,
            colors: patch.colors
              ? { ...draft.theme.colors, ...patch.colors }
              : draft.theme.colors,
            fonts: patch.fonts
              ? { ...draft.theme.fonts, ...patch.fonts }
              : draft.theme.fonts,
          },
        }),
        coalesceKey,
      );
    },

    applyThemePreset: (preset) => {
      applyMutation((draft) => ({
        ...draft,
        theme: {
          id: preset.theme.id,
          colors: { ...preset.theme.colors },
          fonts: { ...preset.theme.fonts },
          radius: preset.theme.radius,
          spacing: preset.theme.spacing,
          ornament: preset.theme.ornament,
        },
        animation: {
          preset: preset.animation.preset,
          opening: preset.animation.opening,
          particles: { ...preset.animation.particles },
          speed: preset.animation.speed,
        },
      }));
    },

    setAnimation: (patch) => {
      applyMutation((draft) => ({
        ...draft,
        animation: {
          ...draft.animation,
          ...patch,
          particles: patch.particles
            ? { ...draft.animation.particles, ...patch.particles }
            : draft.animation.particles,
        },
      }));
    },

    applyAnimationPreset: (preset) => {
      applyMutation((draft) => ({
        ...draft,
        animation: {
          ...preset.animation,
          particles: { ...preset.animation.particles },
        },
        sections: draft.sections.map((section) => {
          const nextAnim = { ...section.anim };
          const elements = SECTION_ANIM_ELEMENTS[section.type];
          for (const el of elements) {
            nextAnim[el.key] = { ...preset.elements[el.presetSlot] };
          }
          return {
            ...section,
            anim: nextAnim,
          };
        }),
      }));
    },

    uploadMedia: async (file) => {
      const current = get().activeProject;
      if (!current) {
        return { ok: false, error: 'Tidak ada proyek yang sedang dibuka.' };
      }
      const processed = await processUploadedPhoto(file);
      if (!processed.ok) {
        return processed;
      }
      const mediaId = `media_img_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      try {
        await saveMedia({
          id: buildMediaKey(current.id, mediaId),
          projectId: current.id,
          mimeType: processed.blob.type || 'image/webp',
          name: file.name,
          blob: processed.blob,
          createdAt: new Date().toISOString(),
        });
        set((state) => ({
          mediaUrls: {
            ...state.mediaUrls,
            [mediaId]: processed.dataUrl,
          },
        }));
        return { ok: true, mediaId };
      } catch {
        return { ok: false, error: 'Gagal menyimpan foto ke penyimpanan lokal.' };
      }
    },

    uploadMusic: async (file) => {
      const current = get().activeProject;
      if (!current) {
        return { ok: false, error: 'Tidak ada proyek yang sedang dibuka.' };
      }
      const processed = await processUploadedMusic(file);
      if (!processed.ok) {
        return processed;
      }
      const mediaId = `media_song_${Date.now().toString(36)}`;
      try {
        await saveMedia({
          id: buildMediaKey(current.id, mediaId),
          projectId: current.id,
          mimeType: processed.blob.type || 'audio/mpeg',
          name: file.name,
          blob: processed.blob,
          createdAt: new Date().toISOString(),
        });
        set((state) => ({
          mediaUrls: {
            ...state.mediaUrls,
            [mediaId]: processed.dataUrl,
          },
        }));
        applyMutation((draft) => ({
          ...draft,
          music: {
            ...draft.music,
            mediaId,
          },
        }));
        return { ok: true, mediaId };
      } catch {
        return { ok: false, error: 'Gagal menyimpan musik ke penyimpanan lokal.' };
      }
    },

    updateMusic: (patch) => {
      applyMutation((draft) => ({
        ...draft,
        music: {
          ...draft.music,
          ...patch,
        },
      }));
    },

    removeMusic: () => {
      applyMutation((draft) => ({
        ...draft,
        music: {
          ...draft.music,
          mediaId: '',
        },
      }));
    },

    updateRsvp: (patch, coalesceKey) => {
      applyMutation(
        (draft) => ({
          ...draft,
          rsvp: {
            ...draft.rsvp,
            ...patch,
          },
        }),
        coalesceKey,
      );
    },

    setGuests: (guests) => {
      applyMutation((draft) => ({
        ...draft,
        guests: guests.map((g) => ({ ...g })),
      }));
    },

    undo: () => {
      const { past, future, activeProject } = get();
      if (!activeProject || past.length === 0) {
        return;
      }
      lastCoalesceKey = null;
      lastCoalesceTime = 0;

      const previous = past[past.length - 1];
      if (!previous) {
        return;
      }
      const nextPast = past.slice(0, -1);
      const nextFuture = [cloneProject(activeProject), ...future].slice(0, MAX_HISTORY);

      set((state) => ({
        activeProject: previous,
        projects: upsertProjectInList(state.projects, previous),
        past: nextPast,
        future: nextFuture,
        selectedSectionId: previous.sections.some((s) => s.id === state.selectedSectionId)
          ? state.selectedSectionId
          : previous.sections[0]?.id ?? null,
      }));
      scheduleAutosave(previous);
    },

    redo: () => {
      const { past, future, activeProject } = get();
      if (!activeProject || future.length === 0) {
        return;
      }
      lastCoalesceKey = null;
      lastCoalesceTime = 0;

      const next = future[0];
      if (!next) {
        return;
      }
      const nextFuture = future.slice(1);
      const nextPast = [...past, cloneProject(activeProject)].slice(-MAX_HISTORY);

      set((state) => ({
        activeProject: next,
        projects: upsertProjectInList(state.projects, next),
        past: nextPast,
        future: nextFuture,
        selectedSectionId: next.sections.some((s) => s.id === state.selectedSectionId)
          ? state.selectedSectionId
          : next.sections[0]?.id ?? null,
      }));
      scheduleAutosave(next);
    },
  };
});
