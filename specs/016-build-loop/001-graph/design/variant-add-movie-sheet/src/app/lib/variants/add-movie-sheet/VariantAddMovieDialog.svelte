<script lang="ts">
	// The host that puts one of the five forms of the add-movie sheet on the real
	// title page. It keeps the present AddMovieDialog's logic (one-tap add, the full
	// form after a 409, changes that save at once, Undo) and swaps only the drawn
	// form, chosen by the variant prop. The Sheet part carries it with its own
	// header hidden, because every form draws its own header, body and footer.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { needsFolder, loadChoices, saveChoices, secondVersion, builtInDefaults, folderForRules, rulesFolder, gateChoices as gates, startChoices, defaultSecond, savedDefaults, saveSearchChoice, autoFolder, folderToSend, grouped, offersAuto, placeFromConflict, placeOf, followPlace, sendPlaced, chooseAfterConflict, type PlaceView } from '#lib/mediafiles/index.ts';
	import { placeNote } from '#lib/mediafiles/storage-groups.ts';
	import type { TitleDefaults } from '#lib/mediafiles/index.ts';
	import { api, message } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { plainReason } from '#lib/core/plain.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import type { LibraryFolder, LookupMovie, PickRulesView, TitleView } from '#lib/core/types.ts';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { AddMovieSheetProps, GateOption } from './types.ts';

	let {
		folders,
		rules,
		gateDefault = 'released',
		loaded = true,
		failed = false,
		onretry,
		onadded,
		variant
	}: {
		folders: LibraryFolder[];
		rules: PickRulesView[];
		gateDefault?: string;
		loaded?: boolean;
		failed?: boolean;
		onretry?: () => void;
		onadded: (movie: LookupMovie, title: TitleView, choose: boolean) => void;
		variant: 'A' | 'B' | 'C' | 'D' | 'E';
	} = $props();

	const forms = { A, B, C, D, E };
	const Comp = $derived(forms[variant] ?? A);

	// The phone width turns E's sheet into a full page; the other forms stay bottom sheets.
	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});
	const placement = $derived(variant === 'E' && phone ? 'full' : 'auto');

	let sheetOpen = $state(false);
	// Which half shows: the full form, or the sheet after a one-tap add.
	let mode = $state<'form' | 'added'>('form');
	let picked = $state<LookupMovie | null>(null);
	let follow = $state(true);
	let folderId = $state(0);
	let place = $state<PlaceView | null>(null);
	let byPlace = false;
	let byRules = false;
	let byHand = false;
	let moreByRules = false;
	let asks = 0;
	let rulesId = $state(0);
	let gate = $state('released');
	let keep = $state(true);
	let searchOnAdd = $state(true);
	let choose = $state(false);
	let upgrade = $state(false);
	let more = $state(false);
	let asDefault = $state(false);
	let moreLabel = $state('4K');
	let moreRules = $state(0);
	let moreFolder = $state(0);
	let tags = $state<string[]>([]);
	let adding = $state(false);
	let addError = $state('');
	let titleDefaults = $state<TitleDefaults | null>(null);
	let ready = $state(false);
	let opens = 0;
	let late = $state(false);
	let oneTap = $state(false);
	let created = $state<TitleView | null>(null);
	let editRules = $state(0);
	let editGate = $state('released');
	let undoBusy = $state(false);
	let followedBefore = true;
	let forceGate = '';
	let addedCb: ((title: TitleView) => void) | undefined;
	let undoneCb: (() => void) | undefined;

	const movieFolders = $derived(folders.filter((f) => f.kind === 'movie'));
	const noFolder = $derived(needsFolder(movieFolders.length, session.s.handsOff));
	const movieRules = $derived(rules.filter((r) => !r.kinds.length || r.kinds.includes('movie')));

	export async function open(m: LookupMovie, opts: { choose?: boolean; rulesId?: number; upgrade?: boolean; oneTap?: boolean; gate?: string; added?: (title: TitleView) => void; undone?: () => void } = {}) {
		const mine = ++opens;
		if (opts.oneTap) {
			await openOneTap(m, opts, mine);
			return;
		}
		oneTap = false;
		choose = !!opts.choose;
		upgrade = !!opts.upgrade;
		follow = true;
		tags = [];
		picked = m;
		addError = '';
		place = null;
		byPlace = false;
		byHand = false;
		asks++;
		ready = false;
		mode = 'form';
		sheetOpen = true;
		const d = await savedDefaults.load();
		if (mine !== opens || !sheetOpen) return;
		titleDefaults = d;
		late = d === null;
		const fromCheck = movieRules.some((r) => r.id === opts.rulesId) ? (opts.rulesId as number) : 0;
		const d2 = titleDefaults ?? builtInDefaults;
		const start = startChoices(fromCheck ? { ...d2, movie: { ...d2.movie, pick_rules_id: fromCheck } } : titleDefaults, folders, rules, 'movie');
		folderId = start.folderId;
		rulesId = start.rulesId;
		keep = start.keep;
		searchOnAdd = choose ? false : upgrade || start.searchOnAdd;
		const last = loadChoices();
		gate = last.release_gate && gates.some(([g]) => g === last.release_gate) ? last.release_gate : gateDefault;
		const sv = secondVersion(movieRules, movieFolders, folderId);
		byRules = rulesFolder(rules, rulesId, movieFolders, 'movie') === folderId && folderId > 0;
		moreLabel = sv.label;
		moreRules = sv.pick_rules_id;
		moreFolder = sv.library_folder_id;
		const second = defaultSecond(titleDefaults, movieFolders, rules, 'movie');
		more = !!second;
		asDefault = !!second || titleDefaults === null;
		if (second) {
			moreRules = second.rulesId;
			moreFolder = second.folderId || rulesFolder(rules, moreRules, movieFolders, 'movie') || moreFolder;
		}
		moreByRules = rulesFolder(rules, moreRules, movieFolders, 'movie') === moreFolder && moreFolder > 0;
		ready = true;
		void loadPlace();
	}

	async function openOneTap(m: LookupMovie, opts: { gate?: string; added?: (title: TitleView) => void; undone?: () => void }, mine: number) {
		oneTap = true;
		forceGate = opts.gate ?? '';
		addedCb = opts.added;
		undoneCb = opts.undone;
		choose = false;
		upgrade = false;
		follow = true;
		tags = [];
		picked = m;
		addError = '';
		place = null;
		byPlace = false;
		byHand = false;
		created = null;
		sheetOpen = false;
		adding = true;
		try {
			const d = await savedDefaults.load();
			if (mine !== opens) return;
			titleDefaults = d;
			const start = startChoices(d, folders, rules, 'movie');
			folderId = start.folderId;
			rulesId = start.rulesId;
			keep = start.keep;
			searchOnAdd = start.searchOnAdd;
			const last = loadChoices();
			gate = forceGate || (last.release_gate && gates.some(([g]) => g === last.release_gate) ? last.release_gate : gateDefault);
			try {
				const f = await api.get<{ following?: boolean }>(`/metadata/movie/${m.ids.tmdb}/follow`);
				followedBefore = !!f.following;
			} catch {
				followedBefore = true;
			}
			if (mine !== opens) return;
			const second = defaultSecond(d, movieFolders, movieRules, 'movie');
			const sv = second ? secondVersion(movieRules, movieFolders, folderId) : null;
			const r = await sendPlaced(
				(fid) =>
					api.post<{ title: TitleView }>('/titles', {
						id: `tmdb:${m.ids.tmdb}`,
						follow: true,
						library_folder_id: folderToSend(fid),
						pick_rules_id: rulesId,
						release_gate: gate,
						keep_up_to_date: keep,
						search_on_add: searchOnAdd,
						upgrade_over_server: false,
						more_versions: second ? [{ label: (sv?.label ?? '4K').trim(), pick_rules_id: second.rulesId, library_folder_id: folderToSend(second.folderId) }] : [],
						tags: []
					}),
				folderId,
				byPlace
			);
			if (mine !== opens) return;
			created = r.title;
			editRules = r.title.pick_rules_id ?? rulesId;
			editGate = r.title.release_gate ?? gate;
			mode = 'added';
			sheetOpen = true;
			addedCb?.(r.title);
		} catch (err) {
			const p = placeFromConflict(err);
			if (p) {
				place = p;
				folderId = chooseAfterConflict(p, folderId);
				byPlace = false;
				ready = true;
				mode = 'form';
				sheetOpen = true;
			} else {
				toasts.push(t('library.movieAdd.failed', { name: m.name }), 'fail', { body: message(err) });
			}
		} finally {
			adding = false;
		}
	}

	const canUndo = $derived(!!created && !(created.slots ?? []).some((x) => x.file || x.download?.active || x.state === 'downloading' || x.state === 'importing'));

	async function saveEdit(field: 'pick_rules_id' | 'release_gate') {
		if (!created) return;
		const body = field === 'pick_rules_id' ? { pick_rules_id: editRules } : { release_gate: editGate };
		try {
			const r = await api.put<{ title: TitleView }>(`/titles/${created.id}`, body);
			created = r.title;
		} catch (err) {
			toasts.push(t('library.movieAdd.saveFailed'), 'fail', { body: message(err) });
			if (field === 'pick_rules_id') editRules = created.pick_rules_id ?? editRules;
			else editGate = created.release_gate ?? editGate;
		}
	}

	async function undo() {
		if (!created || undoBusy) return;
		undoBusy = true;
		const id = created.id;
		const name = created.name;
		try {
			const now = await api.get<TitleView>(`/titles/${id}`);
			const started = (now.slots ?? []).some((x) => x.file || x.download?.active || x.state === 'downloading' || x.state === 'importing');
			if (started) {
				created = now;
				toasts.push(t('library.movieAdd.tooLate'), 'info');
				return;
			}
			if (!followedBefore) await api.del(`/titles/${id}/follow`).catch(() => {});
			const r = await api.post<{ active_downloads?: number }>(`/titles/${id}/delete`, { delete_files: false, never_add: false, apply: true });
			if ((r.active_downloads ?? 0) > 0) toasts.push(t('library.movieAdd.downloadStays'), 'info');
			sheetOpen = false;
			created = null;
			toasts.push(t('library.movieAdd.undone', { name }), 'ok');
			undoneCb?.();
		} catch (err) {
			toasts.push(t('library.movieAdd.undoFailed', { name }), 'fail', { body: message(err) });
		} finally {
			undoBusy = false;
		}
	}

	async function loadPlace() {
		const mine = ++asks;
		if (!grouped(folders, 'movie')) return;
		const p = await placeOf('movie', rulesId);
		if (mine !== asks || !sheetOpen) return;
		showPlace(p);
	}

	function showPlace(p: PlaceView | null) {
		if (p) place = p;
		({ folderId, byPlace } = followPlace(p, folderId, byPlace));
	}

	function chooseFolder() {
		byPlace = false;
		byRules = false;
		byHand = true;
		chooseRulesFor(folderId);
		void loadPlace();
	}

	function pickedRules() {
		if (!byHand) {
			({ folderId, byRules } = folderForRules(folderId, byRules, rules, rulesId, movieFolders, 'movie', () => startChoices(titleDefaults, folders, [], 'movie').folderId));
			if (byRules) byPlace = false;
		}
		void loadPlace();
	}

	function pickedMoreRules() {
		({ folderId: moreFolder, byRules: moreByRules } = folderForRules(moreFolder, moreByRules, rules, moreRules, movieFolders, 'movie', () => secondVersion([], movieFolders, folderId).library_folder_id));
	}

	$effect(() => {
		if (!ready || folderId || !movieFolders.length) return;
		const start = startChoices(titleDefaults, folders, rules, 'movie');
		folderId = start.folderId;
		rulesId = start.rulesId;
	});

	function chooseRulesFor(fid: number) {
		const d = titleDefaults ?? builtInDefaults;
		rulesId = startChoices({ ...d, movie: { ...d.movie, library_folder_id: fid } }, folders, rules, 'movie').rulesId;
	}

	let later = $state(false);
	async function add() {
		const forLater = later;
		if (!picked) return;
		adding = true;
		addError = '';
		const id = `tmdb:${picked.ids.tmdb}`;
		try {
			const r = await sendPlaced((fid) => api.post<{ title: TitleView }>('/titles', {
				id,
				follow,
				library_folder_id: folderToSend(fid),
				pick_rules_id: rulesId,
				release_gate: gate,
				keep_up_to_date: forLater ? false : keep,
				search_on_add: choose || forLater ? false : searchOnAdd,
				upgrade_over_server: upgrade,
				more_versions: asDefault ? undefined : !more ? [] : [{ label: moreLabel.trim(), pick_rules_id: moreRules, library_folder_id: folderToSend(moreFolder) }],
				tags
			}), folderId, byPlace);
			if (oneTap) {
				created = r.title;
				editRules = r.title.pick_rules_id ?? rulesId;
				editGate = r.title.release_gate ?? gate;
				mode = 'added';
				sheetOpen = true;
				addedCb?.(r.title);
				return;
			}
			if (!choose && !forLater && !upgrade) void saveSearchChoice('movie', searchOnAdd);
			saveChoices({ release_gate: gate });
			sheetOpen = false;
			onadded(picked, r.title, choose);
		} catch (err) {
			const p = placeFromConflict(err);
			if (p) {
				place = p;
				folderId = chooseAfterConflict(p, folderId);
				byPlace = false;
			} else addError = message(err);
		} finally {
			later = false;
			adding = false;
		}
	}

	// The facts the forms draw, in the shape all five share.
	const gateOptions = $derived<GateOption[]>(gates.map(([value, label, help]) => ({ value, label, help })));
	const ruleNames = $derived(movieRules.map((r) => r.name));
	const folderLabel = (f: LibraryFolder) => `${f.label || f.path} (${f.path})`;
	const folderNames = $derived(movieFolders.map(folderLabel));
	const autoName = $derived(t('requests.add.autoFolder'));
	const mainFolderName = $derived(t('requests.add.mainFolder'));
	// The folder options of the main choice, with the storage groups' own when offered.
	const folderOptions = $derived([...(offersAuto(folders, 'movie', place) ? [autoName] : []), ...folderNames]);
	// The second Version's folder choice names the main copy's folder instead of Automatic.
	const moreFolderOptions = $derived([...(grouped(folders, 'movie') && !rulesFolder(rules, moreRules, movieFolders, 'movie') ? [mainFolderName] : []), ...folderNames]);
	const folderValue = $derived(folderId === autoFolder ? autoName : (movieFolders.find((f) => f.id === folderId) ? folderLabel(movieFolders.find((f) => f.id === folderId)!) : ''));
	const moreFolderValue = $derived(moreFolder === autoFolder ? mainFolderName : (movieFolders.find((f) => f.id === moreFolder) ? folderLabel(movieFolders.find((f) => f.id === moreFolder)!) : ''));
	const ruleName = (id: number) => movieRules.find((r) => r.id === id)?.name ?? '';

	const sheetTitle = $derived(
		mode === 'added'
			? t('library.movieAdd.title', { name: created?.name ?? picked?.name ?? '' })
			: picked
				? t('requests.add.title', { name: picked.name })
				: t('requests.addMovie.titleBare')
	);

	const formProps = $derived<AddMovieSheetProps>({
		half: 'form',
		name: picked?.name ?? '',
		poster: picked?.poster ?? '',
		rules: ruleName(rulesId),
		rulesOptions: ruleNames,
		gate,
		gateOptions,
		folder: folderValue,
		folderOptions,
		placeNote: placeNote(place, folderId) ?? '',
		tags,
		keep,
		search: searchOnAdd,
		more,
		follow,
		moreName: moreLabel,
		moreRules: ruleName(moreRules),
		moreFolder: moreFolderValue,
		moreFolderOptions,
		moreSameFolder: moreFolder === folderId || moreFolder === autoFolder,
		loading: !ready || (movieFolders.length === 0 && !loaded && !failed),
		late,
		foldersFailed: movieFolders.length === 0 && failed,
		handsOff: movieFolders.length === 0 && !noFolder,
		noFolders: noFolder,
		error: addError ? plainReason(addError).text : '',
		busy: adding,
		blocked: noFolder || !ready,
		onrules: (i) => {
			const r = movieRules[i];
			if (!r) return;
			rulesId = r.id;
			pickedRules();
		},
		ongate: (v) => (gate = v),
		onfolder: (i) => {
			const name = folderOptions[i];
			if (name === undefined) return;
			folderId = name === autoName ? autoFolder : (movieFolders.find((f) => folderLabel(f) === name)?.id ?? folderId);
			chooseFolder();
		},
		ontags: (v) => (tags = v),
		onkeep: (v) => (keep = v),
		onsearch: (v) => (searchOnAdd = v),
		onmore: (v) => {
			more = v;
			asDefault = false;
		},
		onfollow: (v) => (follow = v),
		onversion: (field, value) => {
			asDefault = false;
			if (field === 'name') moreLabel = value;
			else if (field === 'rules') {
				const r = movieRules.find((x) => x.name === value);
				if (r) {
					moreRules = r.id;
					pickedMoreRules();
				}
			} else {
				moreFolder = value === mainFolderName ? autoFolder : (movieFolders.find((f) => folderLabel(f) === value)?.id ?? moreFolder);
				moreByRules = false;
			}
		},
		oncancel: () => (sheetOpen = false),
		onlater: () => {
			later = true;
			void add();
		},
		onadd: () => void add(),
		onretry: () => onretry?.(),
		onclose: () => (sheetOpen = false)
	});

	const addedProps = $derived<AddMovieSheetProps>({
		half: 'added',
		name: created?.name ?? picked?.name ?? '',
		poster: picked?.poster ?? '',
		rules: ruleName(editRules),
		rulesOptions: ruleNames,
		gate: editGate,
		gateOptions,
		canUndo,
		notSearching: !searchOnAdd,
		undoBusy,
		onrules: (i) => {
			const r = movieRules[i];
			if (!r) return;
			editRules = r.id;
			void saveEdit('pick_rules_id');
		},
		ongate: (v) => {
			editGate = v;
			void saveEdit('release_gate');
		},
		onundo: () => void undo(),
		onclose: () => (sheetOpen = false)
	});

	const props = $derived(mode === 'added' ? addedProps : formProps);
</script>

<div class="vhost">
	<Sheet bind:open={sheetOpen} title={sheetTitle} hideTitle size="md" {placement} onclose={() => (sheetOpen = false)}>
		<Comp {...props} />
	</Sheet>
</div>

<style>
	/* The forms draw their own header, scrolling body and footer, so the Sheet
	   part's own body padding steps aside and its body becomes the flex frame
	   the form fills. The dialog element in the selector keeps this rule ahead
	   of the Sheet part's own phone padding rule. */
	.vhost :global(dialog.ui-sheet .inner .body) {
		padding: 0;
		display: flex;
		flex-direction: column;
	}
</style>
