import { describe, expect, it, vi } from 'vitest';
import { ImageClient, getImageModel, listImageModels } from '../src/index.js';

const nano = 'gemini-nano-banana-3';
const pro = 'gemini-3-pro-image';
const sample = { data: new Uint8Array([82, 73, 70, 70]), mediaType: 'image/webp' as const };

function fixture() {
  const fetch = vi.fn<Parameters<typeof globalThis.fetch>, ReturnType<typeof globalThis.fetch>>(async () => Response.json({
    candidates: [{ content: { parts: [
      { text: 'Edited' },
      { inlineData: { mimeType: 'image/png', data: 'AQID' } },
    ] } }],
  }));
  return { fetch, client: new ImageClient({ defaultProvider: 'google', apiKeys: { google: 'mock-key' }, fetch }) };
}

describe('supported Google Gemini model migration', () => {
  it.each([[undefined, nano], [nano, nano], ['nano-banana', nano], ['nano-banana-pro', pro]])(
    'sends the canonical model for %s to generateContent',
    async (model, canonical) => {
      const { client, fetch } = fixture();
      const result = await client.images.inpaint({
        model, image: sample, prompt: 'Make the moon a crescent.', semanticMask: 'Change only the moon.',
      });
      expect(fetch).toHaveBeenCalledTimes(1);
      const [url, init] = fetch.mock.calls[0]!;
      expect(new URL(String(url)).pathname).toBe('/v1beta/models/' + canonical + ':generateContent');
      expect(init?.method).toBe('POST');
      expect(JSON.parse(String(init?.body))).toMatchObject({
        contents: [{ role: 'user', parts: [
          { text: 'Make the moon a crescent.\n\nEdit instruction: Change only the moon.' },
          { inlineData: { mimeType: 'image/webp', data: 'UklGRg==' } },
        ] }],
        generationConfig: { responseModalities: ['IMAGE'] },
      });
      expect(result).toMatchObject({ model: canonical, operation: 'inpaint', providerText: ['Edited'] });
      expect(result.images[0]).toMatchObject({ mediaType: 'image/png', data: new Uint8Array([1, 2, 3]) });
    },
  );

  it('rejects retired IDs and pixel masks before transport', async () => {
    const { client, fetch } = fixture();
    for (const model of ['gemini-3.1-flash-image-preview', 'gemini-3-pro-image-preview']) {
      expect(getImageModel(model)).toBeUndefined();
      await expect(client.images.generate({ model, prompt: 'A moon.' })).rejects.toMatchObject({
        metadata: { code: 'CAPABILITY_MODEL_UNSUPPORTED' },
      });
    }
    expect(listImageModels('google').map(({ id }) => id).sort()).toEqual([pro, nano].sort());
    await expect(client.images.inpaint({ image: sample, mask: sample, prompt: 'A moon.' })).rejects.toMatchObject({
      metadata: { code: 'CAPABILITY_PIXEL_MASK_UNSUPPORTED' },
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
