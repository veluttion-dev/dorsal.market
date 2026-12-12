import { describe, expect, it } from 'vitest';
import {
  AdminDisputePage,
  DISPUTE_IMAGE_MAX,
  DISPUTE_IMAGE_MAX_BYTES,
  DISPUTE_IMAGE_TYPES,
  DISPUTE_MESSAGE_MAX,
  DisputeImageUpload,
  DisputeListFilter,
  DisputeMessage,
  DisputeThread,
  MyDisputePage,
  OpenDisputeInput,
  PostDisputeMessageInput,
  ResolveDisputeInput,
} from '../transaction';

const DISPUTE_ID = '99999999-9999-4999-8999-999999999999';
const TRANSACTION_ID = '11111111-1111-4111-8111-111111111111';
const BUYER_ID = '22222222-2222-4222-8222-222222222222';
const SELLER_ID = '33333333-3333-4333-8333-333333333333';
const ADMIN_ID = '44444444-4444-4444-8444-444444444444';
const DORSAL_ID = '55555555-5555-4555-8555-555555555555';

// Forma de `GET /transactions/{id}/dispute` del back (fechas sin zona, importe Decimal string).
const backendThread = {
  dispute_id: DISPUTE_ID,
  transaction_id: TRANSACTION_ID,
  opened_by: BUYER_ID,
  reason: 'El vendedor no ha hecho el cambio de titular en la web de la carrera',
  status: 'admin_reviewing',
  resolution_notes: null,
  resolved_at: null,
  created_at: '2026-12-04T11:20:00.654321',
  viewer_role: 'buyer',
  can_post: true,
  transaction: {
    transaction_id: TRANSACTION_ID,
    status: 'IN_DISPUTE',
    amount_eur: '45.00',
    dorsal_id: DORSAL_ID,
    race_name: 'Maratón de Valencia',
    bib_number: '18234',
    buyer_id: BUYER_ID,
    buyer_name: 'Lucía Martín',
    seller_id: SELLER_ID,
    seller_name: 'Javier Gómez',
    transfer_proof_url: 'http://localhost:8000/api/v1/transactions/proofs/abc.jpg',
    disputed_at: '2026-12-04T11:20:00.654321',
  },
  messages: [
    {
      id: '66666666-6666-4666-8666-666666666666',
      author_id: SELLER_ID,
      author_role: 'seller',
      author_name: 'Javier Gómez',
      body: 'Hice el cambio el lunes, adjunto la captura en la prueba.',
      created_at: '2026-12-04T12:00:00',
    },
    {
      id: '77777777-7777-4777-8777-777777777777',
      author_id: ADMIN_ID,
      author_role: 'admin',
      author_name: null,
      body: '¿Puede el comprador confirmar si le ha llegado el email de la organización?',
      created_at: '2026-12-04T13:15:30.1+00:00',
    },
  ],
};

describe('DisputeThread', () => {
  it('parses the backend thread with messages', () => {
    const parsed = DisputeThread.parse(backendThread);

    expect(parsed.viewer_role).toBe('buyer');
    expect(parsed.transaction.amount_eur).toBe('45.00');
    expect(parsed.messages.map((m) => m.author_role)).toEqual(['seller', 'admin']);
    expect(parsed.messages[1]?.author_name).toBeNull();
  });

  it('parses a resolved thread without messages', () => {
    const parsed = DisputeThread.parse({
      ...backendThread,
      status: 'resolved_buyer',
      resolution_notes: 'Reembolso íntegro: no hay prueba del cambio de titular.',
      resolved_at: '2026-12-06T09:00:00',
      can_post: false,
      viewer_role: 'seller',
      transaction: {
        ...backendThread.transaction,
        status: 'REFUNDED_TO_BUYER',
        transfer_proof_url: null,
      },
      messages: [],
    });

    expect(parsed.can_post).toBe(false);
    expect(parsed.transaction.status).toBe('REFUNDED_TO_BUYER');
  });

  it.each([
    ['unknown viewer role', { viewer_role: 'organizer' }],
    ['unknown status', { status: 'closed' }],
    ['missing can_post', { can_post: undefined }],
  ])('rejects %s', (_label, override) => {
    expect(DisputeThread.safeParse({ ...backendThread, ...override }).success).toBe(false);
  });

  it('defaults images to [] for messages from older responses', () => {
    const parsed = DisputeThread.parse(backendThread);

    expect(parsed.messages.map((m) => m.images)).toEqual([[], []]);
  });

  it('parses the images of a message as {key, url}', () => {
    const [first] = backendThread.messages;
    const images = [
      { key: 'disputes/99999999/aaa.png', url: 'https://s3.example.com/disputes/aaa.png?sig=1' },
      { key: 'disputes/99999999/bbb.webp', url: 'http://localhost:8000/media/bbb.webp' },
    ];

    const parsed = DisputeMessage.parse({ ...first, body: '', images });

    expect(parsed.images).toEqual(images);
    expect(parsed.body).toBe('');
  });

  it.each([
    ['image without url', [{ key: 'k' }]],
    ['image without key', [{ url: 'https://x/y.png' }]],
    ['images not an array', 'k1'],
  ])('rejects a message with an %s', (_label, images) => {
    const [first] = backendThread.messages;
    expect(DisputeMessage.safeParse({ ...first, images }).success).toBe(false);
  });

  it('rejects a message with an unknown author role', () => {
    const [first] = backendThread.messages;
    expect(
      DisputeThread.safeParse({
        ...backendThread,
        messages: [{ ...first, author_role: 'support' }],
      }).success,
    ).toBe(false);
  });
});

