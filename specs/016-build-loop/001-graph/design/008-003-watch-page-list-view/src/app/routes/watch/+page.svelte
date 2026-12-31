<script lang="ts">
	// The Watch page: the shows a person is partway through, from GET /api/v1/my/up-next.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { api, message } from '#lib/core/api.ts';
	import { live } from '#lib/core/live.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { searchBody } from '#lib/discover/index.ts';
	import { UpNextRow, saveWatchSort, sortShows, startSort, watchCode, type UpNextAnswer, type UpNextShow, type WatchSort } from '#lib/mediafiles/index.ts';

	let answer = $state<UpNextAnswer | null>(null);
	let failed = $state(false);
	let loading = $state(true);
	let sort = $state<WatchSort>('last');
	// Item ids whose Download press queued a search; their buttons read Searching until the next read.
	let pressed = $state<ReadonlySet<number>>(new Set());
	const canSearch = $derived(session.can('manage_library') && !session.kid);
	const sortWord = $derived(sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => pickSort('last') },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => pickSort('name') }
	]);

	// Choosing the current sort again turns the order round; the pick saves to the account.
	function pickSort(base: 'last' | 'name') {
		const round: WatchSort = base === 'last' ? 'last-asc' : 'name-desc';
		const next: WatchSort = sort === base ? round : base;
		sort = next;
		saveWatchSort(next);
	}

	// One read at a time, at most one every 2 seconds, and only the newest reply is used.
	let seq = 0;
	let lastRead = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function read() {
		lastRead = Date.now();
		const mine = ++seq;
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			if (mine !== seq) return;
			answer = a;
			failed = false;
			// The new states replace the Searching words of earlier presses.
			pressed = new Set();
		} catch {
			if (mine !== seq) return;
			// A failed refresh keeps the list on screen.
			failed = true;
		} finally {
			if (mine === seq) loading = false;
		}
	}

	function scheduleRead() {
		const due = lastRead + 2000 - Date.now();
		if (due <= 0) {
			void read();
			return;
		}
		// One trailing read for the events that arrived in between.
		if (!timer) timer = setTimeout(() => { timer = undefined; void read(); }, due);
	}

	function retry() {
		if (!answer) loading = true;
		void read();
	}

	onMount(() => {
		sort = startSort(page.url.searchParams.get('sort'));
		void read();
		const offs = ['title', 'slot', 'import', 'resync'].map((topic) => live.on(topic, scheduleRead));
		const onVisible = () => {
			if (document.visibilityState === 'visible') scheduleRead();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			offs.forEach((off) => off());
			document.removeEventListener('visibilitychange', onVisible);
			clearTimeout(timer);
		};
	});

	async function download(show: UpNextShow) {
		const code = watchCode(show);
		try {
			const r = await api.post<{ job_ids?: number[]; imports_again?: number }>(`/titles/${show.title_id}/search`, searchBody({ kind: 'episode', item_id: show.next.item_id }));
			if (!r?.job_ids?.length && !r?.imports_again) {
				toasts.push(t('watch.download.none', { name: show.name }), 'warn');
				return;
			}
			toasts.push(t('watch.download.started', { name: show.name, code }), 'info');
			pressed = new Set(pressed).add(show.next.item_id);
		} catch (e) {
			toasts.push(t('watch.download.failed', { name: show.name, code }), 'fail', { body: message(e) });
		}
	}
</script>

<PageHeader title={t('watch.title')} />

{#if loading}
	<div class="list" aria-hidden="true">
		{#each Array.from({ length: 4 }) as _, i (i)}
			<div class="sk-row">
				<span class="sk-pic"><Skeleton shape="poster" /></span>
				<span class="sk-main"><Skeleton lines={2} /></span>
			</div>
		{/each}
	</div>
{:else if failed && !answer}
	<LoadError hasData={false} message={t('watch.loadError')} onretry={retry} busy={loading} />
{:else if answer}
	{#if failed}
		<LoadError hasData message={t('watch.loadError')} onretry={retry} />
	{/if}
	{#if answer.shows.length > 0}
		<div class="head">
			<h2 class="up-next">{t('watch.upNext')}<span class="n">{tn('watch.shows', answer.shows.length)}</span></h2>
			<Menu label={`${t('watch.sortLabel')}: ${sortWord}`} variant="button" width={200} align="end" items={sortItems}>
				{#snippet trigger()}
					<span>{sortWord}</span>
					<Icon name="chevronDown" size={14} />
				{/snippet}
			</Menu>
		</div>
		{#if !answer.enabled}
			<p class="off-note"><Icon name="info" size={16} /><span>{t('watch.watchHistoryOffText')}</span></p>
		{/if}
		<div class="list">
			{#each sortShows(answer.shows, sort) as show (show.title_id)}
				<UpNextRow {show} canSearch={canSearch} searching={pressed.has(show.next.item_id)} onsearch={download} />
			{/each}
		</div>
	{:else if !answer.enabled}
		<EmptyState icon="watch" title={t('watch.watchHistoryOffTitle')} text={t('watch.watchHistoryOffText')} />
	{:else if !answer.linked}
		<EmptyState icon="watch" title={t('watch.notLinkedTitle')} text={t('watch.notLinkedText')} />
	{:else}
		<EmptyState icon="watch" title={t('watch.emptyTitle')} text={t('watch.emptyText')} />
	{/if}
{/if}

<style>
	.head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin-bottom: 12px; }
	.up-next { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.n { margin-inline-start: 10px; color: var(--text-muted); font: var(--t-body); font-weight: 400; }
	.off-note {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 12px;
		padding: 10px 14px;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text-muted);
		font: var(--t-subhead);
	}
	.off-note :global(.icon) { flex: none; }
	.list { border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); overflow: hidden; }
	.sk-row { display: flex; align-items: center; gap: 16px; padding: 12px 16px; }
	.sk-row + .sk-row { border-top: 1px solid var(--line); }
	.sk-pic { flex: none; width: 48px; }
	.sk-main { flex: 1; min-width: 0; }
</style>
