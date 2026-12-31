// One made-up watching dataset for the whole feature.
// Every mockup of feature 09 imports this file so the same title,
// date and count reads the same on every picture.

export const PERSON = { display_name: 'Maya', username: 'demo.owner', language: '', opens_on: 'home' };

const w500 = (file) => (file ? `https://image.tmdb.org/t/p/w500/${file}` : '');

// kind: 'show' | 'movie'. id is the library title id, 0 when not on the server.
export const TITLES = {
	severance: { id: 5, kind: 'show', tmdb: '800001', name: 'Severance', poster: 'pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg', backdrop: 'ixgFmf1X59PUZam2qbAfskx2gQr.jpg', genres: ['Drama', 'Mystery', 'Sci-Fi & Fantasy'] },
	wednesday: { id: 6, kind: 'show', tmdb: '800002', name: 'Wednesday', poster: '9PFonBhy4cQy7Jz20NpMygczOkv.jpg', backdrop: 'iHSwvRVsRyxpX7FE7GbviaDvgGZ.jpg', genres: ['Sci-Fi & Fantasy', 'Mystery', 'Comedy'] },
	chernobyl: { id: 11, kind: 'show', tmdb: '800003', name: 'Chernobyl', poster: 'hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg', backdrop: '900tHlUYUkp7Ol04XFSoAaEIXcT.jpg', genres: ['Drama'] },
	squid: { id: 22, kind: 'show', tmdb: '800041', name: 'Squid Game', poster: '1QdXdRYfktUSONkl1oD5gc6Be0s.jpg', backdrop: '2meX1nMdScFOoV4370rqHWKmXhY.jpg', genres: ['Action & Adventure', 'Mystery', 'Drama'] },
	dark: { id: 0, kind: 'show', tmdb: '800006', name: 'Dark', poster: 'wiiyc3m6HKaQhFBYeuM7ySCNQsG.jpg', backdrop: '3jDXL4Xvj3AzDOF6UH1xeyHW8MH.jpg', genres: ['Crime', 'Drama', 'Sci-Fi & Fantasy', 'Mystery'] },
	andor: { id: 0, kind: 'show', tmdb: '800007', name: 'Andor', poster: 'khZqmwHQicTYoS7Flreb9EddFZC.jpg', backdrop: 'quCeAmVQHfsdcYkicbxZWVauCVb.jpg', genres: ['Sci-Fi & Fantasy', 'Action & Adventure', 'War & Politics'] },
	lastofus: { id: 0, kind: 'show', tmdb: '800008', name: 'The Last of Us', poster: 'dmo6TYuuJgaYinXBPjrgG9mB5od.jpg', backdrop: 'lY2DhbA7Hy44fAKddr06UrXWWaQ.jpg', genres: ['Drama'] },
	dune: { id: 2, kind: 'movie', tmdb: '900016', name: 'Dune', poster: 'v1tRXZ4JtD2Iv6fjkPvT4GiwslV.jpg', backdrop: 'fAccm71iLrz8MTZ5ite2hgWV7I4.jpg', genres: ['Science Fiction', 'Adventure'] },
	parasite: { id: 9, kind: 'movie', tmdb: '900012', name: 'Parasite', poster: '7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', backdrop: 'hiKmpZMGZsrkA3cdce8a7Dpos1j.jpg', genres: ['Comedy', 'Thriller', 'Drama'] },
	godfather: { id: 15, kind: 'movie', tmdb: '970001', name: 'The Godfather', poster: '3bhkrj58Vtu7enYsRolD1fZdja1.jpg', backdrop: 'tSPT36ZKlP2WVHJLM4cQPLSzv3b.jpg', genres: ['Drama', 'Crime'] },
	shawshank: { id: 16, kind: 'movie', tmdb: '970002', name: 'The Shawshank Redemption', poster: '9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg', backdrop: 'kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg', genres: ['Drama', 'Crime'] },
	se7en: { id: 0, kind: 'movie', tmdb: '900030', name: 'Se7en', poster: '191nKfP0ehp3uIvWqgPbFmI4lv9.jpg', backdrop: 'jwBs4djVIe9Kz3Vu9rsI9aEEKWU.jpg', genres: ['Crime', 'Mystery', 'Thriller'] },
	arrival: { id: 0, kind: 'movie', tmdb: '900004', name: 'Arrival', poster: 'pEzNVQfdzYDzVK0XqxERIw2x2se.jpg', backdrop: '8MUZz7oPXQftFTslZpRP3CVMOoq.jpg', genres: ['Drama', 'Science Fiction', 'Mystery'] },
	interstellar: { id: 1, kind: 'movie', tmdb: '900002', name: 'Interstellar', poster: 'yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg', backdrop: '8sNiAPPYU14PUepFNeSNGUTiHW.jpg', genres: ['Adventure', 'Drama', 'Science Fiction'] },
	toystory: { id: 3, kind: 'movie', tmdb: '900021', name: 'Toy Story', poster: 'uXDfjJbdP4ijW5hWSBrPrlKpxab.jpg', backdrop: '8AqWECiUHnz1Crj69uB9vhiK9Le.jpg', genres: ['Family', 'Comedy', 'Animation', 'Adventure'] },
	forrestgump: { id: 17, kind: 'movie', tmdb: '970003', name: 'Forrest Gump', poster: 'Cw4hIUIAmSYfK9QfaUW5igp9La.jpg', backdrop: '66Kn4XWhkuPkJxOJyPEx4U2CUfN.jpg', genres: ['Comedy', 'Drama', 'Romance'] },
	// The poster is the show's real TMDB path, which the demo server serves like the other posters. The backdrop stays empty.
	onlymurders: { id: 0, kind: 'show', tmdb: '800004', name: 'Only Murders in the Building', poster: '5GLTnUnyGVA2jGFFG9VcWRQGlM8.jpg', backdrop: '', genres: ['Comedy', 'Crime', 'Mystery'] },
	// This show keeps no art, so the no-art picture shows the plain ground.
	pvalley: { id: 0, kind: 'show', tmdb: '800005', name: 'P-Valley', poster: '', backdrop: '', genres: ['Drama', 'Crime'] },
	pulp: { id: 0, kind: 'movie', tmdb: '900003', name: 'Pulp Fiction', poster: 'vQWk5YBFWF4bZaofAbv0tShwBvQ.jpg', backdrop: 'suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg', genres: ['Thriller', 'Crime', 'Comedy'] },
};

