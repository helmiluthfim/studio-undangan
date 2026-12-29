import type { InvitationSection } from '../../types';
import { renderClosingSection } from './closing';
import { renderCountdownSection } from './countdown';
import { renderCoverSection } from './cover';
import { renderEventsSection } from './events';
import { renderGallerySection } from './gallery';
import { renderGiftSection } from './gift';
import { renderHeroSection } from './hero';
import { renderLocationSection } from './location';
import { renderProfileSection } from './profile';
import { renderRsvpSection } from './rsvp';
import { renderStorySection } from './story';
import type { RenderedSection, SectionRenderContext } from './helpers';

export type { RenderedSection, SectionRenderContext } from './helpers';

export function renderSection(
  section: InvitationSection,
  ctx: SectionRenderContext,
): RenderedSection | null {
  if (!section.visible) {
    return null;
  }

  switch (section.type) {
    case 'cover':
      return renderCoverSection(section, ctx);
    case 'hero':
      return renderHeroSection(section, ctx);
    case 'profile':
      return renderProfileSection(section, ctx);
    case 'events':
      return renderEventsSection(section, ctx);
    case 'countdown':
      return renderCountdownSection(section, ctx);
    case 'location':
      return renderLocationSection(section, ctx);
    case 'story':
      return renderStorySection(section, ctx);
    case 'gallery':
      return renderGallerySection(section, ctx);
    case 'gift':
      return renderGiftSection(section, ctx);
    case 'rsvp':
      return renderRsvpSection(section, ctx);
    case 'closing':
      return renderClosingSection(section, ctx);
  }
}