describe('MyDisputePage', () => {
  it('parses my disputes as buyer and seller', () => {
    const parsed = MyDisputePage.parse({
      items: [
        {
          dispute_id: DISPUTE_ID,
          transaction_id: TRANSACTION_ID,
          my_role: 'buyer',
          status: 'open',
          reason: 'No he recibido el cambio de titular',
          race_name: 'Maratón de Valencia',
          transaction_status: 'IN_DISPUTE',
          created_at: '2026-12-04T11:20:00.654321',
          resolved_at: null,
        },
        {
          dispute_id: '88888888-8888-4888-8888-888888888888',
          transaction_id: '12121212-1212-4121-8121-121212121212',
          my_role: 'seller',
          status: 'resolved_seller',
          reason: 'El comprador dice que el dorsal no está a su nombre',
          race_name: null,
          transaction_status: 'RELEASED_TO_SELLER',
          created_at: '2026-11-20T08:00:00',
          resolved_at: '2026-11-22T10:30:00',
        },
      ],
      total: 2,
      page: 1,
      page_size: 20,
      total_pages: 1,
    });

    expect(parsed.items.map((item) => item.my_role)).toEqual(['buyer', 'seller']);
  });

  it('parses an empty page', () => {
    expect(
      MyDisputePage.parse({ items: [], total: 0, page: 1, page_size: 20, total_pages: 0 }).items,
    ).toEqual([]);
  });

  it('rejects the admin role in my disputes', () => {
    expect(
      MyDisputePage.safeParse({
        items: [
          {
            dispute_id: DISPUTE_ID,
            transaction_id: TRANSACTION_ID,
            my_role: 'admin',
            status: 'open',
            reason: 'Motivo cualquiera',
            race_name: null,
            transaction_status: 'IN_DISPUTE',
            created_at: '2026-12-04T11:20:00',
            resolved_at: null,
          },
        ],
        total: 1,
        page: 1,
        page_size: 20,
        total_pages: 1,
      }).success,
    ).toBe(false);
  });
});

describe('AdminDisputePage', () => {
  const summary = {
    dispute_id: DISPUTE_ID,
    transaction_id: TRANSACTION_ID,
    opened_by: BUYER_ID,
    reason: 'El vendedor no ha hecho el cambio de titular',
    status: 'open',
    created_at: '2026-12-04T11:20:00.654321',
  };

  it('defaults resolved_at to null when the backend omits it', () => {
    const parsed = AdminDisputePage.parse({
      items: [summary],
      total: 1,
      page: 1,
      page_size: 20,
      total_pages: 1,
    });

    expect(parsed.items[0]?.resolved_at).toBeNull();
  });

  it('keeps resolved_at for resolved disputes', () => {
    const parsed = AdminDisputePage.parse({
      items: [{ ...summary, status: 'auto_resolved', resolved_at: '2026-12-10T00:00:00' }],
      total: 1,
      page: 1,
      page_size: 20,
      total_pages: 1,
    });

    expect(parsed.items[0]?.resolved_at).toBe('2026-12-10T00:00:00');
  });

  it('accepts only the open, resolved and all filters', () => {
    expect(DisputeListFilter.options).toEqual(['open', 'resolved', 'all']);
    expect(DisputeListFilter.safeParse('admin_reviewing').success).toBe(false);
  });
});