// Episode names come from titles.json so the names match the real shows.
export const EPISODES = {
	severance: { 1: ['Good News About Hell', 'Half Loop', 'In Perpetuity', 'The You You Are', 'The Grim Barbarity of Opting Out', 'Hide and Seek', 'Defiant Jazz', 'What’s for Dinner?', 'The We We Are'], 2: ['Hello, Ms. Cobel', 'Goodbye, Mrs. Selvig', 'Who Is Alive?', 'Woe’s Hollow', 'Trojan’s Horse', 'Attila', 'Chikhai Bardo', 'Sweet Vitriol', 'The After Hours', 'And Then, the End'] },
	wednesday: { 1: ['Wednesday’s Child Is Full of Woe', 'Woe Is the Loneliest Number', 'Friend or Woe', 'Woe What a Night', 'You Reap What You Woe', 'Quid Pro Woe', 'If You Don’t Woe Me by Now', 'A Murder of Woes'], 2: ['The Night of the Woe', 'Woe What a Night to Be Woeful', 'Woe Thyself', 'Hyde and Woe Seek', 'Woe Is Me', 'You Woe Belong to Me', 'Woe Unto You', 'Woe Is the Web We Weave'] },
	chernobyl: { 1: ['1:23:45', 'Please Remain Calm', 'Open Wide, O Earth', 'The Happiness of All Mankind', 'Vichnaya Pamyat'] },
	squid: { 1: ['Red Light, Green Light', 'Hell', 'The Man with the Umbrella', 'Stick to the Team', 'A Fair World', 'Gganbu', 'VIPS', 'Front Man', 'One Lucky Day'], 2: ['Bread and Lottery', 'Halloween Party', '001', 'Six Legs', 'One More Game', 'O X', 'Friend or Enemy'], 3: ['The Key and the Knife', 'The Starry Night', 'String', 'Hide and Seek', 'One Last Time', 'Humans Are'] },
	andor: { 1: ['Kassa', 'That Would Be Me', 'Reckoning', 'Aldhani', 'The Axe Forgets', 'The Eye', 'Announcement', 'Narkina 5', 'Nobody’s Listening!', 'One Way Out', 'Daughter of Ferrix', 'Rix Road'] },
	lastofus: { 1: ["When You're Lost in the Darkness", 'Infected', 'Long, Long Time', 'Please Hold My Hand', 'Endure and Survive', 'Kin', 'Left Behind', 'When We Are in Need', 'Look for the Light'] },
	dark: { 1: ['Secrets', 'Lies', 'Past and Present', 'Double Lives', 'Truths', 'Sixty-Nine Minutes', 'Everything Is Connected Now', 'The Time Traveler', 'All Is Lost', 'The Beginning and the End'] },
	onlymurders: { 1: ['True Crime', 'Who Is Tim Kono?', 'How Well Do You Know Your Neighbors?', 'The Sting', 'Twist', 'To Protect and Serve', 'The Boy from 6B', 'Fan Fiction', 'Double Time', 'Open and Shut'] },
};

