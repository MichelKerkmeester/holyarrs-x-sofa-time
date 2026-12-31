<script lang="ts">
	// The variant part page: one dropped-shows variant alone, chosen by ?v=now
	// or ?v=A to ?v=E. The box with data-part holds the component as people
	// meet it: the Dropped place with a list of three titles and with one
	// title, the drop control on three rows, and the states that matter, each
	// under a small label. The shoot tool crops to data-part. Sheets draw
	// inline here, never over the page: three states draw the whole window
	// form, the rest draw as small fragments.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import DroppedShows from '#lib/mediafiles/DroppedShows.svelte';
	import UpNextRow from '#lib/mediafiles/UpNextRow.svelte';
	import type { DroppedTitle } from '#lib/mediafiles/dropped.ts';
	import type { UpNextAnswer, UpNextShow } from '#lib/mediafiles/watch-view.ts';
	import A from '#lib/variants/dropped-shows/A.svelte';
	import B from '#lib/variants/dropped-shows/B.svelte';
	import C from '#lib/variants/dropped-shows/C.svelte';
	import D from '#lib/variants/dropped-shows/D.svelte';
	import E from '#lib/variants/dropped-shows/E.svelte';

	const variant = $derived(page.url.searchParams.get('v') ?? 'now');
	const Part = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null);

	let shows = $state<UpNextShow[]>([]);
	let titles = $state<DroppedTitle[]>([]);
	let loading = $state(true);

	onMount(async () => {
		try {
			const [a, d] = await Promise.all([api.get<UpNextAnswer>('/my/up-next'), api.get<{ titles: DroppedTitle[] }>('/my/dropped')]);
			shows = a?.shows ?? [];
			titles = d?.titles ?? [];
		} catch {
			// The state answers provide the data; a miss shows an empty box.
		} finally {
			loading = false;
		}
	});

	// The actions are no-ops here; the page only draws the states.
	const noop = () => {};
	const list = $derived(titles.slice(0, 3));
	const single = $derived(titles.slice(0, 1));
	const rowShows = $derived(shows.slice(0, 3));
	const busyShow = $derived(shows[0] ?? null);
	const longTitle = $derived(titles[0] ? { ...titles[0], name: t('watch.variant.longNameExample') } : null);
	const noPosterTitle = $derived(titles[1] ? { ...titles[1], poster: null } : null);
</script>

{#snippet sectionBlock(count: number, open: boolean, items: DroppedTitle[], flags?: { loading?: boolean; failed?: boolean; fragment?: boolean })}
	{#if Part}
		<Part
			home="section"
			{count}
			{open}
			titles={items}
			loading={flags?.loading ?? false}
			failed={flags?.failed ?? false}
			inline={true}
			fragment={flags?.fragment ?? false}
			ontoggle={noop}
			onretry={noop}
			onback={noop}
		/>
	{:else}
		<DroppedShows {count} {open} titles={items} loading={flags?.loading ?? false} failed={flags?.failed ?? false} ontoggle={noop} onretry={noop} onback={noop} />
	{/if}
{/snippet}

{#snippet dropSnippet(show: UpNextShow)}
	{#if Part}
		<Part home="drop" name={show.name} poster={show.poster} ondrop={noop} />
	{:else}
		<DropMenu name={show.name} ondrop={noop} />
	{/if}
{/snippet}

{#snippet busyDrop(show: UpNextShow)}
	{#if Part}
		<Part home="drop" name={show.name} poster={show.poster} dropping={true} ondrop={noop} />
	{:else}
		<DropMenu name={show.name} busy={true} ondrop={noop} />
	{/if}
{/snippet}

{#if loading}
	<div class="box" data-part aria-busy="true">
		<p class="note">{t('frame.layout.loading')}</p>
	</div>
{:else}
	<div class="box" data-part>
		<h1 class="title">{t('watch.variant.title')}</h1>

		<section class="group">
			<h2 class="ds-label">{t('watch.variant.list')}</h2>
			{@render sectionBlock(list.length, true, list)}
		</section>

		<section class="group">
			<h2 class="ds-label">{t('watch.variant.single')}</h2>
			{@render sectionBlock(single.length, true, single)}
		</section>

		<section class="group">
			<h2 class="ds-label">{t('watch.variant.onRow')}</h2>
			<div class="rows">
				{#each rowShows as show (show.title_id)}
					<UpNextRow {show} drop={dropSnippet} />
				{/each}
			</div>
		</section>

		<section class="group">
			<h2 class="ds-label">{t('watch.variant.folded')}</h2>
			{@render sectionBlock(list.length, false, list)}
		</section>

		<section class="group">
			<h2 class="ds-label">{t('watch.variant.loading')}</h2>
			{@render sectionBlock(list.length, true, [], { loading: true, fragment: true })}
		</section>

		<section class="group">
			<h2 class="ds-label">{t('watch.variant.failed')}</h2>
			{@render sectionBlock(list.length, true, [], { failed: true })}
		</section>

		{#if longTitle}
			<section class="group">
				<h2 class="ds-label">{t('watch.variant.longName')}</h2>
				{@render sectionBlock(1, true, [longTitle], { fragment: true })}
			</section>
		{/if}

		{#if noPosterTitle}
			<section class="group">
				<h2 class="ds-label">{t('watch.variant.noPoster')}</h2>
				{@render sectionBlock(1, true, [noPosterTitle], { fragment: true })}
			</section>
		{/if}

		{#if busyShow}
			<section class="group">
				<h2 class="ds-label">{t('watch.variant.busy')}</h2>
				<div class="rows">
					<UpNextRow show={busyShow} drop={busyDrop} />
				</div>
			</section>
		{/if}
	</div>
{/if}

<style>
	.box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	.title {
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	/* The ds- prefix keeps clear of the app's global .label rule. */
	.ds-label {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
	.rows {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		overflow: hidden;
		min-width: 0;
	}
	.rows > :global(* + *) {
		border-top: var(--border-w) solid var(--line);
	}
	.note {
		color: var(--text-muted);
		font: var(--t-body);
	}
</style>