describe('dispute image constants', () => {
  it('match the backend upload contract', () => {
    expect(DISPUTE_IMAGE_MAX).toBe(3);
    expect(DISPUTE_IMAGE_MAX_BYTES).toBe(3 * 1024 * 1024);
    expect(DISPUTE_IMAGE_TYPES).toEqual(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
  });
});

describe('DisputeImageUpload', () => {
  it('parses the 201 response of the upload', () => {
    expect(DisputeImageUpload.parse({ image_key: 'disputes/9999/abc.png' })).toEqual({
      image_key: 'disputes/9999/abc.png',
    });
  });

  it.each([
    ['missing key', {}],
    ['empty key', { image_key: '' }],
    ['non string key', { image_key: 7 }],
  ])('rejects a response with %s', (_label, response) => {
    expect(DisputeImageUpload.safeParse(response).success).toBe(false);
  });
});

describe('PostDisputeMessageInput', () => {
  it.each([
    ['empty', '', false],
    ['only spaces', '   ', false],
    ['1 char', 'a', true],
    ['2000 chars', 'a'.repeat(DISPUTE_MESSAGE_MAX), true],
    ['2001 chars', 'a'.repeat(DISPUTE_MESSAGE_MAX + 1), false],
  ])('validates a body with %s and no images', (_label, body, ok) => {
    expect(PostDisputeMessageInput.safeParse({ body }).success).toBe(ok);
  });

  it('trims the body and defaults image_keys to []', () => {
    expect(PostDisputeMessageInput.parse({ body: '  Hola  ' })).toEqual({
      body: 'Hola',
      image_keys: [],
    });
  });

  it.each([
    ['empty body', ''],
    ['blank body', '   '],
  ])('accepts an %s when there is at least one image', (_label, body) => {
    expect(PostDisputeMessageInput.parse({ body, image_keys: ['disputes/k1'] })).toEqual({
      body: '',
      image_keys: ['disputes/k1'],
    });
  });

  it('accepts text with up to 3 images and rejects 4', () => {
    const keys = ['k1', 'k2', 'k3', 'k4'];
    expect(
      PostDisputeMessageInput.safeParse({ body: 'Mira', image_keys: keys.slice(0, 3) }).success,
    ).toBe(true);
    const tooMany = PostDisputeMessageInput.safeParse({ body: 'Mira', image_keys: keys });
    expect(tooMany.success || tooMany.error.issues[0]?.message).toBe(
      'Puedes adjuntar como máximo 3 imágenes',
    );
  });

  it('rejects an empty image key', () => {
    expect(PostDisputeMessageInput.safeParse({ body: 'Hola', image_keys: [''] }).success).toBe(
      false,
    );
  });

  it('still limits the body to 2000 characters with images', () => {
    expect(
      PostDisputeMessageInput.safeParse({ body: 'a'.repeat(2001), image_keys: ['k1'] }).success,
    ).toBe(false);
  });

  it('gives Spanish messages', () => {
    const empty = PostDisputeMessageInput.safeParse({ body: '', image_keys: [] });
    const long = PostDisputeMessageInput.safeParse({ body: 'a'.repeat(2001) });

    expect(empty.success || empty.error.issues[0]?.message).toBe(
      'Escribe un mensaje o adjunta una imagen',
    );
    expect(empty.success || empty.error.issues[0]?.path).toEqual(['body']);
    expect(long.success || long.error.issues[0]?.message).toBe(
      'El mensaje admite como máximo 2000 caracteres',
    );
  });
});

describe('OpenDisputeInput', () => {
  it('rejects 9 characters with the Spanish minimum message', () => {
    const result = OpenDisputeInput.safeParse({ reason: 'a'.repeat(9) });

    expect(result.success || result.error.issues[0]?.message).toBe(
      'Explica el problema con al menos 10 caracteres',
    );
  });

  it('accepts 10 characters', () => {
    expect(OpenDisputeInput.safeParse({ reason: 'a'.repeat(10) }).success).toBe(true);
  });

  it('counts the trimmed text', () => {
    expect(OpenDisputeInput.safeParse({ reason: `  ${'a'.repeat(9)}  ` }).success).toBe(false);
  });

  it('rejects more than 1000 characters', () => {
    expect(OpenDisputeInput.safeParse({ reason: 'a'.repeat(1001) }).success).toBe(false);
    expect(OpenDisputeInput.safeParse({ reason: 'a'.repeat(1000) }).success).toBe(true);
  });
});

describe('ResolveDisputeInput', () => {
  const notes = 'No hay prueba del cambio de titular';

  it.each(['buyer', 'seller'])('accepts a resolution in favour of the %s', (resolution) => {
    expect(ResolveDisputeInput.parse({ resolution, notes })).toEqual({ resolution, notes });
  });

  it('rejects an unknown resolution', () => {
    expect(ResolveDisputeInput.safeParse({ resolution: 'split', notes }).success).toBe(false);
  });

  it('requires notes between 10 and 2000 characters', () => {
    expect(ResolveDisputeInput.safeParse({ resolution: 'buyer' }).success).toBe(false);
    expect(
      ResolveDisputeInput.safeParse({ resolution: 'buyer', notes: 'a'.repeat(9) }).success,
    ).toBe(false);
    expect(
      ResolveDisputeInput.safeParse({ resolution: 'buyer', notes: 'a'.repeat(10) }).success,
    ).toBe(true);
    expect(
      ResolveDisputeInput.safeParse({ resolution: 'seller', notes: 'a'.repeat(2000) }).success,
    ).toBe(true);
    expect(
      ResolveDisputeInput.safeParse({ resolution: 'seller', notes: 'a'.repeat(2001) }).success,
    ).toBe(false);
  });

  it('explains the minimum in Spanish', () => {
    const result = ResolveDisputeInput.safeParse({ resolution: 'buyer', notes: 'corto' });

    expect(result.success || result.error.issues[0]?.message).toBe(
      'Explica la decisión con al menos 10 caracteres',
    );
  });
});