// [date, title key, season, episode]. Season and episode are 0 for a movie.
export const PLAYS = [
	// October 2026
	['2026-10-03', 'wednesday', 1, 6], ['2026-10-03', 'wednesday', 1, 7],
	['2026-10-05', 'severance', 1, 7], ['2026-10-05', 'severance', 1, 8],
	['2026-10-10', 'wednesday', 1, 8], ['2026-10-10', 'squid', 1, 1], ['2026-10-10', 'squid', 1, 2],
	['2026-10-11', 'andor', 1, 1],
	['2026-10-14', 'squid', 1, 3], ['2026-10-14', 'squid', 1, 4], ['2026-10-14', 'squid', 1, 5], ['2026-10-14', 'squid', 1, 6],
	['2026-10-14', 'andor', 1, 2], ['2026-10-14', 'lastofus', 1, 1], ['2026-10-14', 'dark', 1, 1], ['2026-10-14', 'wednesday', 2, 7], ['2026-10-14', 'arrival', 0, 0],
	['2026-10-17', 'interstellar', 0, 0],
	['2026-10-18', 'dark', 1, 2],
	['2026-10-20', 'squid', 1, 7], ['2026-10-20', 'squid', 1, 8], ['2026-10-20', 'squid', 1, 9],
	['2026-10-24', 'toystory', 0, 0],
	['2026-10-25', 'severance', 1, 9], ['2026-10-25', 'andor', 1, 3],
	['2026-10-27', 'wednesday', 2, 8], ['2026-10-27', 'lastofus', 1, 2],
	['2026-10-29', 'andor', 1, 4], ['2026-10-29', 'andor', 1, 5],
	['2026-10-31', 'forrestgump', 0, 0],
	// November 2026. The day counts stay as the month screen shows them.
	['2026-11-01', 'chernobyl', 1, 1], ['2026-11-01', 'chernobyl', 1, 2],
	['2026-11-05', 'dark', 1, 1], ['2026-11-05', 'dark', 1, 2],
	['2026-11-07', 'pulp', 0, 0],
	['2026-11-08', 'andor', 1, 1],
	['2026-11-12', 'onlymurders', 1, 1], ['2026-11-12', 'onlymurders', 1, 2],
	['2026-11-14', 'pulp', 0, 0],
	['2026-11-15', 'chernobyl', 1, 3], ['2026-11-15', 'chernobyl', 1, 4], ['2026-11-15', 'chernobyl', 1, 5],
	['2026-11-19', 'onlymurders', 1, 3], ['2026-11-19', 'onlymurders', 1, 4],
	['2026-11-21', 'pulp', 0, 0],
	['2026-11-22', 'dark', 1, 3], ['2026-11-22', 'dark', 1, 4], ['2026-11-22', 'onlymurders', 1, 5], ['2026-11-22', 'andor', 1, 2], ['2026-11-22', 'andor', 1, 3], ['2026-11-22', 'andor', 1, 4],
	['2026-11-26', 'dark', 1, 5], ['2026-11-26', 'andor', 1, 5],
	['2026-11-29', 'chernobyl', 1, 1],
	// December 2026
	['2026-12-01', 'severance', 2, 1], ['2026-12-01', 'severance', 2, 2],
	['2026-12-02', 'dune', 0, 0],
	['2026-12-05', 'wednesday', 2, 1], ['2026-12-05', 'wednesday', 2, 2], ['2026-12-05', 'wednesday', 2, 3],
	['2026-12-08', 'severance', 2, 3], ['2026-12-08', 'severance', 2, 4],
	['2026-12-11', 'parasite', 0, 0],
	['2026-12-13', 'severance', 2, 5], ['2026-12-13', 'severance', 2, 6],
	['2026-12-16', 'chernobyl', 1, 5], ['2026-12-16', 'wednesday', 2, 4],
	['2026-12-19', 'severance', 2, 7], ['2026-12-19', 'severance', 2, 8], ['2026-12-19', 'wednesday', 2, 5], ['2026-12-19', 'squid', 2, 1],
	['2026-12-28', 'severance', 2, 9], ['2026-12-28', 'wednesday', 2, 6],
	// January 2027
	['2027-01-01', 'severance', 2, 10], ['2027-01-01', 'squid', 2, 2],
];

