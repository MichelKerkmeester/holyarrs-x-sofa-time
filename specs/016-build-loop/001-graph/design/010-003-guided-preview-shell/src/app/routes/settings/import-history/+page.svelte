<script lang="ts">
	// Bring in your history: pick Simkl or Trakt, sign in with a short code, see what was found.
	// The step and the source live in the address (?step=preview&source=simkl), so Back and a reload land on the same step. The sign-in is a sheet, not a step.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { plainMessage as message } from '#lib/core/settings.ts';
	import { to } from '#lib/core/paths.ts';
	import LoadError from '#lib/ui/LoadError.svelte';
	import SettingsCard from '#lib/ui/SettingsCard.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { SourcePick, SignInStep, PreviewSummary, parseStep, stepUrl, statusPath, previewPath, checkPath, type DeviceCode, type ImportPreview, type ImportSource, type SourceStatus } from '#lib/historyimport/index.ts';

	const { step, source } = $derived(parseStep(page.url.searchParams));
	const sourceName = (s: ImportSource) => t(s === 'simkl' ? 'historyimport.simkl' : 'historyimport.trakt');

	let loaded = $state(false);
	let loadError = $state('');
	let blocked = $state(false);
	let statuses = $state<Record<ImportSource, SourceStatus | null>>({ simkl: null, trakt: null });
	let accounts = $state<Partial<Record<ImportSource, string>>>({});
	let watchOff = $state(false);
	let posters = $state<string[]>([]);

	// Step 2: the preview of the chosen source.
	let preview = $state<ImportPreview | null>(null);
	let previewError = $state('');
	let previewLoading = $state(false);
	let switchedOn = $state(false);

	// The sign-in sheet and its poll.
	let sheetOpen = $state(false);
	let chosen = $state<ImportSource>('simkl');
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

	onMount(() => {
		void load();
		void loadPosters();
		return stopPoll;
	});

	// Step 2 reads its preview once the page knows the sources. A preview link for a source that is not signed in goes back to step 1.
	$effect(() => {
		if (!loaded || blocked) return;
		if (step === 'preview') {
			if (!statuses[source]?.signed_in) {
				void goto(stepUrl('source', source), { replaceState: true });
				return;
			}
			if (!preview && !previewLoading && !previewError) void loadPreview();
		}
	});

	// The breadcrumb: Profile, then this page.
	$effect(() => {
		setTopCrumbs({ label: t('historyimport.profile'), href: to('/settings/account') }, t('historyimport.title'));
		return () => setTopCrumbs(null);
	});

	function oncontinue(s: ImportSource) {
		if (statuses[s]?.signed_in) void goto(stepUrl('preview', s));
		else openSignIn(s);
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
				await goto(stepUrl('preview', chosen));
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
		await goto(stepUrl('preview', chosen));
	}

	function closeSheet() {
		stopPoll();
		sheetOpen = false;
		device = null;
		signError = '';
		expired = false;
		pendingOn = false;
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
{:else if step === 'preview'}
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
		<PreviewSummary {preview} {source} {switchedOn} />
	{/if}
{:else}
	<SourcePick {posters} {statuses} {accounts} {watchOff} canSettings={session.can('settings')} bind:selected={chosen} oncontinue={oncontinue} />
{/if}
</div>

<SignInStep bind:open={sheetOpen} source={chosen} {device} busy={signBusy} error={signError} {expired} onstart={retry} onclose={closeSheet} />

<style>
	.page { min-width: 0; }
	@media (max-width: 767px) {
		/* Room below the content for the fixed Continue button above the tab bar. */
		.page { padding-bottom: calc(var(--tabbar, 60px) + env(safe-area-inset-bottom, 0px) + 72px); }
	}
	.loading { display: grid; gap: var(--s-3); padding: var(--s-4) 0; }
	.off { display: flex; align-items: flex-start; gap: var(--s-2); margin: var(--s-4) 0 0; padding: var(--s-3); border-radius: var(--r-btn); background: color-mix(in srgb, var(--wait) 12%, var(--surface-1)); color: var(--wait-text); font: var(--t-callout); }
	.muted { margin: 0; color: var(--text-muted); font: var(--t-body); }
</style>
