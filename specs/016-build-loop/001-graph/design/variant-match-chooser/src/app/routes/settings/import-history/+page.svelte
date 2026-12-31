<script lang="ts">
	// Bring in your history: pick a source, sign in, check what was found, watch the run, see what came across.
	// The step, source and run id live in the address, so Back and a reload land on the same step. The sign-in is a sheet, not a step.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { onMount, tick } from 'svelte';
	import { api, ApiError } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { plainMessage as message } from '#lib/core/settings.ts';
	import { to } from '#lib/core/paths.ts';
	import { createFollower } from '#lib/migrate/index.ts';
	import type { Follower } from '#lib/migrate/poll.ts';
	import LoadError from '#lib/ui/LoadError.svelte';
	import SettingsCard from '#lib/ui/SettingsCard.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import {
		SourcePick,
		SignInStep,
		PreviewStep,
		RunProgress,
		DoneUndo,
		MatchChooser,
		FilePick,
		getMatches,
		listRuns,
		stopRun,
		latestStep,
		stepFromUrl,
		stepUrl,
		statusPath,
		previewPath,
		checkPath,
		runPath,
		readRun,
		sourceNameKey,
		SOFA_TIME_MAX_BYTES,
		type DeviceCode,
		type ImportPreview,
		type ImportRun,
		type ImportSource,
		type SofaNotes,
		type SofaUpload,
		type SourceStatus
	} from '#lib/historyimport/index.ts';
	import A from '#lib/variants/match-chooser/A.svelte';
	import B from '#lib/variants/match-chooser/B.svelte';
	import C from '#lib/variants/match-chooser/C.svelte';
	import D from '#lib/variants/match-chooser/D.svelte';
	import E from '#lib/variants/match-chooser/E.svelte';
	import { MatchControl } from '#lib/variants/match-chooser/control.svelte.ts';

	// The variant switch: ?variant=A to E puts that variant in the place of
	// MatchChooser on the matches step. No parameter keeps the present component.
	const matchVariants = { A, B, C, D, E };
	const variantKey = $derived(page.url.searchParams.get('variant') ?? '');
	const MatchVariant = $derived(variantKey in matchVariants ? matchVariants[variantKey as keyof typeof matchVariants] : null);

	const { step, source, run: runId } = $derived(stepFromUrl(page.url.searchParams));
	const sourceName = (s: ImportSource) => t(sourceNameKey(s));
	// The plain address, without a step, opens the latest run instead of step 1.
	const noStep = $derived(!page.url.searchParams.has('step'));
	let latestState = $state<'idle' | 'loading' | 'done'>('idle');

	let loaded = $state(false);
	let loadError = $state('');
	let blocked = $state(false);
	let statuses = $state<Record<'simkl' | 'trakt', SourceStatus | null>>({ simkl: null, trakt: null });
	let accounts = $state<Partial<Record<'simkl' | 'trakt', string>>>({});
	let watchOff = $state(false);
	let posters = $state<string[]>([]);

	// The check step: the preview of the chosen source. A file brings its preview with the upload answer.
	let preview = $state<ImportPreview | null>(null);
	let previewError = $state('');
	let previewLoading = $state(false);
	let switchedOn = $state(false);
	let notes = $state<SofaNotes | undefined>(undefined);
	let uploadToken = $state<string | undefined>(undefined);
	let chooseAgain = $state(false);

	// The run and done steps: one run, followed while it works.
	let run = $state<ImportRun | null>(null);
	let runLoading = $state(false);
	let runError = $state('');
	let runGone = $state(false);
	let lost = $state(false);
	let stopping = $state(false);
	let follower: Follower | null = null;

	// The done step counts the open titles for the help card. The chooser step reads its own list.
	let openMatches = $state(0);
	let matchesFor = $state(0);

	// A variant on the matches step keeps the present read, pick and save logic in a control.
	let ctl = $state<MatchControl | null>(null);

	// The sign-in sheet and its poll. The chosen card follows the address, so a reload on the file step keeps Sofa Time selected.
	let sheetOpen = $state(false);
	let chosen = $state<ImportSource>(stepFromUrl(page.url.searchParams).source);
	let device = $state<DeviceCode | null>(null);
	let signBusy = $state(false);
	let signError = $state('');
	let expired = $state(false);
	let pendingOn = $state(false);
	let poll: ReturnType<typeof setTimeout> | undefined;

	function stopPoll() {
		if (poll) clearTimeout(poll);
		poll = undefined;
	}

	async function load() {
		loaded = false;
		loadError = '';
		blocked = false;
		try {
			const [simkl, trakt] = await Promise.all([api.get<SourceStatus>(statusPath('simkl')), api.get<SourceStatus>(statusPath('trakt'))]);
			statuses = { simkl, trakt };
			if (!simkl.allowed || !trakt.allowed) {
				blocked = true;
				return;
			}
			// The account name and the owner watch history switch ride on the account-only preview.
			let off = false;
			for (const s of ['simkl', 'trakt'] as const) {
				if (!statuses[s]?.client_id) continue;
				try {
					const p = await api.get<ImportPreview>(previewPath(s, true));
					accounts[s] = p.account;
					if (!p.watch_history_on) off = true;
				} catch {
					// A source the owner has not set up keeps its card disabled.
				}
			}
			watchOff = off;
		} catch (e) {
			loadError = message(e);
		} finally {
			loaded = true;
		}
	}

	async function loadPreview() {
		previewLoading = true;
		previewError = '';
		preview = null;
		try {
			preview = await api.get<ImportPreview>(previewPath(source));
		} catch (e) {
			previewError = message(e);
		} finally {
			previewLoading = false;
		}
	}

	// The header picture: up to 24 posters of the newest titles, like the Settings home. An empty read falls back to this week's trending movies.
	async function loadPosters() {
		try {
			const r = await api.get<{ titles?: { kind?: string; artwork?: string[] }[] }>('/titles?newest=24');
			const list = (r.titles ?? []).filter((x) => (x.kind === 'movie' || x.kind === 'show') && x.artwork?.[0]).slice(0, 24).map((x) => x.artwork![0]);
			if (list.length) {
				posters = list;
				return;
			}
		} catch {
			// The fallback below still gives a wall.
		}
		try {
			const d = await api.get<{ items?: { poster?: string }[] }>('/discover?row=trending&kind=movie');
			posters = [...new Set((d.items ?? []).map((i) => i.poster ?? '').filter(Boolean))].slice(0, 24);
		} catch {
			// No pictures: the header stays plain.
		}
	}

	// One run, read once and then followed every second while it works. A run id that is not there any more says so.
	async function openRun(id: number) {
		follower?.destroy();
		follower = null;
		run = null;
		runError = '';
		runGone = false;
		lost = false;
		runLoading = true;
		try {
			run = await api.get<ImportRun>(runPath(id));
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) runGone = true;
			else runError = message(e);
		} finally {
			runLoading = false;
		}
		if (!run || run.state === 'done' || run.state === 'failed' || run.state === 'undone') return;
		follower = createFollower<ImportRun>({
			get: readRun,
			done: (r) => r.state === 'done' || r.state === 'failed' || r.state === 'undone',
			onTick: (r) => (run = r),
			onEnd: (r) => {
				run = r;
				if (step === 'run') void goto(stepUrl('done', id), { replaceState: true });
			},
			onLost: (e) => {
				if (e instanceof ApiError && e.status === 404) {
					runGone = true;
					follower?.stop();
				} else lost = true;
			},
			onBack: () => (lost = false)
		});
		follower.follow(id);
	}

	onMount(() => {
		void load();
		void loadPosters();
		return () => {
			stopPoll();
			follower?.destroy();
		};
	});

	// The plain address asks for the run list and opens the latest run that is not undone.
	// A skeleton stands until the list arrives, so step 1 never flashes first. A failed read opens step 1.
	$effect(() => {
		if (!loaded || blocked || loadError) return;
		if (!noStep || latestState !== 'idle') return;
		latestState = 'loading';
		listRuns()
			.then((r) => {
				latestState = 'done';
				const next = latestStep(r.runs);
				void goto(stepUrl(next.step, next.run), { replaceState: true });
			})
			.catch(() => {
				latestState = 'done';
				void goto(stepUrl('source'), { replaceState: true });
			});
	});

	// Stop ends the run: the follower sees it end and moves to the done view.
	// A 409 means the run just ended, so it is read again.
	async function stop() {
		if (!run || stopping) return;
		stopping = true;
		try {
			await stopRun(run.id);
		} catch (e) {
			if (e instanceof ApiError && e.status === 409 && run) await openRun(run.id);
			else runError = message(e);
		} finally {
			stopping = false;
		}
	}

	// The check step reads its preview once the page knows the sources. A check link for a source that is not signed in goes back to step 1.
	// A file check link without an upload in memory goes back to step 1 and asks for the file again.
	$effect(() => {
		if (!loaded || blocked) return;
		if (step === 'check') {
			if (source === 'sofa_time') {
				if (!preview) {
					chooseAgain = true;
					void goto(stepUrl('source'), { replaceState: true });
					return;
				}
			} else if (!statuses[source]?.signed_in) {
				void goto(stepUrl('source'), { replaceState: true });
				return;
			} else if (!preview && !previewLoading && !previewError) void loadPreview();
		}
		if ((step === 'run' || step === 'done') && runId && !run && !runLoading && !runError && !runGone) void openRun(runId);
		if ((step === 'run' || step === 'done') && !runId) void goto(stepUrl('source'), { replaceState: true });
		if (step === 'matches' && !runId) void goto(stepUrl('source'), { replaceState: true });
		// A reload that lands on the run step of a finished run moves to its result.
		if (step === 'run' && run && (run.state === 'done' || run.state === 'failed' || run.state === 'undone')) void goto(stepUrl('done', run.id), { replaceState: true });
	});

	// A step change moves focus to the step heading.
	$effect(() => {
		const s = step;
		if (!loaded) return;
		void tick().then(() => document.querySelector<HTMLElement>('[data-step-heading]')?.focus());
	});

	// The done step reads the open match count once per run, for the help card.
	$effect(() => {
		const r = run;
		if (step !== 'done' || !r || r.state !== 'done' || matchesFor === r.id) return;
		matchesFor = r.id;
		openMatches = 0;
		getMatches(r.id)
			.then((l) => {
				if (matchesFor === r.id) openMatches = l.matches.length;
			})
			.catch(() => {});
	});

	// A variant on the matches step reads through the control. Leaving the step
	// drops it, so a return reads the list fresh like the present component does.
	$effect(() => {
		const active = step === 'matches' && runId && MatchVariant ? runId : 0;
		if (active && (!ctl || ctl.runId !== active)) ctl = new MatchControl(active, backToDone);
		else if (!active && ctl) ctl = null;
	});

	// The breadcrumb: Profile, then this page. The chooser step deepens it: this page, then Choose matches.
	// The top bar shows one parent crumb, so the chooser trades the Profile crumb for this page.
	$effect(() => {
		if (step === 'matches') setTopCrumbs({ label: t('historyimport.title'), href: to('/settings/import-history') }, t('historyimport.chooseMatches'));
		else setTopCrumbs({ label: t('historyimport.profile'), href: to('/settings/account') }, t('historyimport.title'));
		return () => setTopCrumbs(null);
	});

	function oncontinue(s: ImportSource) {
		if (s === 'sofa_time') return pickFile();
		chooseAgain = false;
		if (statuses[s]?.signed_in) void goto(stepUrl('check', null, s));
		else openSignIn(s);
	}

	// The Sofa Time card: step 1 stays behind the sheet, and the address says file.
	// The file flow replaces the address entry: a pushed entry would make the top bar name the page
	// you came from as its first crumb, which on this page repeats the page name.
	function pickFile() {
		chosen = 'sofa_time';
		chooseAgain = false;
		void goto(stepUrl('file', null, 'sofa_time'), { replaceState: true });
	}

	// Closing the sheet returns to step 1. A successful upload unmounts the sheet instead, so this never races it.
	function closeFile() {
		if (step === 'file') void goto(stepUrl('source'), { replaceState: true });
	}

	// The upload answer is the preview. Its token confirms the run, its notes stand on the check step.
	function uploaded(answer: SofaUpload) {
		preview = answer;
		notes = answer.notes;
		uploadToken = answer.upload_token;
		chooseAgain = false;
		void goto(stepUrl('check', null, 'sofa_time'), { replaceState: true });
	}

	// A start answered 410 lost its upload: back to the file choice, with the sheet open.
	function rechoose() {
		preview = null;
		notes = undefined;
		uploadToken = undefined;
		chooseAgain = true;
		void goto(stepUrl('file', null, 'sofa_time'), { replaceState: true });
	}

	function openSignIn(s: ImportSource) {
		chosen = s;
		signError = '';
		expired = false;
		pendingOn = false;
		device = null;
		sheetOpen = true;
		void start();
	}

	async function start() {
		stopPoll();
		signBusy = true;
		signError = '';
		expired = false;
		pendingOn = false;
		try {
			device = await api.post<DeviceCode>(statusPath(chosen), {});
			schedulePoll();
		} catch (e) {
			signError = message(e);
			device = null;
		} finally {
			signBusy = false;
		}
	}

	function schedulePoll() {
		stopPoll();
		poll = setTimeout(check, Math.max(device?.interval ?? 5, 1) * 1000);
	}

	async function turnOn(): Promise<boolean> {
		try {
			statuses[chosen] = await api.put<SourceStatus>(statusPath(chosen), { on: true });
			switchedOn = true;
			pendingOn = false;
			return true;
		} catch (e) {
			// A failed switch-on keeps the person on step 1 with Try again.
			signError = message(e);
			pendingOn = true;
			return false;
		}
	}

	async function check() {
		if (!device || !sheetOpen) return;
		try {
			const r = await api.post<{ state: string; status: SourceStatus }>(checkPath(chosen), {});
			statuses[chosen] = r.status;
			if (r.state === 'waiting') return schedulePoll();
			stopPoll();
			if (r.state === 'signed_in') {
				if (!r.status.on && !(await turnOn())) return;
				device = null;
				sheetOpen = false;
				await goto(stepUrl('check', null, chosen));
			} else {
				device = null;
				expired = true;
			}
		} catch {
			// A lost request is tried again at the next tick.
			schedulePoll();
		}
	}

	function retry() {
		if (pendingOn) void turnOn().then((ok) => ok && finish());
		else void start();
	}

	async function finish() {
		device = null;
		sheetOpen = false;
		await goto(stepUrl('check', null, chosen));
	}

	function closeSheet() {
		stopPoll();
		sheetOpen = false;
		device = null;
		signError = '';
		expired = false;
		pendingOn = false;
	}

	// A started run opens its progress; a 409 that names a run opens that run instead.
	function onrun(r: ImportRun) {
		void goto(stepUrl('run', r.id));
	}

	function onconflict(id: number) {
		void goto(stepUrl('run', id));
	}

	// Try again on a failed run goes back to the check step of the same source.
	function retryRun() {
		if (run) void goto(stepUrl('check', null, run.source));
	}

	// The done view opens the chooser for its run.
	function chooseMatches() {
		if (run) void goto(stepUrl('matches', run.id));
	}

	// Leaving the chooser returns to the done view, read fresh: another tab may have resolved titles.
	function backToDone() {
		if (!runId) return;
		run = null;
		openMatches = 0;
		matchesFor = 0;
		void goto(stepUrl('done', runId), { replaceState: true });
	}
