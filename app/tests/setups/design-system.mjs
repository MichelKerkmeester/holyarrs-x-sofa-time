// Starts a throwaway HolyArrs for the design system pictures: a fresh config
// folder in app/tests/.tmp-design-system, the program built from this repo,
// the fake services of app/tests/fakes and the plugin test server, on
// 127.0.0.1 only. Demo data goes in through the app's own API while it runs
// against the fakes, so no page and no seed call reaches a live service.
// Run it directly to print one JSON line with the address, the account and
// one sample URL per route with a parameter; the capture script imports
// startThrowawayApp().
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, truncateSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	fakeArtists, fakeShows, indexerKey, indexerPort, mdblistPort, metadataEnv,
	plexPort, plexServerToken, qbitPort, startFakes, subsPort, tmdbPort, traktPort, youtubeURL
} from '../fakes/index.mjs';
import { downloadArt } from './design-system-art.mjs';
import { dsCalendarMovies, dsCalendarShows, dsFakePort, dsIndexerPort, dsMoviePoster, dsMusicArtIds, dsPlexPort, dsPlexThumbs, dsQbitPort, startDsFakes } from './design-system-fakes.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../..');
const tmp = join(here, '..', '.tmp-design-system');
const config = join(tmp, 'config');
const media = join(tmp, 'media');
const downloads = join(tmp, 'downloads');
const bin = join(tmp, process.platform === 'win32' ? 'holyarrs.exe' : 'holyarrs');
const subsBin = join(tmp, process.platform === 'win32' ? 'holyarrs-fakesubs.exe' : 'holyarrs-fakesubs');
const port = Number(process.env.HOLYARRS_DS_PORT ?? 18798);
const pluginPort = Number(process.env.HOLYARRS_E2E_PORT ?? 18796);
const url = `http://127.0.0.1:${port}`;
const pluginUrl = `http://127.0.0.1:${pluginPort}`;
// A made-up owner for the throwaway install. The password is drawn fresh on
// every run and stays in the gitignored temp folder. Usernames take letters,
// numbers, _ and . only.
const user = 'demo.owner';
const password = `ds-${Math.random().toString(36).slice(2)}-pw`;
// A second made-up person, who asks for titles so Requests has rows to decide.
// The owner's own asks would be approved at once (auto_approve).
const memberUser = 'demo.member';
const memberPassword = `ds-${Math.random().toString(36).slice(2)}-member`;

// A small cookie jar over fetch, so the setup calls carry the session the app
// gave them, the way a browser would.
function client(base) {
	let cookie = '';
	let csrf = '';
	const call = async (method, path, body, allow = []) => {
		const r = await fetch(base + '/api/v1' + path, {
			method,
			headers: {
				...(body === undefined ? {} : { 'content-type': 'application/json' }),
				...(cookie ? { cookie } : {}),
				...(csrf ? { 'x-csrf-token': csrf } : {})
			},
			body: body === undefined ? undefined : JSON.stringify(body),
			redirect: 'manual'
		});
		const set = r.headers.getSetCookie();
		if (set.length) cookie = set.map((c) => c.split(';')[0]).join('; ');
		const text = await r.text();
		// A seed that fails must fail the capture: only the statuses named in
		// allow are answered without a throw.
		if (!r.ok && !allow.includes(r.status)) throw new Error(`${method} ${path}: ${r.status} ${text.slice(0, 300)}`);
		return text ? JSON.parse(text) : null;
	};
	// A raw read for the picture routes, which answer an image or 204
	// rather than JSON: the status and the content type say whether the
	// picture is stored yet. The body is dropped unread.
	const raw = async (path) => {
		const r = await fetch(base + '/api/v1' + path, {
			headers: { ...(cookie ? { cookie } : {}), ...(csrf ? { 'x-csrf-token': csrf } : {}) },
			redirect: 'manual'
		});
		const set = r.headers.getSetCookie();
		if (set.length) cookie = set.map((c) => c.split(';')[0]).join('; ');
		const out = { status: r.status, type: r.headers.get('content-type') ?? '' };
		if (r.body) await r.body.cancel().catch(() => {});
		return out;
	};
	return {
		call,
		raw,
		get csrf() {
			return csrf;
		},
		set csrf(v) {
			csrf = v;
		}
	};
}

