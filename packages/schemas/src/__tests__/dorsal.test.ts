import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Distance,
  DorsalDetail,
  DorsalListResponse,
  PublishDorsalInput,
  SearchDorsalsQuery,
} from '../dorsal';

describe('Distance enum', () => {
  it('accepts known distances', () => {
    expect(Distance.parse('10k')).toBe('10k');
    expect(Distance.parse('ultra')).toBe('ultra');
    expect(Distance.parse('trail')).toBe('trail');
    expect(Distance.parse('ciclismo')).toBe('ciclismo');
    expect(Distance.parse('other')).toBe('other');
  });
  it('rejects unknown distances', () => {
    expect(() => Distance.parse('marathon')).toThrow();
    expect(() => Distance.parse('20k')).toThrow();
  });
});

describe('DorsalDetail', () => {
  it('parses a fully populated dorsal from Postman seed', () => {
    const sample = {
      id: '550e8400-e29b-41d4-a716-446655440010',
      seller_id: '550e8400-e29b-41d4-a716-446655440001',
      photo_url: 'https://example.com/p.jpg',
      race_name: 'San Silvestre Madrid',
      race_date: '2026-12-31',
      location: 'Madrid',
      distance: '10k',
      bib_number: '1234',
      start_corral: 'B',
      included_items: { chip: true, shirt: true, bag: false, medal: true, refreshments: false },
      purchase_requirements: {
        requires_estimated_time: true,
        requires_shirt_size: false,
        requires_emergency_contact: true,
        fixed_shirt_size: 'M',
      },
      price_amount: 45,
      contact_phone: '612345678',
      contact_email: 'seller@example.com',
      sale_reason: 'I broke my ankle',
      status: 'published',
      created_at: '2026-04-19T20:00:00Z',
      updated_at: '2026-04-19T20:00:00Z',
    };
    const parsed = DorsalDetail.parse(sample);
    expect(parsed.distance).toBe('10k');
    expect(parsed.purchase_requirements.fixed_shirt_size).toBe('M');
  });

  it('coerces price_amount from string (backend may serialize Decimal as string)', () => {
    const parsed = DorsalDetail.parse({
      id: '550e8400-e29b-41d4-a716-446655440010',
      seller_id: '550e8400-e29b-41d4-a716-446655440001',
      photo_url: 'https://example.com/p.jpg',
      race_name: 'Test',
      race_date: null,
      location: 'Madrid',
      distance: '10k',
      bib_number: null,
      start_corral: null,
      included_items: { chip: false, shirt: false, bag: false, medal: false, refreshments: false },
      price_amount: '45.00',
      contact_phone: null,
      contact_email: null,
      sale_reason: null,
      status: 'published',
      created_at: '2026-04-19T20:00:00Z',
      updated_at: '2026-04-19T20:00:00Z',
    });
    expect(parsed.price_amount).toBe(45);
  });

  it('accepts backend datetime values without timezone offsets', () => {
    const parsed = DorsalDetail.parse({
      id: '550e8400-e29b-41d4-a716-446655440010',
      seller_id: '550e8400-e29b-41d4-a716-446655440001',
      photo_url: 'https://example.com/p.jpg',
      race_name: 'San Silvestre Madrid',
      race_date: '2027-12-31',
      location: 'Madrid',
      distance: '10k',
      bib_number: '1274',
      start_corral: null,
      included_items: { chip: true, shirt: true, bag: true, medal: false, refreshments: true },
      price_amount: '35.00',
      contact_phone: null,
      contact_email: 'seller@example.com',
      sale_reason: 'No puedo viajar ese fin de semana.',
      status: 'published',
      created_at: '2026-05-21T13:25:02.328044',
      updated_at: '2026-05-21T13:25:02.328044',
    });

    expect(parsed.created_at).toBe('2026-05-21T13:25:02.328044');
  });
});

describe('DorsalDetail.seller_name', () => {
  const backendDetail = {
    id: '550e8400-e29b-41d4-a716-446655440010',
    seller_id: '550e8400-e29b-41d4-a716-446655440001',
    photo_url: 'http://localhost:8000/api/v1/dorsals/photos/abc.jpg',
    race_name: 'Maraton de Valencia',
    race_date: '2027-12-05',
    location: 'Valencia',
    distance: '42k',
    bib_number: '18234',
    start_corral: 'C',
    included_items: { chip: true, shirt: true, bag: true, medal: true, refreshments: true },
    purchase_requirements: {
      requires_estimated_time: true,
      requires_shirt_size: true,
      requires_emergency_contact: true,
      fixed_shirt_size: null,
    },
    price_amount: '19.99',
    contact_phone: '612345678',
    contact_email: null,
    sale_reason: 'Lesion de rodilla',
    status: 'published',
    created_at: '2026-12-04T08:00:00.000000',
    updated_at: '2026-12-04T08:00:00.000000',
  };

  it('keeps the seller name sent by the backend', () => {
    const parsed = DorsalDetail.parse({ ...backendDetail, seller_name: 'Local Seller' });

    expect(parsed.seller_name).toBe('Local Seller');
    expect(parsed.price_amount).toBe(19.99);
  });

  it('accepts an explicit null seller name', () => {
    expect(DorsalDetail.parse({ ...backendDetail, seller_name: null }).seller_name).toBeNull();
  });

  it('defaults to null when the field is missing (old MSW/back)', () => {
    expect(DorsalDetail.parse(backendDetail).seller_name).toBeNull();
  });

  it('rejects a non-string seller name', () => {
    expect(DorsalDetail.safeParse({ ...backendDetail, seller_name: 42 }).success).toBe(false);
  });
});

