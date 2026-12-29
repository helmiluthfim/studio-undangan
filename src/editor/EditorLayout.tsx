import { useEffect, useState } from 'react';
import { useProjectStore } from '../store';
import { ExportModal } from './ExportModal';
import { GuestsModal } from './GuestsModal';
import { HomePage } from './HomePage';
import { LeftPanel } from './LeftPanel';
import { MobileTabBar } from './MobileTabBar';
import { PreviewCanvas } from './PreviewCanvas';
import { RightPanel } from './RightPanel';
import { RsvpModal } from './RsvpModal';
import { TopBar } from './TopBar';

export function EditorLayout() {
  const initialized = useProjectStore((state) => state.initialized);
  const loading = useProjectStore((state) => state.loading);
  const projects = useProjectStore((state) => state.projects);
  const activeProject = useProjectStore((state) => state.activeProject);
  const mediaUrls = useProjectStore((state) => state.mediaUrls);
  const selectedSectionId = useProjectStore((state) => state.selectedSectionId);
  const activeMobileTab = useProjectStore((state) => state.activeMobileTab);
  const saveStatus = useProjectStore((state) => state.saveStatus);
  const canUndo = useProjectStore((state) => state.past.length > 0);
  const canRedo = useProjectStore((state) => state.future.length > 0);

  const hydrateStore = useProjectStore((state) => state.hydrateStore);
  const openProject = useProjectStore((state) => state.openProject);
  const closeProject = useProjectStore((state) => state.closeProject);
  const flushSave = useProjectStore((state) => state.flushSave);
  const createProject = useProjectStore((state) => state.createProject);
  const duplicateProject = useProjectStore((state) => state.duplicateProject);
  const deleteProject = useProjectStore((state) => state.deleteProject);
  const importProjectJson = useProjectStore((state) => state.importProjectJson);

  const setSelectedSectionId = useProjectStore((state) => state.setSelectedSectionId);
  const setActiveMobileTab = useProjectStore((state) => state.setActiveMobileTab);
  const updateMeta = useProjectStore((state) => state.updateMeta);
  const updateSection = useProjectStore((state) => state.updateSection);
  const moveSection = useProjectStore((state) => state.moveSection);
  const addSection = useProjectStore((state) => state.addSection);
  const duplicateSection = useProjectStore((state) => state.duplicateSection);
  const removeSection = useProjectStore((state) => state.removeSection);
  const setTheme = useProjectStore((state) => state.setTheme);
  const applyThemePreset = useProjectStore((state) => state.applyThemePreset);
  const setAnimation = useProjectStore((state) => state.setAnimation);
  const applyAnimationPreset = useProjectStore((state) => state.applyAnimationPreset);
  const [testElementRequest, setTestElementRequest] = useState<{
    sectionId: string;
    elementKey: string;
    nonce: number;
  } | null>(null);
  const uploadMedia = useProjectStore((state) => state.uploadMedia);
  const uploadMusic = useProjectStore((state) => state.uploadMusic);
  const updateMusic = useProjectStore((state) => state.updateMusic);
  const removeMusic = useProjectStore((state) => state.removeMusic);
  const updateRsvp = useProjectStore((state) => state.updateRsvp);
  const setGuests = useProjectStore((state) => state.setGuests);
  const undo = useProjectStore((state) => state.undo);
  const redo = useProjectStore((state) => state.redo);
  const [guestsModalOpen, setGuestsModalOpen] = useState(false);
  const [rsvpModalOpen, setRsvpModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  useEffect(() => {
    if (!initialized) {
      void hydrateStore();
    }
  }, [initialized, hydrateStore]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      void flushSave();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [flushSave]);

  useEffect(() => {
    if (!activeProject) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditingField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditingField) {
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject, undo, redo]);

  if (!activeProject) {
    return (
      <HomePage
        projects={projects}
        loading={loading || !initialized}
        onOpenProject={(id) => void openProject(id)}
        onCreateProject={async (eventType, title) => {
          const created = await createProject(eventType, title);
          await openProject(created.id);
        }}
        onDuplicateProject={async (id) => {
          await duplicateProject(id);
        }}
        onDeleteProject={deleteProject}
        onImportJson={importProjectJson}
      />
    );
  }

  const selectedSection =
    activeProject.sections.find((s) => s.id === selectedSectionId) ??
    activeProject.sections[0] ??
    null;

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-zinc-100 text-zinc-900">
      <TopBar
        projectTitle={activeProject.meta.title}
        guestCount={activeProject.guests.length}
        rsvpConfigured={Boolean(activeProject.rsvp.endpoint.trim())}
        saveStatus={saveStatus}
        canUndo={canUndo}
        canRedo={canRedo}
        onBackHome={() => void closeProject()}
        onOpenGuests={() => setGuestsModalOpen(true)}
        onOpenRsvp={() => setRsvpModalOpen(true)}
        onOpenExport={() => setExportModalOpen(true)}
        onUndo={undo}
        onRedo={redo}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div
          className={`${
            activeMobileTab === 'sections' ? 'flex' : 'hidden'
          } h-full w-full min-[900px]:flex min-[900px]:w-auto`}
        >
          <LeftPanel
            sections={activeProject.sections}
            selectedSectionId={selectedSection?.id ?? null}
            onSelectSection={(id) => {
              setSelectedSectionId(id);
            }}
            onMoveSection={moveSection}
            onToggleVisibility={(sectionId) => {
              updateSection(sectionId, (section) => ({
                ...section,
                visible: !section.visible,
              }));
            }}
            onAddSection={(type) => addSection(type, selectedSection?.id)}
            onDuplicateSection={duplicateSection}
            onRemoveSection={removeSection}
            onUndoDelete={undo}
          />
        </div>

        <div
          className={`${
            activeMobileTab === 'preview' ? 'flex' : 'hidden'
          } h-full min-w-0 flex-1 min-[900px]:flex`}
        >
          <PreviewCanvas
            project={activeProject}
            mediaUrls={mediaUrls}
            selectedSectionId={selectedSection?.id ?? null}
            testElementRequest={testElementRequest}
            onSelectSection={setSelectedSectionId}
          />
        </div>

        <div
          className={`${
            activeMobileTab === 'properties' ? 'flex' : 'hidden'
          } h-full w-full min-[900px]:flex min-[900px]:w-auto`}
        >
          <RightPanel
            project={activeProject}
            mediaUrls={mediaUrls}
            selectedSection={selectedSection}
            onUpdateMeta={updateMeta}
            onUpdateSection={updateSection}
            onSetTheme={setTheme}
            onApplyThemePreset={applyThemePreset}
            onSetAnimation={setAnimation}
            onApplyAnimationPreset={applyAnimationPreset}
            onTestElement={(sectionId, elementKey) =>
              setTestElementRequest({ sectionId, elementKey, nonce: Date.now() })
            }
            onUploadMedia={uploadMedia}
            onUploadMusic={uploadMusic}
            onUpdateMusic={updateMusic}
            onRemoveMusic={removeMusic}
          />
        </div>
      </div>

      <MobileTabBar
        activeTab={activeMobileTab}
        onSelectTab={setActiveMobileTab}
      />

      {guestsModalOpen ? (
        <GuestsModal
          project={activeProject}
          onUpdateMeta={updateMeta}
          onSetGuests={setGuests}
          onClose={() => setGuestsModalOpen(false)}
        />
      ) : null}

      {rsvpModalOpen ? (
        <RsvpModal
          rsvp={activeProject.rsvp}
          onUpdateRsvp={updateRsvp}
          onClose={() => setRsvpModalOpen(false)}
        />
      ) : null}

      {exportModalOpen ? (
        <ExportModal
          project={activeProject}
          onUpdateMeta={updateMeta}
          onJumpToSection={(sectionId) => {
            setSelectedSectionId(sectionId);
            setActiveMobileTab('properties');
          }}
          onOpenRsvp={() => setRsvpModalOpen(true)}
          onOpenGuests={() => setGuestsModalOpen(true)}
          onClose={() => setExportModalOpen(false)}
        />
      ) : null}
    </div>
  );
}
