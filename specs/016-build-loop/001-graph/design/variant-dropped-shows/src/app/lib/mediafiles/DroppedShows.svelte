<script lang="ts">
	// The Dropped section at the end of the Up next page: a button that folds it
	// with the count, and when open the dropped shows with their Bring back
	// action. The page owns the read, the write and the toasts.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { to } from '#lib/core/paths.ts';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import type { DroppedTitle } from './dropped.ts';

	let {
		count,
		open,
		titles = [],
		loading = false,
		failed = false,
		ontoggle,
		onretry,
		onback
	}: {
		count: number;
		open: boolean;
		titles?: DroppedTitle[];
		loading?: boolean;
		failed?: boolean;
		ontoggle: () => void;
		onretry?: () => void;
		onback: (title: DroppedTitle) => void;
	} = $props();
</script>

{#if count > 0}
	<section class="dropped" data-testid="dropped-section">
		<button class="fold" type="button" aria-expanded={open} data-testid="dropped-fold" onclick={ontoggle}>
			<span>{t('watch.dropped.heading', { n: count })}</span>
			<Icon name={open ? 'chevronUp' : 'chevronDown'} size={16} />
		</button>
		{#if open}
			{#if loading}
				<div class="rows" aria-hidden="true">
					{#each Array.from({ length: 3 }) as _, i (i)}
						<div class="row">
							<span class="pic"><Skeleton shape="poster" /></span>
							<span class="main"><Skeleton lines={2} /></span>
						</div>
					{/each}
				</div>
			{:else if failed}
				<LoadError hasData={false} message={t('watch.dropped.loadError')} onretry={onretry} />
			{:else}
				<div class="rows">
					{#each titles as title (title.tmdb_id || title.ref)}
						<div class="row" data-testid="dropped-row">
							<span class="pic">
								{#if title.poster}<Poster src={title.poster} name={title.name} />{:else}<ArtPlaceholder name={title.name} shape="poster" />{/if}
							</span>
							<div class="main">
								{#if title.title_id}
									<a class="name" href={to(`/library/${title.title_id}`)}>{title.name}</a>
								{:else}
									<span class="name">{title.name || t('watch.dropped.unknown')}</span>
								{/if}
								<p class="on">{t('watch.dropped.on', { date: date(title.dropped_at) })}</p>
							</div>
							<Button
								size="sm"
								variant="secondary"
								aria-label={t('watch.dropped.backAria', { name: title.name || t('watch.dropped.unknown') })}
								onclick={() => onback(title)}
							>
								{t('watch.dropped.back')}
							</Button>
						</div>
					{/each}
				</div>
			{/if}
		{/if}
	</section>
{/if}

<style>
	.dropped { margin-top: 26px; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); overflow: hidden; }
	.fold {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		width: 100%;
		min-height: 44px;
		padding: 10px 16px;
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		text-align: start;
	}
	.fold:hover { background: var(--surface-2); }
	.fold :global(.icon) { color: var(--text-muted); }
	.rows { border-top: 1px solid var(--line); }
	.row { display: flex; align-items: center; gap: 14px; padding: 12px 16px; }
	.row + .row { border-top: 1px solid var(--line); }
	/* Positioned with the poster ratio, so the placeholder of a title without
		art stays inside its own cell instead of filling the page. */
	.pic { flex: none; width: var(--s-12); position: relative; aspect-ratio: var(--poster-ratio); }
	.main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
	.name { color: var(--text); font: var(--t-headline); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
a.name:hover { text-decoration: underline; }
	.on { color: var(--text-muted); font: var(--t-subhead); }
</style>