describe('DorsalListResponse', () => {
  it('requires items + pagination fields', () => {
    const empty = { items: [], total: 0, page: 1, page_size: 20, total_pages: 0 };
    expect(DorsalListResponse.parse(empty)).toEqual(empty);
  });

  it('defaults public list items without status to published', () => {
    const parsed = DorsalListResponse.parse({
      items: [
        {
          id: '550e8400-e29b-41d4-a716-446655440010',
          photo_url: 'https://example.com/p.jpg',
          race_name: 'San Silvestre Madrid',
          race_date: '2026-12-31',
          location: 'Madrid',
          distance: '10k',
          price_amount: '45.00',
        },
      ],
      total: 1,
      page: 1,
      page_size: 20,
      total_pages: 1,
    });

    expect(parsed.items[0]?.status).toBe('published');
  });
});

describe('PublishDorsalInput', () => {
  it('accepts a draft (publish=false) with only photo_url', () => {
    expect(
      PublishDorsalInput.parse({ publish: false, photo_url: 'https://x/y.jpg' }),
    ).toMatchObject({
      publish: false,
    });
  });

  it('normalizes empty form fields before validating optional draft data', () => {
    const parsed = PublishDorsalInput.parse({
      publish: false,
      photo_url: 'https://x/y.jpg',
      race_name: '',
      bib_number: '',
      race_date: '',
      location: '',
      distance: '',
      start_corral: '',
      included_items: { chip: false, shirt: false, bag: false, medal: false, refreshments: false },
      price_amount: Number.NaN,
      contact: { phone: '', email: '', phone_visible: true, email_visible: true },
      sale_reason: '',
    });

    expect(parsed).toMatchObject({
      publish: false,
      contact: { phone: null, email: null, phone_visible: true, email_visible: true },
      start_corral: null,
      sale_reason: null,
    });
    expect(parsed.race_name).toBeUndefined();
    expect(parsed.price_amount).toBeUndefined();
  });

  it('accepts publishing with phone contact and an empty email input', () => {
    const parsed = PublishDorsalInput.parse({
      publish: true,
      photo_url: 'https://example.com/race.jpg',
      race_name: 'Madrid Corre',
      bib_number: '777',
      race_date: '2027-04-15',
      location: 'Madrid',
      distance: '10k',
      included_items: { chip: true, shirt: false, bag: false, medal: true, refreshments: false },
      price_amount: 35,
      contact: { phone: '611111111', email: '', phone_visible: true, email_visible: false },
      sale_reason: 'Schedule conflict',
    });

    expect(parsed.contact?.email).toBeNull();
  });

  it('rejects publish=true without required fields', () => {
    expect(() =>
      PublishDorsalInput.parse({ publish: true, photo_url: 'https://x/y.jpg' }),
    ).toThrow();
  });

  it('reports missing publish fields on their own paths', () => {
    const result = PublishDorsalInput.safeParse({ publish: true, photo_url: 'https://x/y.jpg' });

    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path.join('.'));
      expect(paths).toContain('race_name');
      expect(paths).toContain('race_date');
      expect(paths).toContain('location');
    }
  });

  it('rejects publishing with fixed and requested shirt size together', () => {
    expect(() =>
      PublishDorsalInput.parse({
        publish: true,
        photo_url: 'https://example.com/race.jpg',
        race_name: 'Madrid Corre',
        race_date: '2027-04-15',
        location: 'Madrid',
        distance: '10k',
        included_items: { chip: true, shirt: true, bag: false, medal: false, refreshments: false },
        purchase_requirements: {
          requires_estimated_time: false,
          requires_shirt_size: true,
          requires_emergency_contact: false,
          fixed_shirt_size: 'M',
        },
        price_amount: 35,
        contact: { phone: '611111111', email: '', phone_visible: true, email_visible: false },
      }),
    ).toThrow(/talla fija/i);
  });
});

