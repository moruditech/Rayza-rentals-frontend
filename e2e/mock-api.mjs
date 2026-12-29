/**
 * A small stand-in for the API, used by the browser tests only. The data comes from the
 * api-client fixtures, which the contract tests check against api-spec/openapi.json.
 *
 *   POST /__mock/reset           start again
 *   POST /__mock/mode/:mode      ok | down | slow | bad | expired
 */
import { createServer } from 'node:http';
import * as f from '../packages/api-client/src/mocks/fixtures.ts';

const PORT = Number(process.env.E2E_API_PORT ?? 4010);
const PASSWORD = 'Rooms#2026';

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#8a9aa8"/></svg>';

let state;
function reset() {
  const image = `http://localhost:${PORT}/img.svg`;
  state = {
    mode: 'ok',
    photo: { thumbUrl: image, displayUrl: image, width: 800, height: 600 },
    sessions: new Set(),
    listings: [],
    properties: [],
    verifications: [],
    queue: [{ ...f.adminListing, landlordChecked: true, tier: 'documents_checked' }],
    audit: [],
  };
}
reset();

const json = (response, status, body) => {
  response.writeHead(status, { 'Content-Type': 'application/json' });
  response.end(body === undefined ? undefined : JSON.stringify(body));
};
const fail = (response, status, code) =>
  json(response, status, { error: { code, message: 'Mock error', requestId: 'mock-request' } });
const items = (response, list) => json(response, 200, { items: list });
const nothing = (response) => {
  response.writeHead(204);
  response.end();
};

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  if (!request.headers['content-type']?.includes('application/json')) return {};
  return JSON.parse(Buffer.concat(chunks).toString() || '{}');
}

const signedIn = (request, role) =>
  state.sessions.has(role) && (request.headers.cookie ?? '').includes(`mock_${role}=1`);

function signIn(response, role) {
  state.sessions.add(role);
  response.setHeader('Set-Cookie', `mock_${role}=1; Path=/; HttpOnly; SameSite=Lax`);
}

function publicRoutes(method, path, response, body) {
  const card = { ...f.searchPage.items[0], thumbUrl: state.photo.thumbUrl };
  const room = { ...f.publicListing, thumbUrl: card.thumbUrl, photos: [state.photo] };
  if (path === '/api/locations') {
    const townId = 'b'.repeat(24);
    const town = {
      ...f.location,
      id: townId,
      type: 'town',
      name: 'Example Town',
      slug: 'example-town',
    };
    return items(response, [town, { ...f.location, parentId: townId }]);
  }
  if (path === '/api/listings') return json(response, 200, { ...f.searchPage, items: [card] });
  if (path === '/api/sitemap') return json(response, 200, f.sitemap);
  if (path === `/api/listings/${room.slug}`) return json(response, 200, room);
  if (path === '/api/saved-listings') return items(response, [room]);
  if (path === `/api/listings/${room.slug}/contact`) {
    const url =
      body.channel === 'call' ? 'tel:+27820000105' : 'https://wa.me/27820000105?text=Hello';
    return json(response, 200, { url });
  }
  if (method === 'POST' && /^\/api\/listings\/[^/]+\/(view|reports|unavailable)$/.test(path)) {
    return nothing(response);
  }
  return fail(response, 404, 'NOT_FOUND');
}

function landlordRoutes(request, method, path, response, body) {
  if (path === '/api/auth/register') return json(response, 201, { status: 'ok' });
  if (path === '/api/auth/verify-email') return json(response, 200, { status: 'ok' });
  if (path === '/api/auth/login') {
    if (body.password !== PASSWORD) return fail(response, 401, 'INVALID_CREDENTIALS');
    signIn(response, 'landlord');
    return json(response, 200, f.account);
  }
  if (path === '/api/auth/logout') {
    state.sessions.delete('landlord');
    return nothing(response);
  }
  if (!signedIn(request, 'landlord')) return fail(response, 401, 'UNAUTHENTICATED');
  if (path === '/api/me') return json(response, 200, f.account);
  if (path === '/api/me/stats') return json(response, 200, { days: 30, items: [] });
  if (path === '/api/me/verifications') {
    if (method === 'GET') {
      return json(response, 200, { items: state.verifications, tier: 'documents_checked' });
    }
    state.verifications.push(f.verification);
    return json(response, 201, f.verification);
  }
  if (path === '/api/me/properties') {
    if (method === 'GET') return items(response, state.properties);
    const property = { ...f.property, ...body };
    state.properties.push(property);
    return json(response, 201, property);
  }
  if (path.startsWith('/api/me/properties/')) {
    Object.assign(state.properties[0], body);
    return method === 'GET'
      ? json(response, 200, state.properties[0])
      : json(response, 200, { property: state.properties[0], listingsReturnedToReview: 0 });
  }
  if (path === '/api/me/waiting-list' || path === '/api/me/rent') return items(response, []);
  if (path === '/api/me/listings') {
    if (method === 'GET') return items(response, state.listings);
    const listing = { ...f.listing, ...body, roomType: null, rentCents: null, photos: [] };
    state.listings = [listing];
    return json(response, 201, listing);
  }
  const listing = state.listings[0];
  if (!listing || !path.startsWith(`/api/me/listings/${listing.id}`)) {
    return fail(response, 404, 'NOT_FOUND');
  }
  const action = path.split('/')[5];
  if (action === 'photos' && method === 'POST') {
    const id = String(listing.photos.length + 1).padStart(24, '0');
    listing.photos = [...listing.photos, { ...state.photo, id }];
    return json(response, 201, listing);
  }
  if (action === 'submit') listing.status = 'pending_review';
  if (!action && method === 'PATCH') Object.assign(listing, body);
  return json(response, 200, listing);
}