// Aggregates for months without a detailed play list: episodes, movies, top show key and top genre.
// The detailed months above are counted from PLAYS and must equal these numbers.
export const MONTHS = {
	'2026-01': { episodes: 15, movies: 3, top: 'severance' },
	'2026-02': { episodes: 14, movies: 2, top: 'wednesday' },
	'2026-03': { episodes: 14, movies: 4, top: 'chernobyl' },
	'2026-04': { episodes: 15, movies: 3, top: 'squid' },
	'2026-05': { episodes: 15, movies: 2, top: 'pvalley', genre: 'Drama' },
	'2026-06': { episodes: 16, movies: 3, top: 'wednesday' },
	'2026-07': { episodes: 14, movies: 2, top: 'chernobyl' },
	'2026-08': { episodes: 14, movies: 3, top: 'onlymurders', genre: 'Comedy' },
	'2026-09': { episodes: 13, movies: 3, top: 'severance' },
	'2026-10': { episodes: 26, movies: 4, top: 'squid' },
	'2026-11': { episodes: 21, movies: 3, top: 'chernobyl' },
	'2026-12': { episodes: 17, movies: 2, top: 'severance' },
	'2027-01': { episodes: 2, movies: 0, top: 'severance' },
};

// Months with a detailed play list above. The others spread their aggregate.
const DETAILED = ['2026-10', '2026-11', '2026-12', '2027-01'];

// September 2026 is the stored month: its plays were erased, only totals are kept.
export const STORED_MONTH = '2026-09';
export const STORED = {
	watch_ms: 32400000,
	about_hours: 9,
	busiest_day: { date: '2026-09-12', plays: 5 },
	top_genre: 'Drama',
};

// Watch time per detailed month in ms, chosen to give whole hours.
export const WATCH_MS = {
	'2026-10': 100800000, // 28 h
	'2026-11': 82800000, // 23 h
	'2026-12': 64800000, // 18 h
	'2027-01': 7200000, // 2 h
};

const KID_BLOCKED = new Set(['squid', 'dark', 'onlymurders']); // Shows a Kid account must not see

const poster = (t) => (t ? w500(t.poster) : '');
const backdrop = (t) => (t ? w500(t.backdrop) : '');