describe('PublishDorsalInput price and contact invariants', () => {
  const publishable = {
    publish: true,
    photo_url: 'http://localhost:8000/api/v1/dorsals/photos/abc.jpg',
    race_name: 'Maraton de Valencia',
    bib_number: '18234',
    race_date: '2027-12-05',
    location: 'Valencia',
    distance: '42k',
    start_corral: 'C',
    included_items: { chip: true, shirt: true, bag: false, medal: true, refreshments: true },
    price_amount: 19.99,
    contact: { phone: '612345678', email: '', phone_visible: true, email_visible: false },
    sale_reason: 'Lesion de rodilla',
  };

  function issuesOf(input: unknown) {
    const result = PublishDorsalInput.safeParse(input);
    if (result.success) return [];
    return result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  }

  it('accepts a complete publication', () => {
    expect(PublishDorsalInput.parse(publishable).price_amount).toBe(19.99);
  });

  it.each([0.5, 1, 19.99, 0.1 + 0.2 + 0.2, 999_999.99, '35.50'])(
    'accepts price %s',
    (price_amount) => {
      expect(PublishDorsalInput.safeParse({ ...publishable, price_amount }).success).toBe(true);
    },
  );

  it.each([
    [0.49, 'El precio minimo es 0,50 €'],
    [0, 'El precio minimo es 0,50 €'],
    [-5, 'El precio minimo es 0,50 €'],
    [1_000_000, 'El precio maximo es 999.999,99 €'],
    [19.999, 'El precio admite como mucho dos decimales'],
    [0.505, 'El precio admite como mucho dos decimales'],
  ])('rejects price %s with "%s"', (price_amount, message) => {
    expect(issuesOf({ ...publishable, price_amount })).toContainEqual({
      path: 'price_amount',
      message,
    });
  });

  it('applies the price limits to drafts too', () => {
    const draft = { publish: false, photo_url: publishable.photo_url, price_amount: 0.3 };

    expect(issuesOf(draft)).toContainEqual({
      path: 'price_amount',
      message: 'El precio minimo es 0,50 €',
    });
    expect(PublishDorsalInput.safeParse({ ...draft, price_amount: 0.5 }).success).toBe(true);
  });

  it('allows a draft without price', () => {
    expect(
      PublishDorsalInput.safeParse({ publish: false, photo_url: publishable.photo_url }).success,
    ).toBe(true);
  });

  it('rejects publishing with an empty contact on contact.phone', () => {
    const input = {
      ...publishable,
      contact: { phone: '', email: '', phone_visible: true, email_visible: true },
    };

    expect(issuesOf(input)).toEqual([
      { path: 'contact.phone', message: 'Introduce un telefono o un email de contacto' },
    ]);
  });

  it('rejects publishing with a whitespace-only phone and no email', () => {
    const input = {
      ...publishable,
      contact: { phone: '   ', email: null, phone_visible: true, email_visible: false },
    };

    expect(issuesOf(input).map((i) => i.path)).toContain('contact.phone');
  });

  it('rejects publishing without contact object', () => {
    const { contact: _contact, ...withoutContact } = publishable;

    expect(issuesOf(withoutContact).map((i) => i.path)).toContain('contact.phone');
  });

  it('accepts publishing with only email', () => {
    const parsed = PublishDorsalInput.parse({
      ...publishable,
      contact: {
        phone: '',
        email: 'vendedor@example.com',
        phone_visible: false,
        email_visible: true,
      },
    });

    expect(parsed.contact).toMatchObject({ phone: null, email: 'vendedor@example.com' });
  });

  it('does not require contact in drafts', () => {
    const draft = {
      publish: false,
      photo_url: publishable.photo_url,
      contact: { phone: '', email: '', phone_visible: true, email_visible: true },
    };

    expect(PublishDorsalInput.safeParse(draft).success).toBe(true);
  });

  it.each([
    ['race_name', 'Introduce el nombre de la carrera'],
    ['location', 'Introduce la ubicacion'],
  ])('treats a blank %s as missing when publishing', (field, message) => {
    expect(issuesOf({ ...publishable, [field]: '   ' })).toContainEqual({ path: field, message });
  });

  it('treats blank texts as absent in drafts', () => {
    const parsed = PublishDorsalInput.parse({
      publish: false,
      photo_url: publishable.photo_url,
      race_name: '  ',
      bib_number: '\t',
      location: ' ',
    });

    expect(parsed.race_name).toBeUndefined();
    expect(parsed.bib_number).toBeUndefined();
    expect(parsed.location).toBeUndefined();
  });

  it('trims race_name, bib_number and location', () => {
    const parsed = PublishDorsalInput.parse({
      ...publishable,
      race_name: '  Maraton de Valencia ',
      bib_number: ' 18234 ',
      location: ' Valencia  ',
    });

    expect(parsed).toMatchObject({
      race_name: 'Maraton de Valencia',
      bib_number: '18234',
      location: 'Valencia',
    });
  });
});

