import { bad, Env, floodGuard, json, newId, overLimit, rateKey, readJson, str } from '../_shared';

const EMAIL_RE = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;

/** POST /api/featured: Featured listing request. Stored as pending; a person follows up. Nothing is charged here. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const b = await readJson(request);
  if (!b) return bad('Send JSON, under 8 KB.');
  if (b.botcheck) return json({ ok: true, status: 'pending' }, 202); // honeypot: fake success

  const business = str(b.business_name, 100), contact = str(b.contact_name, 80), email = str(b.contact_email, 120);
  const phone = str(b.phone, 40), title = str(b.job_title, 100), role = str(b.role, 40);
  const link = str(b.job_link, 300), notes = str(b.notes, 1000);
  if (!business || business.length < 2) return bad('Add your business or venue name.');
  if (!contact || contact.length < 2) return bad('Add a contact name.');
  if (!email || !EMAIL_RE.test(email)) return bad('Add a valid contact email.');
  if (!title || title.length < 2) return bad('Add the job title.');
  if (!role) return bad('Pick a role.');
  if ([phone, link, notes].includes(undefined)) return bad('Something is too long.');
  if (link && !/^https?:\/\//i.test(link)) return bad('The job link must start with http:// or https://');

  const key = await rateKey(request, env);
  if (await overLimit(env, 'featured_requests', key, 3, 60)) return bad('Too many requests from one connection. Try later.', 429);
  if (await floodGuard(env, 'featured_requests', 20, 10)) return bad('We are getting a lot of submissions right now. Try again in a few minutes.', 429);

  const id = newId();
  await env.DB.prepare(
    `INSERT INTO featured_requests (id, business_name, contact_name, contact_email, phone, job_title, role, job_link, notes, rl_key)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)`
  )
    .bind(id, business, contact, email, phone, title, role, link, notes, key)
    .run();
  return json({ ok: true, id, status: 'pending' }, 201);
};