function playsFor(month, kid) {
	return PLAYS.filter(([date, key]) => date.startsWith(month) && !(kid && KID_BLOCKED.has(key)));
}

function titleEntry(key, plays) {
	const t = TITLES[key];
	return {
		kind: t.kind,
		tmdb_id: t.tmdb,
		ref: t.tmdb,
		title_id: t.id,
		title: t.name,
		poster: poster(t),
		plays,
	};
}

function topShow(plays) {
	const byTitle = new Map();
	for (const [, key] of plays) {
		const t = TITLES[key];
		if (t.kind !== 'show') continue;
		const cur = byTitle.get(key) ?? { key, name: t.name, plays: 0 };
		cur.plays += 1;
		byTitle.set(key, cur);
	}
	const list = [...byTitle.values()].sort((a, b) => b.plays - a.plays || a.name.localeCompare(b.name));
	if (!list.length) return null;
	const top = list[0];
	const t = TITLES[top.key];
	return { ...titleEntry(top.key, top.plays), backdrop: backdrop(t) };
}

function topGenre(plays) {
	const counts = new Map();
	for (const [, key] of plays) {
		for (const g of TITLES[key].genres) counts.set(g, (counts.get(g) ?? 0) + 1);
	}
	const list = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
	return list.length ? list[0][0] : '';
}

function busiestDay(plays) {
	const counts = new Map();
	for (const [date] of plays) counts.set(date, (counts.get(date) ?? 0) + 1);
	const list = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
	return list.length ? { date: list[0][0], plays: list[0][1] } : null;
}

// Spread the aggregate of a month without detail over its days, for pictures
// that open such a month. Deterministic so every run draws the same grid.
function syntheticPlays(month, agg) {
	const [y, m] = month.split('-').map(Number);
	const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
	const out = [];
	const shows = ['severance', 'wednesday', 'chernobyl'];
	const movies = ['dune', 'parasite', 'godfather'];
	let ep = agg.episodes;
	let mov = agg.movies;
	let i = 0;
	while (ep > 0 || mov > 0) {
		const day = 1 + ((i * 5) % dim);
		const date = `${month}-${String(day).padStart(2, '0')}`;
		if (mov > 0 && i % 4 === 3) {
			out.push([date, movies[i % movies.length], 0, 0]);
			mov -= 1;
		} else if (ep > 0) {
			out.push([date, shows[i % shows.length], 1, ((i % 8) + 1)]);
			ep -= 1;
		}
		i += 1;
	}
	return out;
}

