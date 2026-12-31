<script lang="ts">
	import Words from '#lib/ui/Words.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import TagInput from '#lib/ui/TagInput.svelte';
	import { MetadataNotice } from '#lib/metadata/index.ts';
	import { needsFolder, loadChoices, saveChoices, secondVersion, builtInDefaults, folderForRules, rulesFolder, gateChoices as gates, startChoices, defaultSecond, savedDefaults, saveSearchChoice, autoFolder, folderToSend, grouped, offersAuto, placeFromConflict, placeOf, followPlace, sendPlaced, chooseAfterConflict, PlaceNote, type PlaceView } from '../mediafiles/index.ts';
	import type { TitleDefaults } from '../mediafiles/index.ts';
	import { to } from '../core/paths.ts';
	import { api, message } from '../core/api.ts';
	import { toasts } from '../core/toasts.svelte.ts';
	import { plainReason } from '../core/plain.ts';
	import { session } from '../core/session.svelte.ts';
	import type { LibraryFolder, LookupMovie, PickRulesView, TitleView } from '../core/types.ts';

	// Adds a movie to the Library: folder, Pick rules, Release gate, Keep up to date, Search when added and an optional second Version. Used by Search and the title detail page; open(movie) shows it. It starts from the Movies and TV defaults.
	let {
		folders,
		rules,
		gateDefault = 'released',
		loaded = true,
		failed = false,
		onretry,
		onadded
	}: {
		folders: LibraryFolder[];
		rules: PickRulesView[];
		gateDefault?: string;
		/** False until the Library folders and Pick rules have answered, so the sheet does not say there are none while they load. */
		loaded?: boolean;
		/** The Library folders or Pick rules did not load: the sheet says so and offers to try again. */
		failed?: boolean;
		onretry?: () => void;
		/** choose: the person picked Choose a release, so nothing searches on add and they pick the release next. */
		onadded: (movie: LookupMovie, title: TitleView, choose: boolean) => void;
	} = $props();

	let addOpen = $state(false);
	let picked = $state<LookupMovie | null>(null);
	// Follow puts it on my calendar (ticked by default).
	let follow = $state(true);
	let folderId = $state(0);
	// Where the storage groups would put the movie: shown under the folder, and a manual group's folders to pick from.
	let place = $state<PlaceView | null>(null);
	// True while the folder is one the storage groups chose (a manual group's first), so a new answer may change it.
	let byPlace = false;
	// True while the folder is the one set on the Pick rules; a folder picked by hand then stays.
	let byRules = false;
	let byHand = false;
	let moreByRules = false;
	// Counts place questions, so only the newest answer counts.
	let asks = 0;
	let rulesId = $state(0);
	let gate = $state('released');
	let keep = $state(true);
	let searchOnAdd = $state(true);
	// Opened from Choose a release: added without a search, then the person picks the release.
	let choose = $state(false);
	let upgrade = $state(false);
	// A second Version, such as 4K, next to the main one.
	let more = $state(false);
	// Still the saved default's second Version: the add then leaves it to the server, which also handles a 4K main copy.
	let asDefault = $state(false);
	let moreLabel = $state('4K');
	let moreRules = $state(0);
	let moreFolder = $state(0);
	// Tags for the movie, next to its folder's tags for new titles: tagged Sources and Downloaders serve only titles that share a tag.
	let tags = $state<string[]>([]);
	let adding = $state(false);
	let addError = $state('');
	// The saved defaults once they are in; the sheet shows a placeholder until then.
	let titleDefaults = $state<TitleDefaults | null>(null);
	let ready = $state(false);
	// Counts opens, so a late defaults answer only fills the newest open. `picked` is a
	// $state proxy and never equals the plain title passed in, so it cannot be compared.
	let opens = 0;
	// The saved defaults did not answer in time, so the built-in ones are picked; the sheet says so.
	let late = $state(false);
	// One-tap mode: the add goes at once with the saved choices, then the edit
	// sheet keeps the created title with Quality, Start looking and Undo.
	let oneTap = $state(false);
	let editOpen = $state(false);
	let created = $state<TitleView | null>(null);
	let editRules = $state(0);
	let editGate = $state('released');
	let undoBusy = $state(false);
	// The follow read before the add, so Undo takes back only what the add made.
	let followedBefore = true;
	let forceGate = '';
	let addedCb: ((title: TitleView) => void) | undefined;
	let undoneCb: (() => void) | undefined;

	const movieFolders = $derived(folders.filter((f) => f.kind === 'movie'));
	// Hands-off mode needs no Library folder: the movie only goes to the Downloader.
	const noFolder = $derived(needsFolder(movieFolders.length, session.s.handsOff));
	const movieRules = $derived(rules.filter((r) => !r.kinds.length || r.kinds.includes('movie')));

	/** rulesId: the Pick rules a release check judged with, picked here too. oneTap: add at once with the saved choices, then keep the sheet on the created title. gate: the gate the add must send, when the button forces one. */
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
		addOpen = true;
		const d = await savedDefaults.load();
		if (mine !== opens || !addOpen) return;
		titleDefaults = d;
		late = d === null;
		const fromCheck = movieRules.some((r) => r.id === opts.rulesId) ? (opts.rulesId as number) : 0;
		const d2 = titleDefaults ?? builtInDefaults;
		const start = startChoices(fromCheck ? { ...d2, movie: { ...d2.movie, pick_rules_id: fromCheck } } : titleDefaults, folders, rules, 'movie');
		folderId = start.folderId;
		rulesId = start.rulesId;
		keep = start.keep;
		searchOnAdd = choose ? false : upgrade || start.searchOnAdd;
		// The Release gate this browser picked last, while it is still offered.
		const last = loadChoices();
		gate = last.release_gate && gates.some(([g]) => g === last.release_gate) ? last.release_gate : gateDefault;
		const sv = secondVersion(movieRules, movieFolders, folderId);
		byRules = rulesFolder(rules, rulesId, movieFolders, 'movie') === folderId && folderId > 0;
		moreLabel = sv.label;
		moreRules = sv.pick_rules_id;
		moreFolder = sv.library_folder_id;
		const second = defaultSecond(titleDefaults, movieFolders, rules, 'movie');
		more = !!second;
		// Defaults that did not load are left to the server too.
		asDefault = !!second || titleDefaults === null;
		if (second) {
			moreRules = second.rulesId;
			moreFolder = second.folderId || rulesFolder(rules, moreRules, movieFolders, 'movie') || moreFolder;
		}
		moreByRules = rulesFolder(rules, moreRules, movieFolders, 'movie') === moreFolder && moreFolder > 0;
		ready = true;
		void loadPlace();
	}

	// One tap: settle from the saved defaults and send the add at once, with no
	// waiting time. The sheet then keeps the created title. A 409 that leaves
	// the folder to the person opens the full form instead, and its save ends
	// in the same sheet.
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
		editOpen = false;
		addOpen = false;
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
			// The gate: the forced one, else the browser's saved gate while it is
			// still offered, else the server default. Never saved back.
			const last = loadChoices();
			gate = forceGate || (last.release_gate && gates.some(([g]) => g === last.release_gate) ? last.release_gate : gateDefault);
			try {
				const f = await api.get<{ following?: boolean }>(`/metadata/movie/${m.ids.tmdb}/follow`);
				followedBefore = !!f.following;
			} catch {
				// The read failed: leave the follow alone on Undo.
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
			editOpen = true;
			addedCb?.(r.title);
		} catch (err) {
			const p = placeFromConflict(err);
			if (p) {
				// The groups answered now: the full form shows their folders.
				place = p;
				folderId = chooseAfterConflict(p, folderId);
				byPlace = false;
				ready = true;
				addOpen = true;
			} else {
				toasts.push(t('library.movieAdd.failed', { name: m.name }), 'fail', { body: message(err) });
			}
		} finally {
			adding = false;
		}
	}

	// Undo is offered only while the created title has no file and no active download.
	const canUndo = $derived(!!created && !(created.slots ?? []).some((x) => x.file || x.download?.active || x.state === 'downloading' || x.state === 'importing'));

	// A change of Quality or Start looking saves on the created title at once.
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

	// Undo reads the title again first: a file or a download that appeared
	// meanwhile stops it, and nothing is removed.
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
			editOpen = false;
			created = null;
			toasts.push(t('library.movieAdd.undone', { name }), 'ok');
			undoneCb?.();
		} catch (err) {
			toasts.push(t('library.movieAdd.undoFailed', { name }), 'fail', { body: message(err) });
		} finally {
			undoBusy = false;
		}
	}

	// Asks the storage groups where the movie would go under the chosen Pick rules; a manual group starts the choice on its
	// first folder. Only the newest answer counts, and it never changes the Pick rules.
	async function loadPlace() {
		const mine = ++asks;
		if (!grouped(folders, 'movie')) return;
		const p = await placeOf('movie', rulesId);
		if (mine !== asks || !addOpen) return;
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

	// Other Pick rules: the folder set on them, unless one was picked by hand.
	function pickedRules() {
		if (!byHand) {
			({ folderId, byRules } = folderForRules(folderId, byRules, rules, rulesId, movieFolders, 'movie', () => startChoices(titleDefaults, folders, [], 'movie').folderId));
			if (byRules) byPlace = false;
		}
		void loadPlace();
	}

	// The second Version follows the folder set on its Pick rules.
	function pickedMoreRules() {
		({ folderId: moreFolder, byRules: moreByRules } = folderForRules(moreFolder, moreByRules, rules, moreRules, movieFolders, 'movie', () => secondVersion([], movieFolders, folderId).library_folder_id));
	}

	// Folders that answer after the sheet opened: start from the usual folder and Pick rules then.
	$effect(() => {
		if (!ready || folderId || !movieFolders.length) return;
		const start = startChoices(titleDefaults, folders, rules, 'movie');
		folderId = start.folderId;
		rulesId = start.rulesId;
	});

	// Another folder: the saved default Pick rules, else that folder's own, else the first offered.
	function chooseRulesFor(fid: number) {
		const d = titleDefaults ?? builtInDefaults;
		rulesId = startChoices({ ...d, movie: { ...d.movie, library_folder_id: fid } }, folders, rules, 'movie').rulesId;
	}

	// Add for later (#1527): into the Library with nothing kept up to date and no search, so nothing downloads until Download now.
	let later = $state(false);
	async function add(e: SubmitEvent) {
		e.preventDefault();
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
				// A save from the full form after a 409 ends in the same edit sheet.
				created = r.title;
				editRules = r.title.pick_rules_id ?? rulesId;
				editGate = r.title.release_gate ?? gate;
				addOpen = false;
				editOpen = true;
				addedCb?.(r.title);
				return;
			}
			if (!choose && !forLater && !upgrade) void saveSearchChoice('movie', searchOnAdd);
			saveChoices({ release_gate: gate });
			addOpen = false;
			onadded(picked, r.title, choose);
		} catch (err) {
			// A manual storage group leaves the pick to the person: show its folders instead of an error.
			const p = placeFromConflict(err);
			if (p) {
				// The groups answered now: show their folders and let the person pick and add again.
				place = p;
				folderId = chooseAfterConflict(p, folderId);
				byPlace = false;
			} else addError = message(err);
		} finally {
			later = false;
			adding = false;
		}
	}
