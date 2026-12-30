import {
  AlertsHttpAdapter,
  DorsalsHttpAdapter,
  NotificationsHttpAdapter,
  ReviewsHttpAdapter,
  TransactionsHttpAdapter,
  UploadsHttpAdapter,
  UploadsMockAdapter,
  UsageHttpAdapter,
  UsersHttpAdapter,
  WalletHttpAdapter,
} from './adapters';
import { type HttpClient, type HttpClientOptions, createHttp } from './http';
import type {
  AlertsPort,
  DorsalsPort,
  NotificationsPort,
  ReviewsPort,
  TransactionsPort,
  UploadsPort,
  UsagePort,
  UsersPort,
  WalletPort,
} from './ports';

export interface Api {
  http: HttpClient;
  dorsals: DorsalsPort;
  users: UsersPort;
  transactions: TransactionsPort;
  notifications: NotificationsPort;
  reviews: ReviewsPort;
  uploads: UploadsPort;
  wallet: WalletPort;
  alerts: AlertsPort;
  usage: UsagePort;
}

export type ApiFactoryOptions = HttpClientOptions & {
  realModules?: string | undefined;
};

export function createApi(opts: ApiFactoryOptions): Api {
  const http = createHttp(opts);
  const realModules = parseRealModules(opts.realModules);
  return {
    http,
    dorsals: new DorsalsHttpAdapter(http),
    users: new UsersHttpAdapter(http),
    transactions: new TransactionsHttpAdapter(http),
    notifications: new NotificationsHttpAdapter(http),
    reviews: new ReviewsHttpAdapter(http),
    wallet: new WalletHttpAdapter(http),
    alerts: new AlertsHttpAdapter(http),
    usage: new UsageHttpAdapter(http),
    // El mock inventa la URL de la foto: en producción se sube siempre de verdad.
    uploads:
      realModules.includes('dorsals') || process.env.NODE_ENV === 'production'
        ? new UploadsHttpAdapter(http)
        : new UploadsMockAdapter(),
  };
}

/** Los módulos que no estén en `NEXT_PUBLIC_REAL_API_MODULES` se mockean con MSW, solo en desarrollo. */
export type ApiModule = 'dorsals' | 'users' | 'transactions' | 'reviews' | 'wallet' | 'alerts';

export function parseRealModules(csv: string | undefined): ApiModule[] {
  const all: ApiModule[] = ['dorsals', 'users', 'transactions', 'reviews', 'wallet', 'alerts'];
  if (!csv) return [];
  return csv
    .split(',')
    .map((s) => s.trim())
    .filter((m): m is ApiModule => all.includes(m as ApiModule));
}

export function deriveMockedModules(real: ApiModule[]): ApiModule[] {
  const all: ApiModule[] = ['dorsals', 'users', 'transactions', 'reviews', 'wallet', 'alerts'];
  return all.filter((m) => !real.includes(m));
}