async function waitReady(base, what) {
	const end = Date.now() + 120_000;
	let last = '';
	while (Date.now() < end) {
		try {
			const r = await fetch(`${base}/readyz`);
			if (r.ok) return;
			last = `readyz ${r.status}`;
		} catch (e) {
			last = e.message;
		}
		await new Promise((r) => setTimeout(r, 500));
	}
	throw new Error(`${what} did not answer on ${base} (${last})`);
}

// Puts the fake Plex's sessions and checks the answer.
async function putSessions(xml) {
	const r = await fetch(`http://127.0.0.1:${plexPort}/lab/sessions`, { method: 'PUT', body: xml });
	if (!r.ok) throw new Error(`plex sessions: ${r.status} ${(await r.text()).slice(0, 200)}`);
}

// Waits until the playback answer matches, asking every second, and throws
// with the last answer when the wait runs out. The app's poll reads the fake
// Plex every 5 s, so a session takes a few seconds to appear or end.
async function waitPlayback(c, serverId, what, ok, tries = 40) {
	let last = null;
	for (let i = 0; i < tries; i++) {
		last = await c.call('GET', `/media-servers/${serverId}/playback`);
		if (ok(last)) return last;
		await new Promise((r) => setTimeout(r, 1000));
	}
	throw new Error(`playback: ${what} did not happen within ${tries}s (last answer ${JSON.stringify(last).slice(0, 300)})`);
}

// Waits until every movie and show of the Library keeps the poster and the
// backdrop the artwork pass copied from the Plex front. The pass runs in the
// background once the owner turns it on, and a capture that starts earlier
// would photograph coloured fields where the stored artwork is read. Throws
// with the pictures still missing when the wait runs out.
async function waitPlexArtwork(c, tries = 90) {
	let missing = [];
	for (let i = 0; i < tries; i++) {
		missing = [];
		const list = (await c.call('GET', '/titles?brief=1')).titles ?? [];
		for (const t of list) {
			if (t.kind !== 'movie' && t.kind !== 'show') continue;
			if (!(t.artwork?.[0] ?? '').startsWith('/api/v1/artwork/')) missing.push(`${t.name} poster`);
			const v = await c.call('GET', `/titles/${t.id}`);
			if (!(v.backdrop ?? '').startsWith('/api/v1/artwork/')) missing.push(`${t.name} backdrop`);
		}
		if (!missing.length) return;
		await new Promise((r) => setTimeout(r, 1000));
	}
	throw new Error(`plex artwork: still missing after ${tries}s: ${missing.slice(0, 8).join(', ')}`);
}

// Warms every music picture the pages can ask for through the app's own
// picture route, so no capture photographs the 204 a first ask answers
// while the app fetches the picture behind it (the page retries only after
// 20 seconds, past the picture gate's wait). Two browse reads first load
// the catalog bundle the route checks an album id against. Every id is
// asked without a version and with the version the picture records carry,
// because the stored file name hashes the versioned address. Throws with
// the pictures still missing when the wait runs out.
async function waitMusicArt(c, tries = 240) {
	// Which rows a genre page holds changes with the day, and the app leaves a
	// page with fewer than twelve empty. That happens on about one day in nine.
	const pop = await c.call('GET', '/music/genre/pop?region=global');
	if (pop.thin) console.error('WARNING the Pop page is empty today: keep the old pictures of music/genre/[slug] and take that page again tomorrow');
	await c.call('GET', '/music/browse/mood/party?region=global');
	const asks = [];
	for (const { id, kind } of dsMusicArtIds()) {
		asks.push(`/music-trending/art/${kind}/${id}?size=500`);
		asks.push(`/music-trending/art/${kind}/${id}?pv=ds1&size=500`);
	}
	const pending = new Set(asks);
	// The first asks queue the fetches behind their answers, a few at a
	// time on the app side, so they go out in small groups.
	for (let i = 0; i < asks.length; i += 25) {
		await Promise.all(asks.slice(i, i + 25).map((p) => c.raw(p).catch(() => null)));
	}
	for (let t = 0; t < tries && pending.size; t++) {
		await new Promise((r) => setTimeout(r, 1000));
		const keys = [...pending];
		for (let i = 0; i < keys.length; i += 25) {
			await Promise.all(
				keys.slice(i, i + 25).map(async (p) => {
					// Every 20 seconds as an open page asks: with fresh, because the
					// app does not fetch a cover that failed once for ten minutes.
					const r = await c.raw(t % 20 === 19 ? `${p}&fresh=1` : p).catch(() => null);
					if (r && r.status === 200 && r.type.startsWith('image/')) pending.delete(p);
				})
			);
		}
	}
	if (pending.size) {
		throw new Error(`music art: still missing after ${tries}s: ${[...pending].slice(0, 8).join(', ')}`);
	}
}

