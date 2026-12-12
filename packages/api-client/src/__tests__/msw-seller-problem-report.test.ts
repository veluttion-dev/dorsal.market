import { SellerProblemReportCreated } from '@dorsal/schemas';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { TransactionsHttpAdapter } from '../adapters';
import { createHttp } from '../http';
import { resetStore } from '../msw';
import { startMockServer } from '../msw/node';

const BASE = 'http://localhost:8000';
const server = startMockServer(['transactions']);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => resetStore());
afterAll(() => server.close());

describe('MSW seller problem report handler', () => {
  it('answers 201 with the backend {report_id, status} shape', async () => {
    const fd = new FormData();
    fd.append('category', 'buyer_data_issue');
    fd.append('message', 'El DNI del comprador no coincide');

    const res = await fetch(
      `${BASE}/api/v1/transactions/11111111-1111-4111-8111-111111111111/seller-problem-reports`,
      { method: 'POST', body: fd },
    );

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(Object.keys(body).sort()).toEqual(['report_id', 'status']);
    expect(SellerProblemReportCreated.parse(body).status).toBe('open');
  });

  it('is parsed by TransactionsHttpAdapter.createSellerProblemReport', async () => {
    const adapter = new TransactionsHttpAdapter(createHttp({ baseUrl: BASE }));

    const created = await adapter.createSellerProblemReport({
      transactionId: '11111111-1111-4111-8111-111111111111',
      category: 'payment_or_payout_issue',
      message: 'No he recibido el pago',
      files: [new File(['fake-png'], 'captura.png', { type: 'image/png' })],
    });

    expect(created.status).toBe('open');
    expect(created.report_id).toMatch(/^[0-9a-f-]{36}$/);
  });
});
