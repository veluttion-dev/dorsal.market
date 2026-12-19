import { z } from 'zod';
import { IsoDate } from './common';
import { Distance } from './dorsal';

/** Una prueba del calendario. Una misma prueba puede ofrecer varias distancias el mismo día. */
export const Race = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  date: IsoDate,
  city: z.string().min(1),
  province: z.string().min(1),
  distances: z.array(Distance).min(1),
  /** Web oficial (o la fuente que respalda la fecha). */
  url: z.string().url(),
});
export type Race = z.infer<typeof Race>;

export const RaceCalendar = z.array(Race);
export type RaceCalendar = z.infer<typeof RaceCalendar>;