</script>

<svelte:head><title>{t('historyimport.title')} · HolyArrs</title></svelte:head>

<div class="page">
	{#if !loaded}
		<div class="loading" aria-busy="true">
			<Skeleton shape="line" lines={2} />
			<Skeleton shape="block" height="120px" />
		</div>
	{:else if loadError}
		<LoadError hasData={false} message={loadError} onretry={load} />
	{:else if blocked}
		<SettingsCard id="hi-blocked" title={t('historyimport.notAllowedTitle')}>
			<p class="muted">{t('historyimport.notAllowedLine')}</p>
		</SettingsCard>
	{:else if noStep && latestState !== 'done'}
		<div class="loading" aria-busy="true">
			<Skeleton shape="line" lines={2} />
			<Skeleton shape="block" height="120px" />
		</div>
	{:else if step === 'check'}
		{#if watchOff}
			<p class="off" role="status"><Icon name="alert" size={18} />{t('historyimport.historyOff')}</p>
		{:else if previewLoading}
			<div class="loading" aria-busy="true">
				<Skeleton shape="line" lines={2} />
				<Skeleton shape="block" height="180px" />
			</div>
		{:else if previewError}
			<LoadError hasData={false} message={previewError} onretry={loadPreview} />
		{:else if preview}
			<PreviewStep {preview} {source} {switchedOn} {notes} {uploadToken} canManage={session.can('manage_library')} {onrun} {onconflict} onrechoose={rechoose} />
		{/if}
	{:else if step === 'run' || step === 'done'}
		{#if runLoading}
			<div class="loading" aria-busy="true">
				<Skeleton shape="line" lines={2} />
				<Skeleton shape="block" height="180px" />
			</div>
		{:else if runGone}
			<SettingsCard id="hi-gone" title={t('historyimport.runGoneTitle')}>
				<p class="muted">{t('historyimport.runGoneLine')}</p>
				<p class="muted"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
			</SettingsCard>
		{:else if runError}
			<LoadError hasData={false} message={runError} onretry={() => runId && openRun(runId)} />
		{:else if run}
			{#if step === 'run' || run.state === 'queued' || run.state === 'running'}
				<RunProgress {run} {lost} {stopping} onstop={stop} />
			{:else}
				<DoneUndo {run} {openMatches} canManage={session.can('manage_library')} onchoose={chooseMatches} onundone={(r) => (run = r)} onretry={retryRun} />
			{/if}
		{/if}
	{:else if step === 'matches'}
		{#if runId}
			{#if MatchVariant && ctl}
				<MatchVariant
					matches={ctl.matches}
					loadError={ctl.loadError}
					gone={ctl.gone}
					picks={ctl.picks}
					saving={ctl.saving}
					saveError={ctl.saveError}
					onpick={(m, tmdb) => ctl?.pick(m, tmdb)}
					onsave={() => ctl?.save()}
					onback={backToDone}
					onretry={() => ctl?.load()}
				/>
			{:else if !MatchVariant}
				<MatchChooser {runId} onDone={backToDone} onBack={backToDone} />
			{/if}
		{/if}
	{:else}
		<SourcePick
			{posters}
			{statuses}
			{accounts}
			{watchOff}
			canSettings={session.can('settings')}
			notice={chooseAgain ? t('historyimport.file.chooseAgain') : ''}
			bind:selected={chosen}
			oncontinue={oncontinue}
			onpickfile={pickFile}
		/>
	{/if}
</div>

{#if step === 'file'}
	<FilePick limitBytes={SOFA_TIME_MAX_BYTES} onuploaded={uploaded} onclose={closeFile} />
{/if}

<SignInStep bind:open={sheetOpen} source={chosen} {device} busy={signBusy} error={signError} {expired} onstart={retry} onclose={closeSheet} />

<style>
	.page { min-width: 0; }
	@media (max-width: 767px) {
		/* Room below the content for the fixed button above the tab bar. The frame already
		   pads the main area for the tab bar, so only the button's own height is added here. */
		.page { padding-bottom: calc(var(--s-8) + var(--s-10) + env(safe-area-inset-bottom, 0px)); }
	}
	.loading { display: grid; gap: var(--s-3); padding: var(--s-4) 0; }
	.off { display: flex; align-items: flex-start; gap: var(--s-2); margin: var(--s-4) 0 0; padding: var(--s-3); border-radius: var(--r-btn); background: color-mix(in srgb, var(--wait) 12%, var(--surface-1)); color: var(--wait-text); font: var(--t-callout); }
	.muted { margin: 0; color: var(--text-muted); font: var(--t-body); }
	.muted a { color: var(--accent-text); }
</style>