// The answer of GET /api/v1/my/month?month=YYYY-MM.
export function monthAnswer(month, opts = {}) {
	const kid = !!opts.kid;
	const agg = MONTHS[month];
	if (opts.empty || !agg) {
		return { month, timezone: 'UTC', history_enabled: opts.historyOff ? false : true, exact_days: opts.approx ? false : true, source: 'plays', days: [], totals: { plays: 0, episodes: 0, movies: 0, watch_ms: 0, estimated: false }, summary: null };
	}
	if (month === STORED_MONTH && !kid && opts.stored !== false) {
		const t = TITLES[agg.top];
		return {
			month,
			timezone: 'UTC',
			history_enabled: true,
			exact_days: true,
			source: 'stored',
			days: [],
			totals: { plays: agg.episodes + agg.movies, episodes: agg.episodes, movies: agg.movies, watch_ms: STORED.watch_ms, estimated: true },
			summary: {
				episodes: agg.episodes,
				movies: agg.movies,
				watch_ms: STORED.watch_ms,
				about_hours: STORED.about_hours,
				top_show: { ...titleEntry(agg.top, agg.episodes), backdrop: backdrop(t) },
				busiest_day: STORED.busiest_day,
				top_genre: STORED.top_genre,
			},
		};
	}
	if (month === STORED_MONTH) {
		// A limited view never reads the stored row, and the live plays are gone.
		return { month, timezone: 'UTC', history_enabled: true, exact_days: true, source: 'plays', days: [], totals: { plays: 0, episodes: 0, movies: 0, watch_ms: 0, estimated: false }, summary: null };
	}
	let plays = playsFor(month, kid);
	if (!plays.length && !DETAILED.includes(month)) plays = syntheticPlays(month, agg);
	const byDay = new Map();
	for (const [date, key, season, episode] of plays) {
		const cur = byDay.get(date) ?? { date, plays: 0, episodes: 0, movies: 0 };
		cur.plays += 1;
		if (TITLES[key].kind === 'movie') cur.movies += 1;
		else cur.episodes += 1;
		byDay.set(date, cur);
	}
	const dayList = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
	const episodes = plays.filter(([, key]) => TITLES[key].kind === 'show').length;
	const movies = plays.length - episodes;
	// A Kid sees fewer plays, so the estimated watch time scales with what is left.
	const baseMs = WATCH_MS[month] ?? 3600000 * (episodes + movies);
	const all = playsFor(month, false).length;
	const watch_ms = kid && all > 0 ? Math.round((baseMs * plays.length) / all) : baseMs;
	const perDay = Math.round(watch_ms / Math.max(dayList.length, 1));
	const days = dayList.map((d) => ({ ...d, watch_ms: perDay, estimated: true }));
	const t = TITLES[agg.top];
	const detailed = DETAILED.includes(month);
	// A limited view never names a title above its cap, so its top show comes
	// from the plays it may see, not from the month's aggregate.
	const top = detailed || kid ? topShow(plays) : { ...titleEntry(agg.top, Math.max(agg.episodes, 1)), backdrop: backdrop(t) };
	if (top && opts.topNotOnServer) top.title_id = 0;
	return {
		month,
		timezone: 'UTC',
		history_enabled: opts.historyOff ? false : true,
		exact_days: opts.approx ? false : true,
		source: 'plays',
		days,
		totals: { plays: plays.length, episodes, movies, watch_ms, estimated: true },
		summary: {
			episodes,
			movies,
			watch_ms,
			about_hours: Math.floor((watch_ms + 1800000) / 3600000),
			top_show: top,
			busiest_day: detailed ? busiestDay(plays) : { date: `${month}-12`, plays: 5 },
			top_genre: detailed ? (opts.noGenre ? '' : topGenre(plays)) : (agg.genre ?? 'Drama'),
		},
	};
}

// The answer of GET /api/v1/my/month/day?date=YYYY-MM-DD.
export function dayAnswer(date, opts = {}) {
	const month = date.slice(0, 7);
	if (month === STORED_MONTH) {
		return { date, timezone: 'UTC', history_enabled: true, exact_days: true, total: 0, titles: [], more_titles: 0 };
	}
	const kid = !!opts.kid;
	const plays = playsFor(month, kid).filter(([d]) => d === date);
	const byTitle = new Map();
	for (const [, key, season, episode] of plays) {
		const cur = byTitle.get(key) ?? { key, items: [] };
		cur.items.push({ season, episode, episode_name: TITLES[key].kind === 'movie' ? '' : EPISODES[key]?.[season]?.[episode - 1] ?? '', watched_at: `${date}T20:00:00Z` });
		byTitle.set(key, cur);
	}
	const titles = [...byTitle.values()]
		.sort((a, b) => TITLES[a.key].name.localeCompare(TITLES[b.key].name))
		.map(({ key, items }) => ({
			...titleEntry(key, items.length),
			items,
			more_items: 0,
		}));
	return {
		date,
		timezone: 'UTC',
		history_enabled: opts.historyOff ? false : true,
		exact_days: opts.approx ? false : true,
		total: plays.length,
		titles,
		more_titles: 0,
	};
}

