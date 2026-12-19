import { describe, expect, it } from 'vitest';
import { STORY_APP_LINK, isMobileDevice, storyImagePath } from '../share-actions';

describe('share actions', () => {
  it('detects phones and tablets by user agent', () => {
    expect(isMobileDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0')).toBe(false);
  });

  it('points at the story image of the dorsal', () => {
    expect(storyImagePath('abc')).toBe('/dorsales/abc/historia');
  });

  it('opens each app through its own scheme', () => {
    expect(STORY_APP_LINK.Instagram).toBe('instagram://story-camera');
    expect(STORY_APP_LINK.TikTok).toBe('tiktok://');
  });
});
