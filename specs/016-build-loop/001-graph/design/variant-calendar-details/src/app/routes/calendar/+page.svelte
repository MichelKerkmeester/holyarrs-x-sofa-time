<script lang="ts">
	import { t, appLocale, pluralOr, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { createCalendarScroll, type CalendarAnswer } from '#lib/discover/index.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import { setFollow } from '#lib/ui/follow.ts';
	import { rebaseBar, ComingSoon, MiniMonth, CalListRows, CalMonth, calendarCounts, monthAgenda, DEFAULT_LOOK, type CaptionLook, byDay, entryKey, saveMonthHidden, shows, weekStart, addDays, entryDay, weekRange, rangeChunks, titlesFromAddress, missingToSearch, searchBody, oneMovieDate, movieFactsFromEntries, followsOk, withFollow, readFollows, saveFollows, startFollows, type Follows, type MovieFacts, ymd, readView, saveView, startView, type CalendarView, type TitlesShown, MovieDatePick, nameMovieDate, startMovieDate, type MovieDate, itemDot, canManageCalendar, calendarProgress } from '#lib/discover/index.ts';
	import CalWindow from '#lib/discover/CalWindow.svelte';
	import Details from '#lib/variants/calendar-details/Details.svelte';
	import { variantKey } from '#lib/variants/calendar-details/pick.ts';
	import type { CalGroup } from '#lib/discover/calendar-groups.ts';
	import { partOff, partOn } from '#lib/mediafiles/index.ts';
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import { to } from '#lib/core/paths.ts';
	import { api, message } from '#lib/core/api.ts';
	import { live } from '#lib/core/live.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { views as savedViews } from '#lib/core/views.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { popIn, popOut } from '#lib/core/transitions.ts';
	import type { CalendarEntry } from '#lib/core/types.ts';

	const now = new Date();
	// ?month=October 2026 opens on that month, so a link to a month can be shared.
	const asked = /^(\d{4})-(\d{2})$/.exec(page.url.searchParams.get('month') ?? '');
	const askedMonth = asked && Number(asked[2]) >= 1 && Number(asked[2]) <= 12 ? new Date(Number(asked[1]), Number(asked[2]) - 1, 1) : null;
	// Cards (big pictures, day by day) or List (compact rows): ?view=cards|list, kept for the session and on the account. Old layout links (?view=2&span=...) land on Cards.
	let view = $state<CalendarView>(startView(page.url.searchParams.get('view'), readView()));
	// The days shown run from `start` (a year back, or the first of a linked month) to the day before `end`. Six more weeks load as the end comes near. Both stop a year from today.
	const today0 = addDays(now, 0);
	const REACH = 6;
	const earliest = addDays(today0, -365);
	const latest = addDays(today0, 366);
	// The whole past year loads with the first answer (one quick ask), and the page opens at today with that year above it, so scrolling up glides like scrolling down and nothing is ever slipped in above the person. A linked month starts at that month.
	let start = $state(askedMonth ?? earliest);
	let toTodayOnce = !askedMonth;
	// False until the page has been put on today (or on the linked month). Until then nothing may read the scroll position as the day in view: the rows at the top are a year back.
	let placed = !!askedMonth;
	let end = $state(addDays(askedMonth ?? today0, 7 * REACH));
	let entries = $state<CalendarEntry[]>([]);
	let libraryEmpty = $state(false);
	let loaded = $state(false);
	let fetching = $state(false);
	let error = $state('');
	// One menu ties the calendar to Follow: what you follow (asking for a title follows it), what anyone on this server follows, or every date in the Library. Picked once the first dates say how many titles you follow and how many people use the server.
	let follows = $state<Follows>(readFollows() ?? 'mine');
	let followsSet = false;
	let personal = $state(false); // the personal view (set per person in Settings): the server sends only their own titles
	let myFollows = $state(0);
	let people = $state(1);
	// Each movie's dates and copies.
	let movies = $state(new Map<number, MovieFacts>());
	// ?titles=shows opens the calendar on one kind of title.
	const askedTitles = page.url.searchParams.get('titles');
	let which = $state<TitlesShown>(titlesFromAddress(askedTitles));

	// Which of a movie's dates shows (?date=cinema|digital|physical), kept for the session and on the account.
	let movieDate = $state<MovieDate>(startMovieDate(page.url.searchParams.get('date')));

	// The two caption lines under every card and row (?movie=1-6, ?music=1-5, ?channels=all|known).
	let look = $state<CaptionLook>({ ...DEFAULT_LOOK, region: 'global' });

	// Music turned off while picked falls back to All.
	$effect(() => {
		if (which === 'music' && partOff('music')) which = 'all';
	});
	const firstDay = $derived(ymd(start));
	const lastDay = $derived(ymd(end));
	// The query asks a day either side (an episode's local day can differ from the day it is stored under); those extra days never show as days of their own. A movie shows one date: the one picked.
	const pool = $derived(oneMovieDate(entries, movies, movieDate));
	const todayKey = ymd(now);
	const filterOk = (e: CalendarEntry) => followsOk(e, follows);
	const picked = (e: CalendarEntry) => shows(e, which) && filterOk(e);
	// The days in view for the type picked, before the filters (what the counts count).
	const base = $derived(pool.filter((e) => entryDay(e) >= firstDay && entryDay(e) < lastDay && shows(e, which)));
	const shown = $derived(base.filter(filterOk));
	const filteredOut = $derived(shown.length === 0 && base.length > 0);
	// Dates from today on under the other filters, for the empty page's one line (said once the year has loaded).
	const soonCount = $derived(base.filter((e) => entryDay(e) >= todayKey).length);
	const agenda = $derived(byDay(shown));
	// Every week up to a year ahead is in and none of the days shown is today or later: the end of the list says so.
	const nothingAhead = $derived(!fetching && end >= latest && shown.length > 0 && !shown.some((e) => entryDay(e) >= todayKey));
	const range = $derived({ from: ymd(addDays(start, -1)), to: ymd(addDays(end, 1)) });
	const rangeName = $derived(
		`${start.toLocaleDateString(appLocale(), { day: 'numeric', month: 'short' })} – ${new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1).toLocaleDateString(appLocale(), { day: 'numeric', month: 'short', year: 'numeric' })}`
	);
	// The heading names the week in view (the day at the top of the page), not every day loaded.
	const viewWeek = $derived.by(() => {
		const s = weekStart(active ? new Date(active + 'T00:00:00') : (askedMonth ?? now));
		const e = addDays(s, 6);
		// One short range everywhere ("Nov 24 – 30"); the year only when it is not this year.
		return { from: ymd(s), long: weekRange(s, e, appLocale(), now) };
	});
	// One press searches every date in the week in view that has aired and is still missing, as the old apps' calendar does.
	const weekEnd = $derived(ymd(addDays(new Date(viewWeek.from + 'T00:00:00'), 7)));
	const missingInWeek = $derived(missingToSearch(shown.filter((e) => entryDay(e) >= viewWeek.from && entryDay(e) < weekEnd), todayKey));
	const canManage = $derived(canManageCalendar());
	let searchingMissing = $state(false);
	async function searchMissing() {
		const list = missingInWeek;
		searchingMissing = true;
		try {
			const r = await Promise.allSettled(list.map((e) => api.post(`/titles/${e.title_id}/search`, searchBody(e))));
			const bad = r.find((x): x is PromiseRejectedResult => x.status === 'rejected');
			if (bad) toasts.push(t('discover.calWindow.couldntSearch'), 'fail', { body: message(bad.reason) });
			else toasts.push(t('discover.calendar.searchingMissing', { n: list.length.toLocaleString(appLocale()) }), 'info');
		} finally {
			searchingMissing = false;
		}
	}

	// The small month starts on the first week's month, pages on its own, and follows the day in view. It is anchored to today (or the linked month), never to the year back where loading starts.
	let pickYear = $state((askedMonth ?? now).getFullYear());
	let pickMonth = $state((askedMonth ?? now).getMonth());
	let active = $state<string | null>(null);
	let sheetOpen = $state(false);
	let filtersOpen = $state(false);

	// The month grid's own numbers: the agenda of the next 3 weeks and the count of what downloads by itself and what waits.
	const monthDays = $derived(view === 'month' ? monthAgenda(shown, todayKey) : []);
	const counts = $derived(calendarCounts(shown, todayKey));
	// The count bar hides while the days from today to today plus 20 are not all loaded, so it never shows a partial number.
	const countWindowLoaded = $derived(firstDay <= todayKey && lastDay > ymd(addDays(now, 20)));
	const countBar = $derived(view !== 'month' && counts.byItself + counts.waits > 0 && countWindowLoaded);
	const monthName = $derived(new Date(pickYear, pickMonth, 1).toLocaleDateString(appLocale(), { month: 'long', year: 'numeric' }));
	// The month arrows stop at the months the page may load.
	const canPrevMonth = $derived(pickYear > earliest.getFullYear() || (pickYear === earliest.getFullYear() && pickMonth > earliest.getMonth()));
	const canNextMonth = $derived(pickYear < latest.getFullYear() || (pickYear === latest.getFullYear() && pickMonth < latest.getMonth()));
	// The grid's picks: a title opens the same details window, a crowded day opens a sheet with its rows.
	let monthSel = $state<CalGroup | null>(null);
	let monthOpen = $state(false);
	// The address asks for one of the five forms: ?variant=A to E puts it in the month grid's window too.
	const vk = $derived(variantKey());
	let daySheetDay = $state<string | null>(null);
	let daySheetOpen = $state(false);
	const daySheetDays = $derived(daySheetDay ? byDay(shown.filter((e) => entryDay(e) === daySheetDay)) : []);
	const sheetFmt = $derived({ weekday: new Intl.DateTimeFormat(appLocale(), { weekday: 'long' }), full: new Intl.DateTimeFormat(appLocale(), { day: 'numeric', month: 'short', year: 'numeric' }) });
	const daySheetTitle = $derived.by(() => {
		if (!daySheetDay) return '';
		const at = new Date(daySheetDay + 'T00:00:00');
		const n = Math.round((at.getTime() - new Date(todayKey + 'T00:00:00').getTime()) / 86400000);
		const word = n === 0 ? t('discover.calendarGroups.today') : n === 1 ? t('discover.calendarGroups.tomorrow') : sheetFmt.weekday.format(at);
		return `${word}, ${sheetFmt.full.format(at)}`;
	});
	function pickMonthGroup(g: CalGroup) {
		monthSel = g;
		monthOpen = true;
	}
	function pickMonthDay(day: string) {
		daySheetDay = day;
		daySheetOpen = true;
	}

	const followsWords = $derived<Record<Follows, { label: string; text: string }>>({
		mine: { label: t('discover.calendar.myFollows'), text: t('discover.calendar.myFollowsText') },
		everyone: { label: t('discover.calendar.everyoneFollows'), text: t('discover.calendar.everyoneFollowsText') },
		library: personal ? { label: t('mediafiles.myStuff'), text: t('discover.calendar.personalText') } : { label: t('discover.calendar.wholeLibrary'), text: t('discover.calendar.wholeLibraryText') },
		kept: { label: t('discover.titleLibrary.keptUpToDate'), text: t('discover.calendar.keptText') }
	});
	// Everyone's follows only means something with more than one person on the server.
	const followsChoices = $derived<Follows[]>(personal ? ['library'] : people > 1 ? ['mine', 'everyone', 'library', 'kept'] : ['mine', 'library', 'kept']);
	const followsIcon = $derived(follows === 'kept' ? 'check' : follows === 'library' && !personal ? 'bell' : 'bellOn');
	// How many dates each choice shows in the days loaded (for the type picked).
	const followsCount = $derived({
		mine: base.filter((e) => followsOk(e, 'mine')).length,
		everyone: base.filter((e) => followsOk(e, 'everyone')).length,
		library: base.length,
		kept: base.filter((e) => followsOk(e, 'kept')).length
	});
	function pickFollows(f: Follows) {
		if (f !== follows) keepDay();
		follows = f;
		saveFollows(f);
		savedViews.set('calendar.follows', f);
	}
	const clearFilters = () => pickFollows('library');
	// A filter change keeps the date in view. The day at the top is noted, and after the list changes that day (or the next one with something on it, else the last before it) goes back under the bars. The page never jumps to today.
	function keepDay() {
		const line = narrow ? 112 : 136;
		const rows = [...document.querySelectorAll<HTMLElement>('.cal-main [data-day]')];
		// Near the top (a closed card may have left the page there) the day in view is the one the heading names, else today; never the first row loaded, which is a year back.
		let was = window.scrollY < 4 || !placed ? (active ?? todayKey) : rows.find((x) => x.getBoundingClientRect().bottom > line + 8)?.dataset.day;
		if (!was) return;
		// The row standing in for today (today has nothing on it) means today: the new list may have today.
		if (was > todayKey && was === scroller.todayRow()?.dataset.day && firstDay <= todayKey) was = todayKey;
		const main = document.querySelector<HTMLElement>('.cal-main');
		if (main) main.style.minHeight = `${main.offsetHeight}px`;
		void tick().then(() => landOn(was, line, () => {
			if (main) main.style.minHeight = '';
		}));
	}
	// Puts the row for this full date (YYYY-MM-DD, or the next one after it) at `at` px from the top, and keeps putting it back for a few frames while the new rows settle and grow.
	function landOn(day: string, at: number, done?: () => void) {
		let frames = 0;
		let still = 0;
		const step = () => {
			const views = document.querySelectorAll<HTMLElement>('.cal-main .view-in');
			const scope = views[views.length - 1] ?? document;
			const rows = [...scope.querySelectorAll<HTMLElement>('[data-day]')];
			const row = rows.find((x) => (x.dataset.day ?? '') >= day) ?? rows.at(-1);
			if (row) {
				const off = row.getBoundingClientRect().top - at;
				if (Math.abs(off) > 1) {
					window.scrollTo({ top: window.scrollY + off, behavior: 'instant' });
					still = 0;
				} else still++;
			}
			if ((views.length > 1 || still < 4) && frames++ < 60) return void requestAnimationFrame(step);
			rebaseBar();
			done?.();
			scroller.follow();
			scroller.checkToday();
		};
		step();
	}
	// Following nothing yet: the calendar opens on the Whole Library with one line saying how to follow.
	const followNothing = $derived(loaded && myFollows === 0 && follows === 'library');
	// The slim bar shows once the controls above have scrolled away, and stays.
	let headEnd = $state<HTMLElement>();
	let pastHead = $state(false);
	let narrow = $state(false);
	// The small month beside the days can be hidden (wide screens; phones use the sheet), kept in this browser.
	// The small month starts closed, as the concept pictures show the days at full width; the button in the second row opens it.
	let monthHidden = $state(true);
	function flipMonth() {
		monthHidden = !monthHidden;
		saveMonthHidden(monthHidden);
	}
	const barOn = $derived(pastHead);
	// Today's button only shows (in red) once today has left the screen.
	let away = $state(false);

	let asks = 0;
	async function load(_news = false) {
		const n = ++asks;
		fetching = true;
		try {
			const r = range;
			// The server takes up to a year per query; a longer stretch is asked in pieces.
			const parts = await Promise.all(rangeChunks(r.from, r.to).map((c) => api.get<CalendarAnswer>(`/calendar?from=${c.from}&to=${c.to}`)));
			if (n !== asks) return;
			const seen = new Set<string>();
			entries = parts.flatMap((c) => c.dates ?? []).filter((e) => !seen.has(entryKey(e)) && !!seen.add(entryKey(e)));
			movies = movieFactsFromEntries(entries);
			if (parts[0]) {
				myFollows = parts[0].my_follows ?? 0;
				people = parts[0].people ?? 1; personal = !!parts[0].personal;
				if (!followsSet) {
					followsSet = true; follows = startFollows(readFollows(), myFollows, people);
				}
				if (personal) follows = 'library';
			}
			libraryEmpty = !!parts[0]?.library_empty;
			error = '';
			// The percentage of a getting date comes from the downloads HolyArrs lists; read them only while one shows.
			if (shown.some((e) => itemDot(e, todayKey) === 'getting')) void calendarProgress.load();
			await tick();
			scroller.holdPlace();
			if (scroller.goTo) {
				const day = scroller.goTo;
				scroller.goTo = null;
				void scroller.pickDay(day);
			}
		} catch (e) {
			if (n !== asks) return;
			error = message(e);
			scroller.goTo = null;
			scroller.stepAgain = null;
		} finally {
			loaded = true;
			if (n === asks) {
				fetching = false;
				// A step that waited for this load runs once the rows are drawn.
				if (scroller.stepAgain && !error) {
					const s = scroller.stepAgain;
					scroller.stepAgain = null;
					void tick().then(() => scroller.go(s.n, s.from, s.far));
				}
				// The rows draw once loaded is set; then the page goes to today, below the bars.
				if (toTodayOnce && !error) {
					// One go: with nothing on or after today the page opens at the end of the list.
					toTodayOnce = false;
					// Wait while an old view is still fading out (Cards or List clicked during the load).
					let tries = 0;
					const place = () => {
						if (document.querySelectorAll('.cal-main .view-in').length > 1 && tries++ < 40) return void requestAnimationFrame(place);
						scroller.atToday();
						placed = true;
						scroller.follow();
						scroller.checkToday();
					};
					void tick().then(place);
				}
			}
		}
	}

	const scrollerCtx = {
		get start() { return start; },
		set start(v) { start = v; },
		get end() { return end; },
		set end(v) { end = v; },
		get REACH() { return REACH; },
		get pickYear() { return pickYear; },
		set pickYear(v) { pickYear = v; },
		get pickMonth() { return pickMonth; },
		set pickMonth(v) { pickMonth = v; },
		get which() { return which; },
		get movieDate() { return movieDate; },
		get movies() { return movies; },
		get active() { return active; },
		set active(v) { active = v; },
		get placed() { return placed; },
		set placed(v) { placed = v; },
		get askedMonth() { return askedMonth; },
		get now() { return now; },
		get earliest() { return earliest; },
		get firstDay() { return firstDay; },
		get latest() { return latest; },
		get fetching() { return fetching; },
		landOn,
		get todayKey() { return todayKey; },
		get narrow() { return narrow; },
		get toTodayOnce() { return toTodayOnce; },
		set toTodayOnce(v) { toTodayOnce = v; },
		get today0() { return today0; },
		get range() { return range; },
		load,
		get lastDay() { return lastDay; },
		get shown() { return shown; },
		picked,
		get sheetOpen() { return sheetOpen; },
		set sheetOpen(v) { sheetOpen = v; },
		get loaded() { return loaded; },
		get away() { return away; },
		set away(v) { away = v; },
		get headEnd() { return headEnd; },
		get pastHead() { return pastHead; },
		set pastHead(v) { pastHead = v; },
		get view() { return view; },
		set view(v) { view = v; },
		get filteredOut() { return filteredOut; },
	};
	const scroller = createCalendarScroll(scrollerCtx);

	// Follow or stop following a title from its row. The dates stay loaded; only who follows changes, so the row updates in place (in My follows it leaves the list).
	let flipping = $state<number | null>(null);
	async function flipFollow(e: CalendarEntry, on: boolean) {
		if (flipping !== null) return;
		flipping = e.title_id;
		const same = (x: CalendarEntry) => (e.title_id ? x.title_id === e.title_id : !x.title_id && x.tmdb === e.tmdb);
		try {
			const now = await setFollow(api, e.title_id ? e.title_id : { tmdb: e.tmdb ?? '', kind: 'show' }, on);
			const me = { name: session.s.name, avatar: session.s.avatar };
			const upd = (x: CalendarEntry) => (same(x) ? withFollow(x, now, me) : x);
			const was = entries.some((x) => same(x) && !!x.following);
			entries = entries.map(upd);
			scroller.monthDates = scroller.monthDates.map(upd);
			if (now !== was) myFollows = Math.max(0, myFollows + (now ? 1 : -1));
			toasts.push(now ? t('discover.calendar.followed', { name: e.name }) : t('discover.calendar.unfollowed', { name: e.name }), 'ok', now ? { body: t('discover.calendar.datesAdded') } : {});
		} catch (err) {
			toasts.push(t('discover.calendar.couldntUpdateFollow'), 'fail', { body: message(err) });
		} finally {
			flipping = null;
		}
	}


	onMount(() => {
		const mq = matchMedia('(max-width: 1023px)');
		const fit = () => (narrow = mq.matches);
		fit();
		mq.addEventListener('change', fit);
		scroller.started = true;
		saveView(view);
		// The address always names the view; old layout parameters go.
		const u = new URL(page.url.href);
		const asIs = u.href;
		nameMovieDate(u, movieDate);
		if (u.href !== asIs || u.searchParams.get('view') !== view || u.searchParams.has('span')) {
			u.searchParams.set('view', view);
			u.searchParams.delete('span');
			replaceState(u, page.state);
		}
		const again = () => (scroller.notePlace(), void load(true));
		const offs = [live.on('title', again), live.on('resync', again)];
		return () => {
			offs.forEach((off) => off());
			mq.removeEventListener('change', fit);
		};
	});
	// Rows change as dates load or filters change: the small month follows the day in view.
	$effect(() => {
		void shown;
		void view;
		if (loaded) void tick().then(() => (scroller.follow(), scroller.checkToday()));
	});
</script>

<svelte:window onscroll={scroller.onScroll} />

{#snippet monthBtn(primary: boolean)}
	<!-- Hides or shows the small month; the days then take the full width. -->
	<button type="button" class="month-btn" class:sm={!primary} aria-pressed={!monthHidden} aria-label={monthHidden ? t('discover.calendar.showMonth') : t('discover.calendar.hideMonth')} title={monthHidden ? t('discover.calendar.showMonth') : t('discover.calendar.hideMonth')} onclick={flipMonth} data-testid={primary ? 'cal-month-toggle' : undefined}>
		<Icon name="calendar" size={16} /><span class="chev" class:off={monthHidden}><Icon name="chevronRight" size={14} /></span>
	</button>
{/snippet}

{#snippet mini()}
	<MiniMonth year={pickYear} month={pickMonth} entries={scroller.miniDates} today={todayKey} {active} onpick={scroller.pickDay} onpage={scroller.pickPage} />
{/snippet}

{#snippet monthNav()}
	<!-- The month pager: one month per arrow, clamped to the months the page may load. The name is a polite live region. -->
	<div class="range-nav">
		<IconButton icon="chevronLeft" label={t('discover.miniMonth.monthBefore')} variant="tinted" disabled={!canPrevMonth} onclick={() => scroller.pickMonthView(-1)} data-testid="cal-month-prev" />
		<h2 class="range" aria-live="polite" data-testid="cal-month-name">{monthName}</h2>
		<IconButton icon="chevronRight" tipSide="below-end" label={t('discover.miniMonth.monthAfter')} variant="tinted" disabled={!canNextMonth} onclick={() => scroller.pickMonthView(1)} data-testid="cal-month-next" />
	</div>
{/snippet}

{#snippet rangeNav(primary: boolean, short: boolean)}
	{#if view === 'month'}
		<!-- In Month the bar and the second row carry the month pager instead of the week arrows. -->
		{@render monthNav()}
	{:else}
	<div class="range-nav">
		<IconButton icon="chevronLeft" label={t('discover.calendar.weekBefore')} variant="tinted" onclick={() => scroller.go(-1)} />
		{#if primary}
			<h2 class="range" aria-live="polite" data-testid="cal-month" data-week={viewWeek.from}>{viewWeek.long}</h2>
		{:else if short && narrow}
			<!-- In the slim bar the dates also open the small month (on phones, where it is not beside the days). -->
			<button type="button" class="range range-btn" aria-label={t('discover.calendar.pickADay', { long: viewWeek.long })} aria-haspopup="dialog" onclick={() => (sheetOpen = true)}>{viewWeek.long}</button>
		{:else}
			<span class="range">{viewWeek.long}</span>
		{/if}
		<IconButton icon="chevronRight" tipSide="below-end" label={t('discover.calendar.weekAfter')} variant="tinted" onclick={() => scroller.go(1)} />
	</div>
	{/if}
{/snippet}

{#snippet todayBtn(size: 'sm' | 'md')}
	<!-- Hidden while today is on screen; once it is not, it pops in red to bring you back. -->
	{#if away}
		<span class="today-btn" in:popIn out:popOut data-testid="cal-today">
			<Button variant="primary" {size} icon="calendar" onclick={scroller.toToday} aria-label={t('discover.calendar.backToToday')}>{t('discover.calendar.today')}</Button>
		</span>
	{/if}
{/snippet}

{#snippet searchMissingBtn(primary: boolean)}
	<!-- Search every missing date of the week in view; shown only when there is one to search. -->
	{#if canManage && missingInWeek.length}
		{@const label = pluralOr('discover.calendar.searchMissing', missingInWeek.length, 'discover.calendar.searchMissing', { n: missingInWeek.length.toLocaleString(appLocale()) })}
		{#if primary}
			<Button variant="secondary" size="sm" icon="search" busy={searchingMissing} onclick={searchMissing} data-testid="cal-search-missing">{label}</Button>
		{:else}
			<!-- An icon in the bar, so it fits beside the other controls at every width. -->
			<IconButton icon="search" tipSide="below-end" {label} variant="tinted" disabled={searchingMissing} onclick={searchMissing} data-testid="cal-search-missing-slim" />
		{/if}
	{/if}
{/snippet}

{#snippet typeSeg(primary: boolean)}
	<SegmentedControl
		fit
		label={t('discover.calendar.moviesShowsOrMusic')}
		testid={primary ? 'cal-titles' : undefined}
		value={which}
		onchange={(v) => (keepDay(), (which = v as TitlesShown))}
		options={[
			{ value: 'all', label: t('discover.calendar.all') },
			{ value: 'movies', label: t('discover.calendar.movies') },
			{ value: 'shows', label: t('discover.calendar.tvShows') },
			...(partOn('music') ? [{ value: 'music', label: t('discover.calendar.music') }] : [])
		]}
	/>
{/snippet}

{#snippet followsList()}
	<div class="showing" role="radiogroup" aria-label={t('discover.calendar.whichDates')}>
		{#each followsChoices as k (k)}
			<button type="button" role="radio" aria-checked={follows === k} class:on={follows === k} onclick={() => pickFollows(k)} data-testid="cal-follows-{k}">
				<span class="tick" aria-hidden="true">{#if follows === k}<Icon name="check" size={16} />{/if}</span>
				<span class="sw"><b>{followsWords[k].label}</b><span>{followsWords[k].text}</span></span>
				<span class="n" aria-label={t(followsCount[k] === 1 ? 'discover.calendar.dateInView' : 'discover.calendar.datesInView', { n: followsCount[k] })}>{followsCount[k]}</span>
			</button>
		{/each}
	</div>
{/snippet}

<!-- Shown only while movies are on the calendar. -->
{#snippet movieDatePick()}
	{#if which === 'all' || which === 'movies'}<MovieDatePick bind:value={movieDate} onbefore={keepDay} />{/if}
{/snippet}

{#snippet followsMenu()}
	<Popover label={t('discover.calendar.whichDates2', { label: followsWords[follows].label })} variant="button" icon={followsIcon} text={followsWords[follows].label} width={320} align="end">
		{#snippet children()}<div class="pop-chips">{@render followsList()}{@render movieDatePick()}</div>{/snippet}
	</Popover>
{/snippet}

{#snippet followsPhone()}
	<Button variant="secondary" size="sm" icon={followsIcon} iconAfter="chevronDown" aria-haspopup="dialog" aria-label={t('discover.calendar.whichDates2', { label: followsWords[follows].label })} onclick={() => (filtersOpen = true)} data-testid="cal-follows-phone">{followsWords[follows].label}</Button>
{/snippet}

{#snippet viewSeg(primary: boolean)}
	<SegmentedControl
		label={t('discover.calendar.monthCardsOrList')}
		testid={primary ? 'cal-view' : undefined}
		value={view}
		onchange={(v) => scroller.pickView(v as CalendarView)}
		options={[
			{ value: 'month', label: t('discover.calendar.month'), icon: 'calendar' },
			{ value: 'cards', label: t('discover.calendar.cards'), icon: 'grid' },
			{ value: 'list', label: t('discover.calendar.list'), icon: 'list' }
		]}
	/>
{/snippet}

<svelte:head><title>{t('discover.calendar.calendarHolyArrs')}</title></svelte:head>

<div class="cal-head"><PageHeader title={t('discover.calendar.calendar')}>
	{#snippet actions()}
		<!-- Wide: the view switch with an icon per choice, the follows menu with its words, a Today button that always shows, and in Month the month pager. -->
		<span class="wide-only head-wide">
			{@render viewSeg(true)}
			<span data-testid="cal-follows">{@render followsMenu()}</span>
			<Button variant="secondary" size="sm" onclick={() => (view === 'month' ? scroller.pickMonthView(0) : scroller.toToday())} data-testid="cal-today-head">{t('discover.calendar.today')}</Button>
			{#if view === 'month'}{@render monthNav()}{/if}
		</span>
		<!-- Phone: the Month button, filled while Month shows and back to the previous view on a second press, then one pill with the filter button and the button that shows the other view's icon. The day sheet stays reachable from the scrolled bar's date button. -->
		<span class="phone-only head-phone">
			<IconButton icon="calendar" tipSide="below-end" label={t('discover.calendar.month')} variant={view === 'month' ? 'filled' : 'tinted'} aria-pressed={view === 'month'} onclick={() => scroller.pickView(view === 'month' ? (scroller.beforeMonth ?? 'cards') : 'month')} data-testid="cal-month-phone" />
			<span class="head-pill">
				<IconButton icon="sliders" tipSide="below-end" label={t('discover.calendar.whichDates')} aria-haspopup="dialog" onclick={() => (filtersOpen = true)} data-testid="cal-follows-phone" />
				<IconButton icon={view === 'cards' ? 'list' : 'grid'} tipSide="below-end" label={view === 'cards' ? t('discover.calendar.showAsList') : t('discover.calendar.showAsCards')} onclick={() => scroller.pickView(view === 'cards' ? 'list' : 'cards')} data-testid="cal-view-phone" />
			</span>
		</span>
	{/snippet}
</PageHeader></div>

<!-- The second row keeps the HolyArrs functions the pictures do not show; phones hide it (the filter sheet and the scrolled bar hold them). -->
<section class="tools" aria-label={t('discover.calendar.calendarControls')}>
		{#if view !== 'month'}
			<div class="month-nav">{@render rangeNav(true, false)}</div>
		{/if}
		<div class="segs">{@render typeSeg(true)}</div>
		{#if view !== 'month'}
			<span class="wide-only">{@render monthBtn(true)}</span>
			{@render searchMissingBtn(false)}
		{/if}
</section>
<span class="head-end" bind:this={headEnd} aria-hidden="true"></span>

<!-- The slim bar sits under the app's top bar once the controls above have scrolled away and stays there; Today shows in it only once today has left the screen. -->
<div class="slim-wrap" class:on={barOn} inert={!barOn} data-owns-top={barOn && !narrow ? '' : undefined} data-testid="cal-slim">
	<div class="slim" role="toolbar" aria-label={t('discover.calendar.calendarControls')}>
		{@render rangeNav(false, true)}
		<!-- Cards or List stays at hand in the bar once the header has scrolled away. -->
		<span class="wide-only slim-view">{@render viewSeg(false)}</span>
		<span class="phone-only"><IconButton icon={view === 'cards' ? 'menu' : 'grid'} tipSide="below-end" label={view === 'cards' ? t('discover.calendar.showAsList') : t('discover.calendar.showAsCards')} variant="tinted" onclick={() => scroller.pickView(view === 'cards' ? 'list' : 'cards')} data-testid="cal-view-slim" /></span>
		<span class="wide-only slim-seg">{@render typeSeg(false)}</span>
		<span class="wide-only">{@render followsMenu()}</span>
		{#if view !== 'month'}
			<span class="wide-only">{@render monthBtn(false)}</span>
			{@render searchMissingBtn(false)}
		{/if}
		{@render todayBtn('sm')}
		<span class="phone-only">{@render followsPhone()}</span>
	</div>
</div>

{#if !loaded}
	{#if view === 'month'}
		<!-- Placeholder: the month grid's shape, six weeks of day cells. -->
		<div class="month-sk" aria-busy="true" aria-label={t('discover.calendar.loadingTheCalendar')} data-testid="calendar-skeleton">
			{#each [0, 1, 2, 3, 4, 5] as w (w)}
				<div class="month-sk-w">{#each [0, 1, 2, 3, 4, 5, 6] as d (d)}<span class="sk month-sk-cell"></span>{/each}</div>
			{/each}
		</div>
	{:else}
	<!-- Placeholder: a few day rows at the real rows' size. -->
	<div class="days-sk" aria-busy="true" aria-label={t('discover.calendar.loadingTheCalendar')} data-testid="calendar-skeleton">
		{#each [0, 1, 2] as d (d)}
			<div class="day-sk"><span class="sk" style="width: 74px; aspect-ratio: 2 / 3; border-radius: var(--r-btn)"></span><span class="sk" style="flex: 1; height: 134px; border-radius: var(--r-panel)"></span></div>
		{/each}
	</div>
	{/if}
{:else if error && entries.length === 0}
	<LoadError hasData={false} message={t('discover.calendar.calendarCouldNotBe')} onretry={load} />
{:else if view === 'month'}
	<!-- The month grid, with the count card and the agenda of the next 3 weeks beside it on wide screens and under it on phones. A failure with dates already shown keeps its banner over the grid. -->
	{#if error}<LoadError hasData={entries.length > 0} message={t('discover.calendar.calendarCouldNotBe')} onretry={load} />{/if}
	<div class="cal-body month-view" class:barred={barOn}>
		<div class="cal-main">
			<div class="month-top">{@render monthNav()}</div>
			<CalMonth entries={shown} year={pickYear} month={pickMonth} today={todayKey} offered={canManage} busy={fetching} onpick={pickMonthGroup} onday={pickMonthDay} />
		</div>
		<aside class="side month-side" aria-label={t('discover.calendarMonth.nextThreeWeeks')}>
			{#if monthDays.length}
				<div class="count-card wide-only" data-testid="cal-count-card">
					<h2 class="cc-t">{t('discover.calendarMonth.nextThreeWeeks')}</h2>
					<div class="cc-nums">
						<div class="cc-num"><b>{counts.byItself}</b><span>{tn('discover.calendarMonth.byItself', counts.byItself)}</span></div>
						<div class="cc-num"><b>{counts.waits}</b><span>{tn(canManage ? 'discover.calendarMonth.waits' : 'discover.calendarMonth.waitsOthers', counts.waits)}</span></div>
					</div>
					{#if counts.getting > 0}<p class="cc-line"><Icon name="download" size={14} />{counts.getting} {tn('discover.calendarMonth.getting', counts.getting)}</p>{/if}
					{#if counts.problem > 0}<p class="cc-line"><Icon name="alert" size={14} />{counts.problem} {tn('discover.calendarMonth.problem', counts.problem)}</p>{/if}
				</div>
				<CalListRows side days={monthDays} layout={1} today={todayKey} {look} {follows} {flipping} onfollow={flipFollow} onchanged={() => (scroller.notePlace(), void load(true))} />
			{:else if !error}
				<p class="nothing-soon" data-testid="cal-nothing-soon">{t('discover.calendarMonth.nothingSoon')}</p>
			{/if}
		</aside>
	</div>
{:else if libraryEmpty && entries.length === 0}
	<EmptyState icon="calendar" title={t('discover.calendar.nothingComingUp')} text={t('discover.calendar.datesForYourMovies')} action={{ label: t('discover.calendar.addMedia'), href: to('/search'), icon: 'search' }} />
{:else}
	{#if error}<LoadError hasData message={t('discover.calendar.calendarCouldNotBe')} onretry={load} />{/if}
	<div class="cal-body" class:barred={barOn} class:month-off={monthHidden}>
		<div class="cal-main">
			{#if countBar}
				<!-- One line above the dates: what downloads by itself and what waits for a Download in the next 3 weeks. -->
				<p class="count-bar wide-only" data-testid="cal-count-bar">
					<span><b>{counts.byItself}</b> {tn('discover.calendarMonth.byItself', counts.byItself)}</span>
					<span><b>{counts.waits}</b> {tn(canManage ? 'discover.calendarMonth.waits' : 'discover.calendarMonth.waitsOthers', counts.waits)}</span>
				</p>
			{/if}
			{#key view}
				<div class="view-in" data-view={view}>
					{#if filteredOut}
						<!-- The filters hide every date in these weeks: say so, and offer them all. -->
						<div class="filtered-out" data-testid="cal-filtered-out">
							<EmptyState compact icon="calendar" title={follows === 'mine' ? t('discover.calendar.nothingYouFollow') : follows === 'kept' ? t('discover.calendar.nothingKept') : t('discover.calendar.nothingAnyoneFollows')} text={end < latest || fetching ? t('discover.calendar.lookingFurther') : soonCount === 1 ? t('discover.calendar.soonOne') : soonCount ? t('discover.calendar.soonOther', { n: soonCount }) : t('discover.calendar.soonNone')} action={personal ? undefined : { label: t('discover.calendar.showWholeLibrary'), onclick: clearFilters }} />
						</div>
										{:else if view === 'cards'}
						<ComingSoon entries={shown} today={todayKey} onlater={scroller.more} mode={follows} {look} onfollow={flipFollow} onchanged={() => (scroller.notePlace(), void load(true))} />
					{:else if agenda.length === 0}
						<EmptyState compact icon="calendar" title={t('discover.calendar.noDatesFrom', { rangeName })} />
					{:else}
						<!-- Another choice of dates starts afresh: days drawn before would all fill up with the new list's rows at once. -->
						{#key follows}<CalListRows days={agenda} layout={1} today={todayKey} {look} {follows} {flipping} ahead={nothingAhead ? t('discover.calendarScroll.nothingFromToday') : ''} onfollow={flipFollow} onchanged={() => (scroller.notePlace(), void load(true))} />{/key}
					{/if}
				</div>
			{/key}
			{#if nothingAhead && (view === 'cards' || filteredOut || agenda.length === 0)}<p class="more-note ahead" data-testid="cal-nothing-ahead">{t('discover.calendarScroll.nothingFromToday')}</p>{/if}
			<!-- Reaching the end loads the next weeks, up to a year. -->
			<div class="endless" use:scroller.endless={fetching} aria-hidden="true"></div>
			{#if fetching}<p class="more-note" role="status">{t('discover.calendar.loadingTheNextWeeks')}</p>{/if}
		</div>
		<aside class="side" aria-label={t('discover.calendar.pickADay2')} inert={monthHidden} aria-hidden={monthHidden}>{@render mini()}</aside>
	</div>
{/if}

<Sheet bind:open={sheetOpen} title={t('discover.calendar.pickADay2')} placement="bottom">
	<div class="sheet-mini">
		{@render rangeNav(false, false)}
		{@render mini()}
		<Button variant="secondary" full icon="calendar" onclick={scroller.toToday}>{t('discover.calendar.today')}</Button>
	</div>
</Sheet>

<Sheet bind:open={filtersOpen} title={t('discover.calendar.whichDates')} placement="bottom">
	<div class="sheet-filters">
		{@render typeSeg(false)}
		{@render followsList()}
		{@render movieDatePick()}
	</div>
</Sheet>

{#if monthSel}{#if vk}<Details k={vk} face="sheet" bind:open={monthOpen} g={monthSel} today={todayKey} {look} />{:else}<CalWindow bind:open={monthOpen} g={monthSel} today={todayKey} {look} />{/if}{/if}

<!-- A crowded day of the month grid: every title of the day, in List order. -->
<Sheet bind:open={daySheetOpen} title={daySheetTitle} placement="bottom">
	{#if daySheetDays.length}<CalListRows days={daySheetDays} layout={1} today={todayKey} {look} {follows} {flipping} noHead onfollow={flipFollow} onchanged={() => (scroller.notePlace(), void load(true))} />{/if}
</Sheet>

<style>
	.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; margin-bottom: 18px; }
	.month-nav { display: flex; align-items: center; gap: 12px; margin-right: auto; }
	/* The title now shows on wide screens too; the second row sits under it. */
	@media (min-width: 768px) { .tools { padding-top: 12px; } }
	@media (min-width: 900px) { .tools { flex-wrap: nowrap; column-gap: 12px; } .tools > * { flex: none; } .tools .segs :global(.ui-seg button) { padding-inline: 8px; } }
	.range-nav { display: flex; align-items: center; gap: 8px; min-width: 0; }
	.range { min-width: 9.5ch; font: var(--t-title2); letter-spacing: var(--t-title2-track); text-align: center; white-space: nowrap; }
	/* Small phones: Today keeps only its icon (its label stays for screen readers), so the week keeps its room. */
	@media (max-width: 419px) {
		.today-btn :global(.ui-btn) { aspect-ratio: 1; padding: 0; justify-content: center; }
		.today-btn :global(.ui-btn > span) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
	}
	.segs { display: flex; flex-wrap: wrap; gap: 10px; max-width: 100%; }

	.cal-body { overflow-x: clip; overflow-clip-margin: 24px; display: grid; grid-template-columns: minmax(0, 1fr) 260px; column-gap: 28px; align-items: start; transition: grid-template-columns var(--dur) var(--ease-out), column-gap var(--dur) var(--ease-out); }
	/* Month hidden: it slides off to the right and the days take its room. */
	@media (min-width: 1024px) { .cal-body.month-off { grid-template-columns: minmax(0, 1fr) 0px; column-gap: 0px; } }
	.cal-body .side { transition: top var(--dur) var(--ease-out), opacity var(--dur) var(--ease-out), transform var(--dur) var(--ease-out); }
	.cal-body.month-off .side { opacity: 0; transform: translateX(24px); pointer-events: none; overflow: hidden; visibility: hidden; width: 0; padding: 0; outline: 0; box-shadow: none; }
	.month-btn { display: inline-flex; align-items: center; gap: 2px; height: 36px; padding: 0 10px; border: 0; border-radius: calc(14px * var(--radius-scale, 1)); background: var(--surface-2); color: var(--text); cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	/* Control row matches the search field: 14px outer, 10px inner. */
	.tools :global(.ui-seg), .slim :global(.ui-seg), .tools :global(.trigger.button), .slim :global(.trigger.button) { border-radius: calc(14px * var(--radius-scale, 1)); }
	.tools :global(.ui-seg .thumb), .slim :global(.ui-seg .thumb), .tools :global(.ui-seg button), .slim :global(.ui-seg button) { border-radius: calc(10px * var(--radius-scale, 1)); }
	.month-btn.sm { height: 32px; padding: 0 8px; }
	.month-btn:hover { background: var(--surface-3); }
	.month-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.month-btn .chev { display: inline-flex; color: var(--text-muted); transition: transform var(--dur) var(--ease-out); }
	.month-btn .chev.off { transform: rotate(180deg); }
	.cal-main { min-width: 0; }
	.side { position: sticky; top: calc(var(--topbar) + 16px); padding: 14px; border-radius: var(--r-panel); background: var(--surface-1); outline: 1px solid var(--line); box-shadow: var(--shadow-card); }
	.phone-only { display: none; }
	.phone-only :global(.ui-ibtn) { border-radius: var(--r-btn); }
	.wide-only:empty { display: none; }
	/* The header's own controls: one row on wide screens, the day picker and the filter-view pill on phones. */
	.head-wide { display: inline-flex; align-items: center; gap: 10px; }
	.head-phone { align-items: center; gap: 10px; }
	.head-pill { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 999px; background: var(--surface-2); }
	.head-pill :global(.ui-ibtn) { border-radius: 999px; }
	.sheet-mini, .sheet-filters { display: flex; flex-direction: column; gap: 16px; padding: 4px 0 12px; }
	.sheet-mini .range-nav { justify-content: space-between; }
	.sheet-mini .range { flex: 1; min-width: 0; font: var(--t-headline); }
	.sheet-filters > :global(.ui-seg) { width: 100%; }

	/* The top bar and the date bar are one solid band, so nothing shows through either. */
	:global(html:has(.slim-wrap.on) .ui-topbar) { background-color: var(--bg); border-bottom-color: transparent; -webkit-backdrop-filter: none; backdrop-filter: none; }
	/* Over the poster wall it stays the app's light glass, like every other page. */
	:global(html:has([data-poster-wall])) .slim { background: color-mix(in srgb, var(--bg) 62%, transparent); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px); border-bottom-color: color-mix(in srgb, var(--text) 8%, transparent); }
	:global(html:has([data-poster-wall]):has(.slim-wrap.on) .ui-topbar) { background-color: color-mix(in srgb, var(--bg) 62%, transparent); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px); }
	.slim-wrap { position: sticky; top: var(--topbar); z-index: 20; height: 0; margin-inline: calc(-1 * var(--gutter)); transition: transform var(--bar-glide); }
	:global(html.bar-hidden) .slim-wrap { transform: translateY(calc(-1 * var(--topbar))); }
	.slim { display: flex; align-items: center; gap: 12px; padding: 8px var(--gutter); background: var(--bg); border-bottom: 1px solid var(--line); box-shadow: 0 10px 24px color-mix(in srgb, var(--shade, #000) 25%, transparent);
		opacity: 0; visibility: hidden; transform: translateY(-8px); transition: opacity var(--dur-fast) var(--ease-in), transform var(--dur-fast) var(--ease-in), visibility 0s linear var(--dur-fast); }
	.slim-wrap.on .slim { opacity: 1; visibility: visible; transform: none; transition: opacity var(--dur) var(--ease-out), transform var(--dur) var(--ease-out), visibility 0s; }
	/* Ultrawide: the date bar paints out to the top bar's edges with one border-image (paint only; near-solid on the poster wall). */
	@media (min-width: 2100px) {
		.slim { border-image: linear-gradient(to top, transparent, color-mix(in srgb, var(--shade, #000) 8%, transparent) 12px, color-mix(in srgb, var(--shade, #000) 25%, transparent) 30px, var(--line) 30px 31px, var(--bg) 31px) fill 0 / 0 / 0 100vw 30px; box-shadow: none; }
		:global(html:has([data-poster-wall])) .slim { border-image: linear-gradient(to top, transparent, color-mix(in srgb, var(--shade, #000) 8%, transparent) 12px, color-mix(in srgb, var(--shade, #000) 25%, transparent) 30px, color-mix(in srgb, var(--text) 8%, transparent) 30px 31px, color-mix(in srgb, var(--bg) 92%, transparent) 31px) fill 0 / 0 / 0 100vw 30px; }
	}
	.slim .slim-view { margin-right: auto; }
	/* One line, never squeezed: each control keeps its size; on narrower screens the extras step out (Cards or List first, then the kinds). */
	@media (min-width: 1024px) { .slim > :global(*) { flex: none; } .slim .range { overflow: visible; } }
	/* Long words (Malayalam, German) made the bar wider than the window: the type tabs give way and scroll, the rest keeps its size. */
	@media (min-width: 1024px) { .slim { min-width: 0; } .slim > .slim-seg { flex: 0 1 auto; min-width: 0; overflow-x: auto; scrollbar-width: none; } }
	@media (max-width: 1320px) { .slim .slim-view { display: none; } .slim .slim-seg { margin-right: auto; } }
	/* Up to 1140px the type picker leaves the bar (it stays in the header) so the search icon fits. */
	@media (min-width: 1024px) and (max-width: 1140px) { .slim .slim-seg { display: none; } .slim :global(.range-nav) { margin-right: auto; } }
	.slim .range { min-width: 0; font: var(--t-headline); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.range-btn { padding: 4px 8px; border-radius: var(--r-sm); color: var(--text); transition: background var(--dur-fast) var(--ease-out); }
	.range-btn:hover { background: var(--surface-2); }
	.range-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	@media (max-width: 767px) and (pointer: coarse) { .range-btn { min-height: 44px; } }
	.pop-chips { padding: 4px; }
	.filtered-out { margin-bottom: 24px; }
	.showing { display: flex; flex-direction: column; gap: 2px; }
	.showing button { display: flex; align-items: flex-start; gap: 10px; width: 100%; padding: 10px; border: 0; border-radius: var(--r-sm); background: none; color: var(--text); text-align: left; cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	.showing button:hover, .showing button.on { background: var(--surface-2); }
	.showing button:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.showing .tick { flex: none; width: 16px; height: 20px; display: grid; place-items: center; color: var(--accent-text); }
	.showing .sw { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.showing .sw b { font: var(--t-headline); font-size: 15px; }
	.showing .sw { flex: 1; }
	.showing .sw span { color: var(--text-muted); font: var(--t-footnote); }
	.showing .n { display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--surface-2); color: var(--text-muted);  text-align: center; min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); font: var(--count-font); font-variant-numeric: tabular-nums; }
	.showing button.on .n { background: var(--surface-3); color: var(--text); }
	/* Today, once it shows: a soft ring pulses twice so the eye finds it. */
	.today-btn { display: inline-flex; border-radius: var(--r-btn); animation: today-ping 1.2s var(--ease-out) 2; }
	@keyframes today-ping { from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent-fill) 55%, transparent); } to { box-shadow: 0 0 0 10px transparent; } }
	/* While the bar shows, the small month and picked days sit below it. */
	.cal-body.barred .side { top: calc(var(--topbar) + 76px); }
	:global(html:has(.slim-wrap.on)) { scroll-padding-top: calc(var(--topbar) + 68px); }
	/* Tabbing back up to the week arrows clears the sticky week bar above them. */
	.range-nav :global(button) { scroll-margin-top: 76px; }
	.view-in { animation: view-in var(--dur-slow) var(--ease-out) both; }
	@keyframes view-in { from { opacity: 0; transform: translateY(8px); } }
	.endless { height: 1px; }
	.ahead { text-align: center; }
	.more-note { margin-top: 18px; color: var(--text-muted); font: var(--t-callout); }

	.days-sk { display: flex; flex-direction: column; gap: 22px; max-width: 1120px; }
	.day-sk { display: flex; gap: 20px; align-items: flex-start; }

	/* The month view: the grid in the main column, the count card and the agenda beside it on wide screens, stacked under it on phones. */
	@media (min-width: 1024px) { .cal-body.month-view { grid-template-columns: minmax(0, 1fr) 352px; } }
	/* The side keeps room at its end: the body clips at its own edge, and a card flush with
	   that edge would lose its own border and corners there. */
	.cal-body.month-view .side { position: static; display: flex; flex-direction: column; gap: 18px; margin-inline-end: 12px; padding: 0; border-radius: 0; background: none; outline: none; box-shadow: none; }
	.month-top { display: none; }
	.count-card { display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: var(--r-panel); background: var(--surface-1); outline: 1px solid var(--line); box-shadow: var(--shadow-card); }
	.cc-t { font: var(--t-headline); color: var(--text); }
	.cc-nums { display: flex; gap: 28px; }
	.cc-num { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.cc-num b { font: var(--t-title1); letter-spacing: var(--t-title1-track); color: var(--text); font-variant-numeric: tabular-nums; }
	.cc-num span { color: var(--text-muted); font: var(--t-footnote); line-height: 17px; max-width: 18ch; }
	.cc-line { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--text-muted); font: var(--t-footnote); }
	.cc-line :global(svg) { color: var(--text-faint); }
	/* The count bar over List and Cards: one line above the dates, hidden on phones (wide-only). */
	.count-bar { display: flex; flex-wrap: wrap; gap: 4px 28px; margin: 0 0 16px; padding: 12px 16px; border-radius: var(--r-panel); background: var(--surface-1); outline: 1px solid var(--line); box-shadow: var(--shadow-card); color: var(--text-muted); font: var(--t-subhead); }
	.count-bar b { color: var(--text); font-weight: 700; margin-right: 5px; font-variant-numeric: tabular-nums; }
	.nothing-soon { margin: 0; padding: 4px 2px; color: var(--text-muted); font: var(--t-footnote); }
	.month-sk { display: flex; flex-direction: column; gap: 6px; max-width: 1120px; }
	.month-sk-w { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
	.month-sk-cell { height: 88px; border-radius: var(--r-sm); }

	/* Narrower than the small month needs beside the days: it opens as a sheet from the header. */
	@media (max-width: 1023px) {
		.cal-body { grid-template-columns: minmax(0, 1fr); }
		/* The month stacks its grid and its agenda under it: the normal room between blocks. */
		.cal-body.month-view { row-gap: 20px; }
		/* The cards under the month keep the width of the grid above them. */
		.cal-body.month-view .side { margin-inline-end: 0; }
		.side { display: none; }
		/* The month pager at the top of the grid, and the agenda stacked under it (the count card stays hidden, wide-only). */
		.month-top { display: block; margin-bottom: 12px; }
		.month-top .range-nav { justify-content: space-between; }
		.month-top .range { flex: 1; }
		/* The second row is hidden on phones; the filter sheet and the scrolled bar hold its functions. */
		.tools { display: none; }
		.phone-only { display: inline-flex; }
		.wide-only { display: none; }
		.slim { gap: 8px; }
		/* No room for the which-dates button beside the dates and Today; it stays in the controls above. */
		.slim > .phone-only:last-child { display: none; }
		.slim .range-nav { flex: 1; }
		.slim .range { flex: 1; text-align: center; }
	}

	@media (max-width: 640px) {
		.month-nav { width: 100%; margin-right: 0; }
		.month-nav .range-nav { flex: 1; justify-content: space-between; }
		.slim-wrap { top: calc(44px + env(safe-area-inset-top)); }
		:global(html.bar-hidden) .slim-wrap { transform: none; }
		.segs, .segs > :global(.ui-seg) { width: 100%; }
	}
	@media (prefers-reduced-motion: reduce) { .view-in, .today-btn { animation: none; } .cal-body, .cal-body .side, .month-btn .chev { transition: none; } .showing button { transition: none; } .slim, .slim-wrap.on .slim, .slim-wrap { transition: none; } }

</style>
