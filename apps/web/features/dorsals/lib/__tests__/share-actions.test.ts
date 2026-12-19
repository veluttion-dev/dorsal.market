import { describe, expect, it } from 'vitest';
import { DM_INBOX_LINK, isMobileDevice } from '../share-actions';

describe('share actions', () => {
  it('detects phones and tablets by user agent', () => {
    expect(isMobileDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8)')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0')).toBe(false);
  });

  it('opens the direct messages of each network over https, so the installed app can take it', () => {
    expect(DM_INBOX_LINK.Instagram).toBe('https://www.instagram.com/direct/new/');
    expect(DM_INBOX_LINK.TikTok).toBe('https://www.tiktok.com/messages');
  });
});
