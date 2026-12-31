<script lang="ts">
	// Up to three titles of the own Watchlist that are not on this list yet, each with one + Add.
	// The add only puts the title on the list; it starts no download and no request.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { addListItem, stateWord, type ListAnswer, type ListItem, type SearchResult } from './personal-lists.ts';

	let { title, list, items }: { title: string; list: ListAnswer; items: ListItem[] } = $props();

	let added = $state<Set<number>>(new Set());
	let busyId = $state<number | null>(null);

	const resultOf = (i: ListItem): SearchResult => ({
		key: `${i.kind}:${i.tmdb_id || i.ref}`,
		kind: i.kind,
		name: i.name,
		year: i.year,
		poster: i.poster,
		tmdb_id: i.tmdb_id,
		ref: i.ref
	});

	const line = (i: ListItem) =>
		`${t('requests.personalLists.resultLine', { kind: t(i.kind === 'movie' ? 'requests.personalLists.movie' : 'requests.personalLists.show'), year: i.year ?? '' })} ${stateWord(i, t)}`;

	async function add(i: ListItem) {
		if (busyId !== null || added.has(i.id)) return;
		busyId = i.id;
		try {
			await addListItem(list.id, resultOf(i));
			added = new Set([...added, i.id]);
			toasts.push(t('requests.personalLists.addedName', { name: i.name }), 'ok');
		} catch {
			toasts.push(t('requests.personalLists.addFailed'), 'fail');
		} finally {
			busyId = null;
		}
	}
</script>

{#if items.length > 0}
	<section class="suggest">
		<h2>{title}</h2>
		<div class="rows">
			{#each items as i (i.id)}
				<div class="row">
					<span class="poster">
						{#if i.poster}<img src={i.poster} alt="" loading="lazy" />{:else}<ArtPlaceholder name={i.name} shape="poster" />{/if}
					</span>
					<span class="text">
						<span class="name">{i.name}</span>
						<span class="line">{line(i)}</span>
					</span>
					{#if added.has(i.id)}
						<Button variant="secondary" size="sm" icon="check" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: i.name })} onclick={() => {}}>
							{t('requests.personalLists.added')}
						</Button>
					{:else}
						<Button variant="primary" size="sm" icon="plus" busy={busyId === i.id} aria-label={t('requests.personalLists.addName', { name: i.name })} onclick={() => void add(i)}>
							{t('requests.personalLists.add')}
						</Button>
					{/if}
				</div>
			{/each}
		</div>
	</section>
{/if}

<style>
	.suggest {
		margin-top: var(--s-5);
	}
	h2 {
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		margin-top: var(--s-3);
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		min-height: 72px;
	}
	.poster {
		position: relative;
		flex: none;
		width: 48px;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
</style>