// The answer of GET /api/v1/my/wrapped. Finished months newest first, then years.
// The running month is no month card, but its plays count toward its year.
export function wrappedAnswer(todayMonth = '2026-12', opts = {}) {
	const months = Object.keys(MONTHS)
		.filter((m) => m < todayMonth)
		.sort()
		.reverse()
		.map((m) => {
			const a = monthAnswer(m, opts);
			return { month: m, episodes: a.totals.episodes, movies: a.totals.movies, backdrop: a.summary?.top_show?.backdrop ?? '' };
		})
		.filter((m) => m.episodes + m.movies > 0);
	const years = [];
	const yearKeys = [...new Set(Object.keys(MONTHS).filter((m) => m <= todayMonth).map((m) => m.slice(0, 4)))].sort().reverse();
	for (const y of yearKeys) {
		let episodes = 0;
		let movies = 0;
		let art = '';
		for (const m of Object.keys(MONTHS).filter((k) => k.startsWith(y) && k <= todayMonth)) {
			const a = monthAnswer(m, opts);
			if (a.totals.plays === 0) continue;
			episodes += a.totals.episodes;
			movies += a.totals.movies;
			if (!art && a.summary?.top_show?.backdrop) art = a.summary.top_show.backdrop;
		}
		if (episodes + movies === 0) continue;
		years.push({ year: Number(y), episodes, movies, backdrop: art, ready: y < todayMonth.slice(0, 4) });
	}
	return { months, years };
}

// The answer of GET /api/v1/my/wrapped/2026. The year sums its months: the
// detailed months give their lists, the others their spread, and the stored
// month gives only its kept totals, because its plays were erased.
export function yearAnswer(year = 2026) {
	const plays = [];
	let watch_ms = 0;
	let episodes = 0;
	let movies = 0;
	for (const m of Object.keys(MONTHS).filter((k) => k.startsWith(String(year)))) {
		const a = monthAnswer(m);
		episodes += a.totals.episodes;
		movies += a.totals.movies;
		watch_ms += a.totals.watch_ms;
		if (a.source === 'stored') continue;
		plays.push(...(DETAILED.includes(m) ? playsFor(m, false) : syntheticPlays(m, MONTHS[m])));
	}
	return {
		year,
		totals: { plays: episodes + movies, episodes, movies, watch_ms, estimated: true },
		summary: {
			episodes,
			movies,
			watch_ms,
			about_hours: Math.floor((watch_ms + 1800000) / 3600000),
			top_show: topShow(plays),
			busiest_day: busiestDay(plays),
			top_genre: topGenre(plays),
		},
	};
}

export function profileAnswer() {
	return { ...PERSON };
}

// The shape of the profile settings route of feature 013, with the activity flag.
export function settingsAnswer(activity) {
	return { favourites: true, shared_lists: true, totals: false, activity, scores: false, cover: null };
}

export const TILE_COUNTS = { lists: 3, still: 31, ratings: 142 };

// The answer of GET /api/v1/my/lists. Own personal lists and the Watchlist.
export function listsAnswer() {
	const own = (id, name, by_name, sort) => ({ id, name, kind: 'personal', owner_id: 0, by_name, shared: false, sort, cover_kind: '', cover_tmdb_id: '' });
	return {
		lists: [
			own(1, 'Weekend films', 'weekend-films', 0),
			own(2, 'Documentaries', 'documentaries', 1),
			own(3, 'With Milo', 'with-milo', 2),
			{ id: 4, name: 'Watchlist', kind: 'watchlist', owner_id: 0, by_name: 'watchlist', shared: false, sort: 3, cover_kind: '', cover_tmdb_id: '' },
		],
	};
}

// The answer of GET /api/v1/my/ratings/still?limit=1.
export function stillAnswer() {
	return {
		enabled: true,
		linked: true,
		items: [{ kind: 'movie', tmdb_id: TITLES.dune.tmdb, name: TITLES.dune.name, poster: poster(TITLES.dune) }],
		total: TILE_COUNTS.still,
		complete: true,
	};
}

// The answer of GET /api/v1/my/ratings?limit=1. The count is the total, not the rows.
export function ratingsAnswer() {
	return {
		total: TILE_COUNTS.ratings,
		ratings: [{ kind: 'show', tmdb_id: TITLES.severance.tmdb, season: 0, score: 9, note: '', name: TITLES.severance.name, poster: poster(TITLES.severance) }],
	};
}
