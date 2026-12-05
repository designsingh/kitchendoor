import { json, Env } from '../_shared';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => json({ ok: true, reviews: Boolean(env.DB) });
