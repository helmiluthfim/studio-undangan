import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { buildInvitationDocument, renderInvitation } from '../renderer';
import type { InvitationProject } from '../types';

type PreviewWidth = 360 | 390 | 768 | 1280;

const PREVIEW_WIDTHS: ReadonlyArray<PreviewWidth> = [360, 390, 768, 1280];
const PREVIEW_DEBOUNCE_MS = 300;

interface PreviewCanvasProps {
  project: InvitationProject;
  mediaUrls: Record<string, string>;
  selectedSectionId: string | null;
  testElementRequest?: { sectionId: string; elementKey: string; nonce: number } | null;
  onSelectSection: (sectionId: string) => void;
}

export function PreviewCanvas({
  project,
  mediaUrls,
  selectedSectionId,
  testElementRequest,
  onSelectSection,
}: PreviewCanvasProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const scrollYRef = useRef(0);
  const isOpenRef = useRef(false);
  const lastProjectIdRef = useRef(project.id);
  const selectedSectionRef = useRef<string | null>(selectedSectionId);
  const onSelectSectionRef = useRef(onSelectSection);

  const [viewportWidth, setViewportWidth] = useState<PreviewWidth>(390);
  const [srcDoc, setSrcDoc] = useState(() => {
    const rendered = renderInvitation(project, {
      mode: 'preview',
      assetUrl: (mediaId) => mediaUrls[mediaId] ?? '',
    });
    return buildInvitationDocument(
      rendered,
      project.meta.title,
      [project.theme.fonts.heading, project.theme.fonts.body],
      {
        description: project.meta.description || project.meta.title,
        siteUrl: project.meta.siteUrl,
      },
    );
  });

  useEffect(() => {
    selectedSectionRef.current = selectedSectionId;
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'preview:highlight', sectionId: selectedSectionId ?? '' },
      '*',
    );
  }, [selectedSectionId]);

  useEffect(() => {
    if (!testElementRequest) {
      return;
    }
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: 'preview:test-element',
        sectionId: testElementRequest.sectionId,
        elementKey: testElementRequest.elementKey,
      },
      '*',
    );
  }, [testElementRequest]);

  useEffect(() => {
    onSelectSectionRef.current = onSelectSection;
  }, [onSelectSection]);

  // Saat berpindah proyek, reset status gulir & sampul dan render seketika
  useEffect(() => {
    const projectChanged = lastProjectIdRef.current !== project.id;
    const generateDoc = () => {
      const rendered = renderInvitation(project, {
        mode: 'preview',
        assetUrl: (mediaId) => mediaUrls[mediaId] ?? '',
      });
      setSrcDoc(
        buildInvitationDocument(
          rendered,
          project.meta.title,
          [project.theme.fonts.heading, project.theme.fonts.body],
          {
            description: project.meta.description || project.meta.title,
            siteUrl: project.meta.siteUrl,
          },
        ),
      );
    };

    if (projectChanged) {
      lastProjectIdRef.current = project.id;
      scrollYRef.current = 0;
      isOpenRef.current = false;
      generateDoc();
      return undefined;
    }

    const timer = window.setTimeout(generateDoc, PREVIEW_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [project, mediaUrls]);

  // Dengarkan postMessage hanya dari jendela iframe pratinjau ini
  useEffect(() => {
    const handleMessage = (event: MessageEvent<unknown>) => {
      const targetWindow = iframeRef.current?.contentWindow;
      if (!targetWindow || event.source !== targetWindow) {
        return;
      }

      const data = event.data;
      if (!data || typeof data !== 'object') {
        return;
      }
      const message = data as Record<string, unknown>;

      switch (message.type) {
        case 'preview:ready':
          targetWindow.postMessage(
            {
              type: 'preview:restore',
              scrollY: scrollYRef.current,
              isOpen: isOpenRef.current,
            },
            '*',
          );
          targetWindow.postMessage(
            {
              type: 'preview:highlight',
              sectionId: selectedSectionRef.current ?? '',
            },
            '*',
          );
          break;
        case 'preview:open':
          isOpenRef.current = true;
          break;
        case 'preview:scroll':
          if (typeof message.scrollY === 'number' && Number.isFinite(message.scrollY)) {
            scrollYRef.current = Math.max(0, message.scrollY);
          }
          break;
        case 'preview:select-section':
          if (typeof message.sectionId === 'string' && message.sectionId) {
            onSelectSectionRef.current(message.sectionId);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleReplayAnimations = () => {
    const targetWindow = iframeRef.current?.contentWindow;
    if (!targetWindow) {
      return;
    }
    targetWindow.postMessage({ type: 'preview:replay' }, '*');
  };

  return (
    <main
      aria-label="Pratinjau undangan"
      className="flex h-full min-w-0 flex-1 flex-col bg-zinc-100"
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 py-2 min-[900px]:px-4">
        <div
          role="group"
          aria-label="Ukuran layar pratinjau"
          className="flex items-center gap-1 rounded-md bg-zinc-100 p-0.5"
        >
          {PREVIEW_WIDTHS.map((width) => {
            const active = viewportWidth === width;
            return (
              <button
                key={width}
                type="button"
                onClick={() => setViewportWidth(width)}
                aria-pressed={active}
                className={`rounded px-2.5 py-1 text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {width}
              </button>
            );
          })}
          <span className="px-1 text-[11px] text-zinc-400">px</span>
        </div>

        <button
          type="button"
          onClick={handleReplayAnimations}
          className="inline-flex min-h-[30px] items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>Putar ulang animasi</span>
        </button>
      </div>

      <div className="flex flex-1 items-start justify-center overflow-auto min-[900px]:p-6">
        <iframe
          ref={iframeRef}
          title={`Pratinjau ${project.meta.title}`}
          srcDoc={srcDoc}
          sandbox="allow-scripts allow-forms allow-popups"
          style={{ width: `${viewportWidth}px` }}
          className="h-full max-w-full shrink-0 border-0 bg-white min-[900px]:h-[760px] min-[900px]:max-w-none min-[900px]:border min-[900px]:border-zinc-200 min-[900px]:shadow-[0_10px_30px_rgba(24,24,27,0.08)]"
        />
      </div>
    </main>
  );
}