</script>

<Sheet bind:open={addOpen} title={picked ? t('requests.add.title', { name: picked.name }) : t('requests.addMovie.titleBare')}>
	<MetadataNotice />
	{#if picked && !ready}
		<div class="form-sk" aria-busy="true" aria-label={t('requests.add.loadingDefaults')}>{#each [0, 1, 2] as i (i)}<span class="sk sk-line" style="width: 30%; height: 11px"></span><span class="sk" style="height: 44px; border-radius: var(--r-btn); margin-bottom: 8px"></span>{/each}</div>
	{:else if picked}
		<form id="add-movie" class="sheet-form" onsubmit={add}>
			{#if late}<p class="hint" role="status">{t('requests.add.defaultsLate')}</p>{/if}
			{#if movieFolders.length === 0 && failed}
				<p class="notice warn failed" role="alert"><span>{t('library.import.foldersFailed')}</span><Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button></p>
			{:else if movieFolders.length === 0 && !loaded}
				<div class="form-sk" aria-busy="true" aria-label={t('requests.add.loadingDefaults')}><span class="sk sk-line" style="width: 30%; height: 11px"></span><span class="sk" style="height: 44px; border-radius: var(--r-btn); margin-bottom: 8px"></span></div>
			{:else if noFolder}
				<p class="notice warn">
					<span><Words key="requests.add.noFolder.movie" links={{ a: to('/settings/library-folders') }} linkClass="ul" /></span>
				</p>
			{:else}
				{#if upgrade}<p class="hint" data-testid="upgrade-hint">{t('requests.add.upgradeHint')}</p>{/if}
				{#if movieFolders.length}<div class="field">
					<label for="folder">{t('requests.add.folder')}</label>
					<select id="folder" class="input" bind:value={folderId} onchange={chooseFolder}>
						{#if offersAuto(folders, 'movie', place)}<option value={autoFolder}>{t('requests.add.autoFolder')}</option>{/if}
						{#each movieFolders as f (f.id)}
							<option value={f.id}>{f.label || f.path} ({f.path})</option>
						{/each}
					</select>
					<PlaceNote {place} {folderId} />
				</div>{:else}<p class="hint" data-testid="hands-off-hint">{t('requests.add.handsOff')}</p>{/if}
				<div class="field">
					<label for="rules">{t('requests.add.rules')}</label>
					<select id="rules" class="input" bind:value={rulesId} onchange={pickedRules}>
						{#each movieRules as r (r.id)}
							<option value={r.id}>{r.name}</option>
						{/each}
					</select>
					<span class="hint">{t('requests.add.rulesHint')}</span>
				</div>
				<div class="field">
					<label for="add-tags">{t('requests.add.tags')}</label>
					<TagInput id="add-tags" bind:value={tags} testid="add-tags" />
				</div>
				<div class="field">
					<label for="gate">{t('requests.addMovie.gate')}</label>
					<select id="gate" class="input" bind:value={gate}>
						{#each gates as [g, label] (g)}
							<option value={g}>{label}</option>
						{/each}
					</select>
					<span class="hint">{gates.find(([g]) => g === gate)?.[2]}</span>
				</div>
				<label class="checkline">
					<input type="checkbox" bind:checked={keep} />
					<span><b>{t('requests.add.keep')}</b><br /><span class="hint">{t('requests.addMovie.keepHint')}</span></span>
				</label>
				{#if !choose}<label class="checkline">
					<input type="checkbox" bind:checked={searchOnAdd} />
					<span><b>{t('requests.add.search')}</b><br /><span class="hint">{t('requests.addMovie.searchHint')}</span></span>
				</label>{/if}
				<label class="checkline">
					<input type="checkbox" bind:checked={more} onchange={() => (asDefault = false)} />
					<span><b>{t('requests.add.more')}</b><br /><span class="hint">{t('requests.addMovie.moreHint')}</span></span>
				</label>
				{#if more}
					<fieldset class="more" onchange={() => (asDefault = false)}>
						<legend class="sr-only">{t('requests.add.moreLegend')}</legend>
						<div class="field">
							<label for="more-label">{t('requests.add.moreName')}</label>
							<input id="more-label" class="input" bind:value={moreLabel} maxlength="40" required />
						</div>
						<div class="field">
							<label for="more-rules">{t('requests.add.moreRules')}</label>
							<select id="more-rules" class="input" bind:value={moreRules} onchange={pickedMoreRules}>
								{#each movieRules as r (r.id)}
									<option value={r.id}>{r.name}</option>
								{/each}
							</select>
						</div>
						{#if movieFolders.length}<div class="field">
							<label for="more-folder">{t('requests.add.moreFolder')}</label>
							<select id="more-folder" class="input" bind:value={moreFolder} onchange={() => (moreByRules = false)}>
								{#if grouped(folders, 'movie') && !rulesFolder(rules, moreRules, movieFolders, 'movie')}<option value={autoFolder}>{t('requests.add.mainFolder')}</option>{/if}
								{#each movieFolders as f (f.id)}
									<option value={f.id}>{f.label || f.path} ({f.path})</option>
								{/each}
							</select>
							{#if moreFolder === folderId || moreFolder === autoFolder}<span class="hint">{t('requests.addMovie.sameFolder', { label: moreLabel.trim() || '4K' })}</span>{/if}
						</div>{/if}
					</fieldset>
				{/if}
			{/if}
			<label class="checkline" data-testid="follow-box">
				<input type="checkbox" bind:checked={follow} />
				<span><b>{t('requests.add.follow')}</b><br /><span class="hint">{t('requests.add.followHint')}</span></span>
			</label>
			{#if addError}<p class="form-error" role="alert">{plainReason(addError).text}</p>{/if}
		</form>
	{/if}
	{#snippet footer()}
		<Button variant="plain" onclick={() => (addOpen = false)}>{t('requests.add.cancel')}</Button>
		{#if !choose && !upgrade}<Button variant="secondary" type="submit" form="add-movie" data-testid="add-later" title={t('requests.add.laterHint')} disabled={noFolder || !ready} busy={adding && later} onclick={() => (later = true)}>{t('requests.add.later')}</Button>{/if}
		<Button variant="primary" type="submit" form="add-movie" disabled={noFolder || !ready} busy={adding}>{choose ? t('requests.add.submitChoose') : t('requests.add.submit')}</Button>
	{/snippet}
</Sheet>

<!-- The sheet after a one-tap add: the created title with Quality, Start looking and Undo. Changes save on the title at once. -->
<Sheet bind:open={editOpen} title={t('library.movieAdd.title', { name: created?.name ?? picked?.name ?? '' })}>
	{#if created}
		<p class="mv-status" role="status">{t('library.movieAdd.added', { name: created.name })}</p>
		{#if !searchOnAdd}<p class="hint">{t('library.movieAdd.notSearching')}</p>{/if}
		<div class="field">
			<label for="edit-quality">{t('library.movieAdd.quality')}</label>
			<select id="edit-quality" class="input" bind:value={editRules} onchange={() => void saveEdit('pick_rules_id')} data-testid="edit-quality">
				{#each movieRules as r (r.id)}<option value={r.id}>{r.name}</option>{/each}
			</select>
		</div>
		<div class="field">
			<label for="edit-gate">{t('library.movieAdd.startLooking')}</label>
			<select id="edit-gate" class="input" bind:value={editGate} onchange={() => void saveEdit('release_gate')} data-testid="edit-gate">
				{#each gates as [g, label] (g)}<option value={g}>{label}</option>{/each}
			</select>
		</div>
	{/if}
	{#snippet footer()}
		{#if canUndo}<Button variant="secondary" onclick={undo} busy={undoBusy} data-testid="edit-undo">{t('library.movieAdd.undo')}</Button>{/if}
	{/snippet}
</Sheet>

<style>
	.mv-status { margin: 0 0 var(--s-3); color: var(--text); font: var(--t-body); }
	.failed { flex-wrap: wrap; align-items: center; justify-content: space-between; }
	.sheet-form { display: flex; flex-direction: column; gap: 4px; }
	.notice { display: flex; gap: 8px; margin: 0; padding: 10px 12px; border: 0; border-radius: var(--r-btn); background: var(--surface-2); font: var(--t-callout); }
	.notice.warn { color: var(--text); }
	.form-error { margin: 8px 0 0; color: var(--fail); font: var(--t-callout); }
	.more { margin: 12px 0 0; padding: 12px 0 0 16px; border: 0; border-left: 2px solid var(--line-strong); }
	.notice :global(.ul) { text-decoration: underline; color: var(--text); }
	.form-sk { display: flex; flex-direction: column; gap: 8px; }
</style>