// Asks New & Popular until its page is built. The lists build on the first
// asks and can take minutes on a fresh install, and a capture that starts
// earlier would photograph the loading mark. Throws when it never finishes.
async function warmExplore(c) {
	const end = Date.now() + 5 * 60_000;
	let last = null;
	while (Date.now() < end) {
		last = await c.call('GET', '/explore/new?type=all&page=0');
		if (!last?.building && (last?.rows ?? []).length > 0 && (last?.hero ?? []).length > 0) return;
		await new Promise((r) => setTimeout(r, 3000));
	}
	throw new Error(`explore/new never finished building (building ${last?.building}, rows ${(last?.rows ?? []).length}, hero ${(last?.hero ?? []).length}, rail ${(last?.rail ?? []).length}; last answer ${JSON.stringify(last).slice(0, 1500)})`);
}

// The owner, the end of the first-run wizard and the demo data, through the
// app's own API. The plugin tests make their owner the same way
// (app/tests/plugins/plugin-page-stream.spec.ts).
async function seed(c) {
	const made = await c.call('POST', '/auth/setup', { name: user, password });
	c.csrf = made?.csrf ?? (await c.call('GET', '/auth/me')).csrf;
	await c.call('POST', '/auth/setup/done', {});
	// Every part on, so its pages open. A part already on answers a conflict,
	// which is fine here; anything else fails the seed.
	for (const part of ['movies', 'shows', 'music', 'subtitles', 'wishlist', 'sources']) {
		await c.call('POST', `/parts/${part}/on`, {}, [409]);
	}
	const folders = {};
	for (const [kind, label, dir] of [
		['movie', 'Movies', join(media, 'movies')],
		['show', 'TV shows', join(media, 'tv')],
		['music', 'Music', join(media, 'music')]
	]) {
		mkdirSync(dir, { recursive: true });
		const f = await c.call('POST', '/library-folders', { path: dir, kind, label });
		folders[kind] = f.id;
	}
	// Movies the fake TMDB serves. Two pairs share a collection, so the
	// collection page has one to open. Nothing is searched or downloaded.
	for (const id of [900002, 900016, 900021, 900022]) {
		await c.call('POST', '/titles', { id: `tmdb:${id}`, library_folder_id: folders.movie, keep_up_to_date: false, search_on_add: false });
	}
	for (const s of fakeShows.slice(0, 2)) {
		await c.call('POST', '/shows', { id: `tmdb:${s.tmdb}`, library_folder_id: folders.show, keep_up_to_date: false, search_on_add: false });
	}
	// More library titles and follows, so Explore builds rows beyond the cold
	// head: followed shows feed the new-seasons and returning rows.
	for (const id of [900005, 900009, 900012, 900015]) {
		await c.call('POST', '/titles', { id: `tmdb:${id}`, library_folder_id: folders.movie, keep_up_to_date: false, search_on_add: false });
	}
	for (const s of [fakeShows[2], fakeShows[4]]) {
		await c.call('POST', '/shows', { id: `tmdb:${s.tmdb}`, library_folder_id: folders.show, keep_up_to_date: false, search_on_add: false, follow: true });
	}
	// Follow the one show with an episode in the capture week that stays out
	// of the Library, and two more. New & Popular leaves Library titles out
	// of its hero, so the page needs one scored title the member does not have.
	for (const s of [fakeShows[3], fakeShows[5], fakeShows[6]]) {
		await c.call('PUT', `/metadata/show/${s.tmdb}/follow`, {});
	}
	await c.call('POST', '/artists', { id: fakeArtists[0].id, library_folder_id: folders.music });
	// Calendar shows from our own fake, with episode dates around the fixed
	// capture week, so the Calendar page has a week to show. The calendar
	// movies are old Library films with their real dates.
	for (const m of dsCalendarMovies) {
		await c.call('POST', '/titles', { id: `tmdb:${m.id}`, library_folder_id: folders.movie, keep_up_to_date: false, search_on_add: false });
	}
	for (const s of dsCalendarShows) {
		await c.call('POST', '/shows', { id: `tmdb:${s.tmdb}`, library_folder_id: folders.show, keep_up_to_date: false, search_on_add: false });
	}
	// The fake Downloader and the fake Torznab source, as the tests add them.
	// The app reads both through our own fronts (design-system-fakes.mjs),
	// which answer with the real release names the titles file maps.
	await c.call('POST', '/downloaders', {
		name: 'Lab qBittorrent', kind: 'qbittorrent', url: `http://127.0.0.1:${dsQbitPort}`,
		secret: ['stand', 'in', 'qbit'].join('-'), allow_local_network: true
	});
	await c.call('POST', '/sources', {
		name: 'Lab indexer', format: 'torznab', url: `http://127.0.0.1:${dsIndexerPort}/api`,
		api_key: indexerKey, allow_local_network: true
	});
	// Media files for the movies already in the Library, so Home has arrivals
	// and Library stats have numbers. Files go in through the manual import,
	// the way the browser tests bring in a file by hand.
	const byHand = join(tmp, 'by-hand');
	mkdirSync(byHand, { recursive: true });
	await c.call('PUT', '/settings/import-folders', { extra_folders: [byHand] });
	const titles = (await c.call('GET', '/titles')).titles ?? [];
	// The calendar movies stay out of the import: they are old films with
	// real dates, and the four files go to other Library movies.
	const calendarIds = new Set(dsCalendarMovies.map((m) => String(m.id)));
	const filmTitles = titles.filter((t) => t.kind === 'movie' && !calendarIds.has(String(t.ids?.tmdb ?? ''))).slice(0, 4);
	for (const [i, t] of filmTitles.entries()) {
		const name = t.name.replace(/[^a-z0-9]+/gi, '.').replace(/^\.|\.$/g, '');
		const file = join(byHand, `${name}.${t.year ?? 2024}.1080p.WEB-DL.H264-LAB.mkv`);
		// A sparse file holds a believable size without taking room on the
		// disk. The app reads the size from the file system.
		writeFileSync(file, 'stand-in video ');
		truncateSync(file, 1_500_000_000 + i * 250_000_000);
		await c.call('POST', '/manual-import', { items: [{ path: file, title_id: t.id, mode: 'move' }] });
	}
	// Asks in three states, so Requests has rows: one waiting, one approved,
	// one turned down. They come from the second made-up person, because the
	// owner's own asks are approved at once (auto_approve) and would leave
	// nothing to review. Every answer is checked: a seed that fails must fail
	// the capture. The titles are ones the fake TMDB serves and the seed left
	// out of the Library.
	const memberInvite = await c.call('POST', '/users/invites', { role: 'member' });
	const memberToken = String(memberInvite?.path ?? '').split('/').pop();
	if (!memberToken) throw new Error(`member invite: no token in ${JSON.stringify(memberInvite)}`);
	const member = client(url);
	const joined = await member.call('POST', `/auth/invites/${memberToken}`, { name: memberUser, password: memberPassword });
	member.csrf = joined?.csrf ?? (await member.call('GET', '/auth/me')).csrf;
	const askMovie = await member.call('POST', '/asks', { id: 'tmdb:900008' });
	const askShow = await member.call('POST', '/asks', { kind: 'show', id: 'tmdb:800041', seasons: [1] });
	const askArtist = await member.call('POST', '/asks', { kind: 'artist', id: `mbid:${fakeArtists[1].id}`, albums: [fakeArtists[1].albums[0][0]] });
	for (const [what, answer] of [
		['movie', askMovie],
		['show', askShow],
		['artist', askArtist]
	]) {
		if (answer?.ask?.state !== 'asked') throw new Error(`${what} ask: expected state asked, got ${JSON.stringify(answer?.ask ?? answer).slice(0, 300)}`);
	}
	const approved = await c.call('POST', `/asks/${askShow.ask.id}/approve`, {});
	if (approved?.ask?.state !== 'approved') throw new Error(`approve: expected state approved, got ${JSON.stringify(approved?.ask ?? approved).slice(0, 300)}`);
	const turnedDown = await c.call('POST', `/asks/${askArtist.ask.id}/turn-down`, { note: 'Not this one, thanks.' });
	if (turnedDown?.ask?.state !== 'turned_down') throw new Error(`turn-down: expected state turned_down, got ${JSON.stringify(turnedDown?.ask ?? turnedDown).slice(0, 300)}`);
	// One open report on a Library movie, so the Reports page has a row.
	const reportTitle = filmTitles[0];
	if (reportTitle) {
		await c.call('POST', '/reports', { title_id: reportTitle.id, kind: 'picture', note: 'The poster looks cut off at the top.' }); // External API path
	}
	// Downloads with progress: three torrents on the fake Downloader, then a
	// refresh so the app reads them in.
	for (const hash of ['a547000000000000000000000000000000000001', 'a547000000000000000000000000000000000002', 'a547000000000000000000000000000000000003']) {
		const r = await fetch(`http://127.0.0.1:${qbitPort}/api/v2/torrents/add`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: `urls=http://127.0.0.1:${indexerPort}/dl/${hash}.torrent&category=movies`
		});
		if (!r.ok) throw new Error(`qbit add ${hash}: ${r.status}`);
	}
	const set = await fetch(`http://127.0.0.1:${qbitPort}/set?progress=0.45&dlspeed=2097152&eta=300`);
	if (!set.ok) throw new Error(`qbit set: ${set.status}`);
	await c.call('POST', '/downloads/refresh', {});
	// The Plex front as a media server with playback monitoring on, so the
	// Playback page has a server to show and its posters are real pictures.
	const addedServer = await c.call('POST', '/media-servers', {
		name: 'Lab Plex', kind: 'plex', url: `http://127.0.0.1:${dsPlexPort}`, token: plexServerToken,
		allow_local_network: true, monitor_playback: true
	});
	// Sessions on the fake Plex, so the Playback page shows a person and a
	// title: two finished plays and one playing now. Each session names a
	// thumb path, and the Plex front answers it with the real poster of the
	// movie. No Guid attribute: the app links a play that names a Library
	// title to that title and answers its poster with the stored artwork
	// label, which the web app cannot load, so an unlinked play takes its
	// poster from the thumb path instead. The app's poll reads the sessions
	// every 5 s and ends a play when its session leaves.
	const playbackMovie = filmTitles[0];
	if (playbackMovie) {
		const tmdbId = playbackMovie.ids?.tmdb ?? '';
		const serverId = addedServer?.id ?? (await c.call('GET', '/media-servers')).media_servers?.[0]?.id;
		if (tmdbId && serverId) {
			// The front serves the poster by ratingKey, so every session's key
			// gets the movie's real poster file. A movie without one fails the
			// seed instead of drawing a coloured field.
			const posterFile = dsMoviePoster(tmdbId);
			if (!posterFile) throw new Error(`no real poster for the playback movie ${tmdbId}`);
			for (const key of ['100', '101', '102']) dsPlexThumbs.set(key, posterFile);
			// Each session gets its own ratingKey: the app continues a play that
			// the same account stopped soon before on the same item, and equal
			// items would reopen the first row instead of starting a second play.
			// The offset moves on between polls: the app counts watched time
			// only between two polls that both see the session playing, so a
			// session seen once would end with no watched time at all.
			const sessionXml = (session, ratingKey, offset) => `<MediaContainer size="1">
				<Video type="movie" ratingKey="${ratingKey}" title="${playbackMovie.name}" thumb="/library/metadata/${ratingKey}/thumb/1" viewOffset="${offset}" duration="60000">
					<User id="12" title="Demo Viewer"/><Player title="Demo TV" state="playing"/><Session id="${session}" bandwidth="6200" location="lan"/>
					<Media videoCodec="hevc" videoResolution="1080"><Part decision="directplay"/></Media>
				</Video></MediaContainer>`;
			for (const [session, ratingKey, plays] of [
				['ds-play-1', 100, 1],
				['ds-play-2', 101, 2]
			]) {
				await putSessions(sessionXml(session, ratingKey, 5000));
				await waitPlayback(c, serverId, `the ${session} session to appear`, (a) => (a.active ?? []).length > 0);
				for (const offset of [30000, 55000]) {
					await putSessions(sessionXml(session, ratingKey, offset));
					await waitPlayback(c, serverId, `the ${session} position to reach ${offset}`, (a) =>
						(a.active ?? []).some((p) => p.position_ms >= offset)
					);
				}
				await putSessions('<MediaContainer size="0"/>');
				await waitPlayback(c, serverId, `the ${session} play to end`, (a) => (a.plays ?? 0) >= plays && (a.active ?? []).length === 0);
			}
			await putSessions(sessionXml('ds-play-live', 102, 5000));
			await waitPlayback(c, serverId, 'the live session to appear', (a) => (a.active ?? []).length > 0);
		}
	}
	// The owner has HolyArrs show the Plex pictures, so every Library title
	// keeps the real poster and backdrop the Plex front serves. The pass runs
	// in the background; the seed waits for it, because a page that reads the
	// stored artwork earlier would photograph a coloured field.
	await c.call('PUT', '/settings/plex-artwork', { mode: 'from_plex' });
	await waitPlexArtwork(c);
	// The music pictures the pages show, stored before any page is captured.
	await waitMusicArt(c);
	// Every notice read, so no toast is pushed while the pictures are taken.
	await c.call('POST', '/messages/read', {});
	// One invite, so the signed-out invite page has a token to open.
	const invite = await c.call('POST', '/users/invites', { role: 'member' });
	return invite.path;
}