function adminRoutes(request, method, path, response, body) {
  if (path === '/api/admin/auth/login') {
    if (body.password !== PASSWORD) return fail(response, 401, 'INVALID_CREDENTIALS');
    return json(response, 200, { twoStep: true, challenge: 'c'.repeat(43) });
  }
  if (path === '/api/admin/auth/login/code') {
    signIn(response, 'admin');
    return json(response, 200, { status: 'ok' });
  }
  if (!signedIn(request, 'admin')) return fail(response, 401, 'UNAUTHENTICATED');
  if (path === '/api/admin/auth/logout') {
    state.sessions.delete('admin');
    return nothing(response);
  }
  if (path === '/api/admin/me')
    return json(response, 200, { ...f.account, role: 'admin', staffRole: 'super_admin' });
  if (path === '/api/admin/stats') return json(response, 200, f.adminStats);
  if (path === '/api/admin/system/status') return json(response, 200, f.systemStatus);
  if (path === '/api/admin/audit-logs') {
    return json(response, 200, { items: state.audit, nextCursor: null });
  }
  if (path === '/api/admin/listings/queue') return items(response, state.queue);
  if (/^\/api\/admin\/listings\/[^/]+\/decision$/.test(path)) {
    state.queue = [];
    state.audit.unshift({ ...f.auditPage.items[0], action: 'listing.approved', meta: {} });
    return nothing(response);
  }
  if (method === 'GET') {
    if (path === '/api/admin/verifications') return items(response, [f.adminVerification]);
    if (path === '/api/admin/reports') return items(response, [f.adminReport]);
    if (path === '/api/admin/report-summary') return json(response, 200, f.reportSummary);
    if (path === '/api/admin/contact-requests') return items(response, [f.contactRequest]);
    if (path === '/api/admin/blocklist') return items(response, [f.blocklistEntry]);
    if (path === '/api/admin/locations') return items(response, [f.location]);
  }
  return fail(response, 404, 'NOT_FOUND');
}

createServer(async (request, response) => {
  const path = new URL(request.url ?? '/', 'http://mock').pathname;
  const origin = request.headers.origin;
  if (origin?.startsWith('http://localhost:')) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Access-Control-Allow-Credentials', 'true');
    response.setHeader('Access-Control-Allow-Headers', 'content-type,x-rayza-request');
    response.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE');
  }
  if (request.method === 'OPTIONS') return nothing(response);
  if (path === '/img.svg') {
    response.writeHead(200, { 'Content-Type': 'image/svg+xml' });
    return response.end(SVG);
  }
  if (path === '/__mock/reset') {
    reset();
    return nothing(response);
  }
  if (path.startsWith('/__mock/mode/')) {
    state.mode = path.split('/').pop();
    return nothing(response);
  }

  const body = await readBody(request);
  if (state.mode === 'down') return fail(response, 500, 'INTERNAL');
  if (state.mode === 'slow') await new Promise((done) => setTimeout(done, 3_000));
  if (state.mode === 'bad') return json(response, 200, { unexpected: true });
  if (state.mode === 'expired') state.sessions.clear();

  if (path.startsWith('/api/admin/')) {
    return adminRoutes(request, request.method, path, response, body);
  }
  if (path.startsWith('/api/me') || path.startsWith('/api/auth/')) {
    return landlordRoutes(request, request.method, path, response, body);
  }
  return publicRoutes(request.method, path, response, body);
}).listen(PORT);