describe('PublishDorsalInput bib number, race date and phone rules', () => {
  // Fecha fija: 12 de diciembre de 2026 a mediodia (hora local).
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 12, 12, 0, 0));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const publishable = {
    publish: true,
    photo_url: 'http://localhost:8000/api/v1/dorsals/photos/abc.jpg',
    race_name: 'Behobia-San Sebastián',
    bib_number: '18234',
    race_date: '2027-11-08',
    location: 'San Sebastián, Gipuzkoa',
    distance: '21k',
    included_items: { chip: true, shirt: true, bag: false, medal: true, refreshments: true },
    price_amount: 40,
    contact: { phone: '+34 600 123 456', email: '', phone_visible: true, email_visible: false },
  };

  function issuesAt(input: unknown, path: string) {
    const result = PublishDorsalInput.safeParse(input);
    if (result.success) return [];
    return result.error.issues
      .filter((issue) => issue.path.join('.') === path)
      .map((issue) => issue.message);
  }

  it.each(['1', '18234', '1234567890'])('accepts numeric bib %j', (bib_number) => {
    expect(PublishDorsalInput.parse({ ...publishable, bib_number }).bib_number).toBe(bib_number);
  });

  it.each(['12345678901', 'A123', 'a1b2c3', '12 34', '-12', '1.5'])(
    'rejects non numeric or too long bib %j',
    (bib_number) => {
      expect(issuesAt({ ...publishable, bib_number }, 'bib_number')).toEqual([
        'El dorsal solo admite números (hasta 10 cifras)',
      ]);
    },
  );

  it('applies the bib rule to drafts too', () => {
    expect(
      issuesAt(
        { publish: false, photo_url: publishable.photo_url, bib_number: 'A1' },
        'bib_number',
      ),
    ).toHaveLength(1);
  });

  it('requires three days to change the holder before the race', () => {
    expect(issuesAt({ ...publishable, race_date: '2026-12-14' }, 'race_date')).toEqual([
      'La carrera tiene que ser dentro de al menos 3 días',
    ]);
    expect(PublishDorsalInput.safeParse({ ...publishable, race_date: '2026-12-15' }).success).toBe(
      true,
    );
  });

  it('rejects a past race date when publishing', () => {
    expect(issuesAt({ ...publishable, race_date: '2026-12-11' }, 'race_date')).toEqual([
      'La carrera tiene que ser dentro de al menos 3 días',
    ]);
  });

  it('applies the race date rule to drafts too', () => {
    const draft = { publish: false, photo_url: publishable.photo_url };
    expect(issuesAt({ ...draft, race_date: '2026-12-14' }, 'race_date')).toHaveLength(1);
    expect(PublishDorsalInput.safeParse({ ...draft, race_date: '2026-12-15' }).success).toBe(true);
    expect(PublishDorsalInput.safeParse(draft).success).toBe(true);
  });

  it('rejects a malformed race date even in a draft', () => {
    expect(
      PublishDorsalInput.safeParse({
        publish: false,
        photo_url: publishable.photo_url,
        race_date: '08/11/2027',
      }).success,
    ).toBe(false);
  });

  it.each(['+34 600 123 456', '612345678', ' 612345678 '])('accepts contact phone %j', (phone) => {
    const parsed = PublishDorsalInput.parse({
      ...publishable,
      contact: { ...publishable.contact, phone },
    });
    expect(parsed.contact?.phone).toBe(phone.trim());
  });

  it.each(['61234567', '600  123 456', '600abc456', '600+123456'])(
    'rejects contact phone %j with the phone message',
    (phone) => {
      expect(
        issuesAt({ ...publishable, contact: { ...publishable.contact, phone } }, 'contact.phone'),
      ).toEqual(['Introduce un teléfono válido: de 9 a 15 dígitos, por ejemplo +34 600 123 456']);
    },
  );

  it('accepts an email contact with a blank phone', () => {
    const parsed = PublishDorsalInput.parse({
      ...publishable,
      contact: {
        phone: '   ',
        email: 'vendedor@example.com',
        phone_visible: false,
        email_visible: true,
      },
    });

    expect(parsed.contact?.phone).toBeNull();
  });
});

describe('SearchDorsalsQuery', () => {
  it('coerces numeric strings (price_min/max from URL)', () => {
    const q = SearchDorsalsQuery.parse({ price_min: '20', page: '2' });
    expect(q.price_min).toBe(20);
    expect(q.page).toBe(2);
  });

  it('rejects sort_by=relevance', () => {
    expect(() => SearchDorsalsQuery.parse({ sort_by: 'relevance' })).toThrow();
  });
});