// One sample URL per route with a parameter, from what the seed put in.
async function samples(c, invitePath) {
	const out = {};
	const titles = (await c.call('GET', '/titles')).titles ?? [];
	const movie = titles.find((t) => t.kind === 'movie');
	const artist = titles.find((t) => t.kind === 'artist');
	if (movie) out['/library/[id]'] = `${url}/library/${movie.id}`;
	if (artist) {
		out['/library/[id]'] = out['/library/[id]'] ?? `${url}/library/${artist.id}`;
		const albums = (await c.call('GET', `/titles/${artist.id}/albums`)).albums ?? [];
		if (albums.length) out['/library/[id]/albums/[album]'] = `${url}/library/${artist.id}/albums/${albums[0].id}`;
	}
	const collections = (await c.call('GET', '/collections')).collections ?? [];
	if (collections.length) out['/library/collections/[id]'] = `${url}/library/collections/${collections[0].id}`;
	const rules = (await c.call('GET', '/pick-rules')).pick_rules ?? [];
	if (rules.length) out['/settings/pick-rules/[id]'] = `${url}/settings/pick-rules/${rules[0].id}`;
	const sources = (await c.call('GET', '/sources')).sources ?? [];
	if (sources.length) out['/settings/sources/[id]'] = `${url}/settings/sources/${sources[0].id}`;
	out['/settings/[group]'] = `${url}/settings/libraries`;
	// Outside pages read the fakes directly: a movie the seed left out, the
	// real artists and albums our proxy answers for the fake ids.
	out['/title/[kind]/[tmdb]'] = `${url}/title/movie/900011`;
	out['/people/[id]'] = `${url}/people/900201`;
	out['/music/artist/[mbid]'] = `${url}/music/artist/${fakeArtists[0].id}`;
	// The album page only resolves a release when the address names its artist.
	out['/music/album/[mbid]'] = `${url}/music/album/${fakeArtists[0].albums[0][0]}?artist=${fakeArtists[0].id}`;
	out['/music/genre/[slug]'] = `${url}/music/genre/pop`;
	out['/music/[kind=musicpage]/[slug]'] = `${url}/music/mood/party`;
	out['/invite/[token]'] = `${url}${invitePath}`;
	out['/add-ons/[plugin]/[page]'] = `${pluginUrl}/add-ons/player/player`;
	// Search shows results only when the address carries a query. Our proxy
	// answers this one with the real movies that match.
	out['/search'] = `${url}/search?q=dune`;
	return out;
}

