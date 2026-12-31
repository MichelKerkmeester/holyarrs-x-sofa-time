<script lang="ts" module>
	export type RecRow = {
		id: number;
		from: { handle: string; display_name: string; avatar_url: string };
		kind: 'movie' | 'show';
		tmdb_id: string;
		ref: string;
		name: string;
		poster_path: string;
		created_at: string;
		seen_at: string | null;
	};

	export type RecGroup = {
		key: string;
		kind: string;
		tmdb_id: string;
		name: string;
		poster_path: string;
		from: { handle: string; display_name: string }[];
		unseen: boolean;
	};
</script>

<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Shelf from '#lib/ui/Shelf.svelte';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { api } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import { onMount } from 'svelte';

	let rows = $state<RecRow[]>([]);
	let nextCursor = $state('');
	let allOpen = $state(false);
	let moreBusy = $state(false);

	// Rows of one title join into one group, newest sender first.
	function group(rows: RecRow[]): RecGroup[] {
		const map = new Map<string, RecGroup>();
		for (const r of rows) {
			const key = `${r.kind}:${r.tmdb_id}:${r.ref}`;
			let g = map.get(key);
			if (!g) {
				g = { key, kind: r.kind, tmdb_id: r.tmdb_id, name: r.name, poster_path: r.poster_path, from: [], unseen: false };
				map.set(key, g);
			}
			if (!g.from.some((p) => p.handle === r.from.handle)) g.from.push({ handle: r.from.handle, display_name: r.from.display_name });
			if (!r.seen_at) g.unseen = true;
		}
		return [...map.values()];
	}

	const groups = $derived(group(rows));

	async function load() {
		try {
			const r = await api.get<{ recommendations: RecRow[]; next_cursor: string }>('/my/recommendations');
			rows = r.recommendations;
			nextCursor = r.next_cursor;
		} catch {
			// A failed load leaves the block out without an error box, so the feed still reads.
			rows = [];
		}
	}

	async function loadMore() {
		if (moreBusy || !nextCursor) return;
		moreBusy = true;
		try {
			const r = await api.get<{ recommendations: RecRow[]; next_cursor: string }>(`/my/recommendations?cursor=${encodeURIComponent(nextCursor)}`);
			rows = [...rows, ...r.recommendations];
			nextCursor = r.next_cursor;
		} catch {
			// The rows already loaded stay.
		} finally {
			moreBusy = false;
		}
	}

	onMount(() => {
		void load();
	});

	// The column shows the first three titles.
	const shown = $derived(groups.slice(0, 3));
	const countWord = $derived(nextCursor ? t('profiles.recommend.countMore', { n: groups.length }) : t('profiles.recommend.count', { n: groups.length }));

	function personName(p: { handle: string; display_name: string }) {
		return p.display_name || p.handle;
	}

	function byline(g: RecGroup) {
		const names = g.from.map(personName);
		if (names.length === 1) return t('profiles.recommend.by', { name: names[0] });
		if (names.length === 2) return t('profiles.recommend.byTwo', { a: names[0], b: names[1] });
		return t('profiles.recommend.byOthers', { a: names[0], n: names.length - 1 });
	}
</script>

{#if groups.length > 0}
	<section class="rc" data-testid="recommended">
		<Shelf title={t('profiles.recommend.toYou')} seeAll={countWord} onseeall={() => (allOpen = true)} items={shown} key={(g: RecGroup) => g.key} item="150px">
			{#snippet card(g: RecGroup)}
				<div class="rc-card">
					<PosterCard title={g.name} href={to(`/title/${g.kind}/${g.tmdb_id}`)} image={g.poster_path} subtitle={byline(g)} kind={g.kind as 'movie' | 'show'} />
					{#if g.unseen}<span class="rc-dot" aria-hidden="true"></span>{/if}
				</div>
			{/snippet}
		</Shelf>
	</section>

	<Sheet bind:open={allOpen} title={t('profiles.recommend.toYou')} size="sm">
		<div class="rc-all">
			{#each groups as g (g.key)}
				<a class="rc-row" href={to(`/title/${g.kind}/${g.tmdb_id}`)}>
					<img src={g.poster_path} alt="" />
					<span class="rc-who">
						<b>{g.name}</b>
						<span class="rc-by">{byline(g)}</span>
					</span>
					{#if g.unseen}<span class="rc-dot" aria-hidden="true"></span>{/if}
				</a>
			{/each}
		</div>
		{#snippet footer()}
			{#if nextCursor}
				<Button variant="secondary" busy={moreBusy} onclick={() => void loadMore()}>{t('profiles.following.loadMore')}</Button>
			{/if}
		{/snippet}
	</Sheet>
{/if}

<style>
	.rc { padding: 0 0 8px; }
	.rc-card { position: relative; }
	.rc-dot { position: absolute; top: 6px; inset-inline-start: 6px; width: 10px; height: 10px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 2px var(--bg); }
	.rc-all { display: grid; gap: 6px; }
	.rc-row { position: relative; display: flex; align-items: center; gap: 12px; min-height: var(--tap); padding: 8px 12px; border-radius: var(--r-btn); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); color: var(--text); text-decoration: none; }
	.rc-row img { width: 40px; height: 60px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
	.rc-who { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
	.rc-who b { font: var(--t-callout); font-weight: 600; }
	.rc-by { color: var(--text-muted); font: var(--t-footnote); }
	.rc-row .rc-dot { position: static; box-shadow: none; flex: none; }
</style>