// Builds the program, starts the fakes, the app and the plugin test server,
// seeds the demo data and answers with the run line and a stop function.
export async function startThrowawayApp() {
	rmSync(tmp, { recursive: true, force: true });
	mkdirSync(config, { recursive: true });
	mkdirSync(downloads, { recursive: true });

	const build = spawnSync('go', ['build', '-o', bin, './app/backend/cmd/holyarrs'], { cwd: repo, stdio: 'inherit', env: { ...process.env, CGO_ENABLED: '0' } });
	if (build.status !== 0) throw new Error(`go build ./app/backend/cmd/holyarrs failed (${build.status})`);
	// The lab's fake Subtitle site, started because the held-back flags below
	// switch the subtitle sites on, as app/tests/setups/server.mjs does.
	const subsBuild = spawnSync('go', ['build', '-o', subsBin, './app/backend/tools/fakesubs'], { cwd: repo, stdio: 'inherit', env: { ...process.env, CGO_ENABLED: '0' } });
	if (subsBuild.status !== 0) throw new Error(`go build ./app/backend/tools/fakesubs failed (${subsBuild.status})`);

	// The pictures the pages show, downloaded once before anything starts. A
	// picture that cannot be downloaded stops the capture here with a clear
	// text, so no page ever falls back to a coloured field in silence. A
	// second run finds every file in place and downloads nothing.
	await downloadArt();

	const stopFakes = startFakes();
	const stopDsFakes = startDsFakes();
	const subs = spawn(subsBin, ['-addr', `127.0.0.1:${subsPort}`], { cwd: tmp, stdio: 'ignore' });
	// The same environment and held-back flags as app/tests/setups/server.mjs,
	// so no page calls a live service. The metadata server is our own fake in
	// front (design-system-fakes.mjs), which answers the list, person and music
	// endpoints the fakes do not have and passes the rest on. Picture addresses
	// point at the same fake (HOLYARRS_TMDB_URL), which serves the downloaded
	// real pictures the titles file names. The address stays a bare origin on
	// purpose: the app puts that origin into the page's picture policy, and a
	// policy entry with a path only matches that exact path, so a path here
	// would block every picture the pages load from the fake directly. Row
	// templates are on, so the music pages build their rows from the pool and
	// shelves our fake answers.
	// HOLYARRS_DEEZER_URL stays unset on purpose: with the MusicBrainz address
	// named the direct Deezer and Wikipedia client is off, and the metadata
	// server answers instead, so no read reaches a live service.
	const heldOn = 'ai_apps,plex_watchlists,row_title_stats,alert_channels_more,subtitle_sites,emby_signin,go_back,process_files,lab';
	const trailerEnv = { HOLYARRS_YOUTUBE_URL: youtubeURL(), HOLYARRS_TRAILER_PASS_FIRST: '2s', HOLYARRS_TRAILER_PASS_EVERY: '3s' };
	const plex = `http://127.0.0.1:${plexPort}`;
	const child = spawn(bin, ['-config', config, '-addr', `127.0.0.1:${port}`], {
		cwd: tmp,
		stdio: 'inherit',
		env: {
			...process.env, HOLYARRS_PLEX_URL: plex, HOLYARRS_PLEX_APP_URL: `${plex}/app`, HOLYARRS_PLEX_DISCOVER_URL: `${plex}/discover`,
			...metadataEnv, HOLYARRS_METADATA_URL: `http://127.0.0.1:${dsFakePort}`, HOLYARRS_TMDB_URL: `http://127.0.0.1:${dsFakePort}`, HOLYARRS_RELEASE_FEED: `http://127.0.0.1:${tmdbPort}/releases/latest`, HOLYARRS_TRAKT_URL: `http://127.0.0.1:${traktPort}`,
			HOLYARRS_MDBLIST_SITE_URL: `http://127.0.0.1:${mdblistPort}`, HOLYARRS_MDBLIST_URL: `http://127.0.0.1:${mdblistPort}/api`,
			HOLYARRS_TVMAZE_URL: `http://127.0.0.1:${dsFakePort}`, HOLYARRS_MUSICBRAINZ_URL: `http://127.0.0.1:${dsFakePort}`,
			HOLYARRS_OIDC_ALLOW_LOOPBACK_HTTP: 'true', HOLYARRS_THEME_LIST_URL: 'https://127.0.0.1:9/',
			// The signed plugin and card lists stay unreachable too, so start-up
			// never answers a call to a real server.
			HOLYARRS_PLUGIN_LIST_URL: 'https://127.0.0.1:9/', HOLYARRS_CARD_LIST_URL: 'https://127.0.0.1:9/',
			...trailerEnv,
			HOLYARRS_FLAGS: [process.env.HOLYARRS_FLAGS, heldOn].filter(Boolean).join(',')
		}
	});
	// The plugin test server, on its own port, with its own throwaway app.
	const plugin = spawn(process.execPath, [join(here, 'plugin-page-stream-server.mjs')], {
		cwd: here,
		stdio: 'inherit',
		env: { ...process.env, HOLYARRS_E2E_PORT: String(pluginPort) }
	});

	const stop = () => {
		child.kill();
		subs.kill();
		plugin.kill();
		stopDsFakes();
		stopFakes();
	};
	process.on('SIGINT', stop);
	process.on('SIGTERM', stop);
	process.on('exit', stop);

	try {
		await waitReady(url, 'the throwaway app');
		const c = client(url);
		const invitePath = await seed(c);
		// New & Popular builds its lists on the first asks, which can take
		// minutes on a fresh install. Wait here until the page answers
		// complete, so no capture photographs the loading mark of a cold build.
		await warmExplore(c);
		// The second app the plugin server serves takes the same owner, the
		// way app/tests/plugins/plugin-page-stream.spec.ts sets it up.
		await waitReady(pluginUrl, 'the plugin test server');
		const pc = client(pluginUrl);
		const made = await pc.call('POST', '/auth/setup', { name: user, password }).catch((e) => {
			if (!String(e.message).includes('409')) throw e;
			return null;
		});
		if (made) {
			pc.csrf = made?.csrf ?? (await pc.call('GET', '/auth/me')).csrf;
			await pc.call('POST', '/auth/setup/done', {});
		} else {
			await pc.call('POST', '/auth/login', { name: user, password });
		}
		const line = { url, pluginUrl, user, password, samples: await samples(c, invitePath) };
		writeFileSync(join(tmp, 'run.json'), JSON.stringify(line, null, 2) + '\n');
		return { ...line, stop };
	} catch (e) {
		stop();
		throw e;
	}
}

// Run directly: print the one JSON line and keep the servers up until a signal.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	startThrowawayApp()
		.then((run) => {
			console.log(JSON.stringify({ url: run.url, pluginUrl: run.pluginUrl, user: run.user, password: run.password, samples: run.samples }));
		})
		.catch((e) => {
			console.error(`design-system setup: ${e.message}`);
			process.exit(1);
		});
}
