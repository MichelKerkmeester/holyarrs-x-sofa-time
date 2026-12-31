<script lang="ts">
	// The title side panel holds the service names, people and links that the
	// page already reads. Empty sections stay out with their headings.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import PersonCircle from '#lib/ui/PersonCircle.svelte';

	type Person = { name: string; role: string; image?: string | null; href?: string };
	type Link = { name: string; href: string };

	let {
		part,
		streaming = [],
		cast = [],
		crew = [],
		links = [],
		onseeall
	}: {
		part: 'side' | 'phone-top' | 'phone-links';
		streaming?: { id: number; name: string }[];
		cast?: Person[];
		crew?: Person[];
		links?: Link[];
		onseeall?: () => void;
	} = $props();

	let tab = $state<'cast' | 'crew'>('cast');
	let tabCast = $state<HTMLButtonElement>();
	let tabCrew = $state<HTMLButtonElement>();
	const shown = $derived(tab === 'crew' && crew.length ? crew : cast);
	function pick(next: 'cast' | 'crew') {
		if (next === 'crew' && !crew.length) return;
		tab = next;
		(next === 'cast' ? tabCast : tabCrew)?.focus();
	}
	function arrows(e: KeyboardEvent) {
		if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
		e.preventDefault();
		pick(tab === 'cast' ? 'crew' : 'cast');
	}
</script>

{#snippet where(id: string)}
	{#if streaming.length}
		<section class="pn-where" data-testid="title-where" aria-labelledby={id}>
			<h2 class="tp-h3" {id}>{t('discover.titleSide.whereToWatch')}</h2>
			<ul class="pn-services">
				{#each streaming as s (s.id)}
					<li><span class="pn-sv">{s.name}</span><span class="pn-sub">{t('discover.titleSide.subscription')}</span></li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

{#snippet castSide(id: string)}
	{#if cast.length}
		<section class="pn-cast" data-testid="title-cast" aria-labelledby={id}>
			<div class="tp-head">
				<h2 class="tp-h3" {id}>{t('discover.titlePage.castAndCrew')}</h2>
				{#if onseeall}<button type="button" class="pn-seeall" onclick={onseeall}>{t('ui.shelf.seeAll')}</button>{/if}
			</div>
			<ul class="pn-rows">
				{#each cast.slice(0, 5) as p (p.name)}
					<li><PersonCircle name={p.name} role={p.role} image={p.image} href={p.href} size={44} /></li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

{#snippet castPhone()}
	{#if cast.length || crew.length}
		<section class="pn-cast" data-testid="title-cast">
			{#if crew.length}
				<div class="pn-tabs" role="tablist" aria-label={t('discover.titlePage.castAndCrew')} onkeydown={arrows}>
					<button bind:this={tabCast} type="button" role="tab" id="pn-tab-cast" aria-selected={tab === 'cast'} aria-controls="pn-panel" class:on={tab === 'cast'} onclick={() => pick('cast')}>{t('discover.titleSide.cast')}</button>
					<button bind:this={tabCrew} type="button" role="tab" id="pn-tab-crew" aria-selected={tab === 'crew'} aria-controls="pn-panel" class:on={tab === 'crew'} onclick={() => pick('crew')}>{t('discover.titleSide.crew')}</button>
				</div>
			{:else}
				<h2 class="tp-h3">{t('discover.titlePage.castAndCrew')}</h2>
			{/if}
			<div class="pn-panel" role="tabpanel" id="pn-panel" aria-labelledby={crew.length ? (tab === 'cast' ? 'pn-tab-cast' : 'pn-tab-crew') : undefined}>
				<ul class="pn-circles">
					{#each shown as p (p.name)}
						<li><PersonCircle name={p.name} role={p.role} image={p.image} href={p.href} size={64} /></li>
					{/each}
				</ul>
			</div>
		</section>
	{/if}
{/snippet}

{#snippet linksCards(id: string, row = false)}
	{#if links.length}
		<section class="pn-links" data-testid="title-links" aria-labelledby={id}>
			<h2 class="tp-h3" {id}>{t('discover.titleSide.relatedLinks')}</h2>
			<ul class="pn-linklist" class:scrolls={row}>
				{#each links as l (l.name)}
					<li><a href={l.href} target="_blank" rel="noopener noreferrer"><span>{l.name}</span><Icon name="arrowUpRight" /></a></li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

{#if part === 'side'}
	{@render where('pn-where-h-side')}
	{@render castSide('pn-cast-h-side')}
	{@render linksCards('pn-links-h-side')}
{:else if part === 'phone-top'}
	{@render where('pn-where-h-phone')}
	{@render castPhone()}
{:else}
	{@render linksCards('pn-links-h-phone', true)}
{/if}

<style>
	section { min-width: 0; }
	.pn-services { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--s-2); }
	.pn-services li { display: flex; flex-direction: column; gap: var(--s-1); padding: var(--s-3) var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-btn); background: var(--surface-1); }
	.pn-sv { font: var(--t-callout); font-weight: 600; color: var(--text); }
	.pn-sub { font: var(--t-footnote); color: var(--text-muted); }
	.pn-seeall { min-height: var(--tap); padding: 0 var(--s-1); border: 0; background: none; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; cursor: pointer; }
	.pn-seeall:hover { color: var(--text); }
	.pn-seeall:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.pn-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.pn-rows :global(.ui-person) {
		display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto auto;
		column-gap: var(--s-3); row-gap: var(--s-1); align-items: center; width: 100%; text-align: start;
		padding: var(--s-2); border-radius: var(--r-btn);
	}
	.pn-rows :global(.ui-person:hover) { background: var(--surface-2); }
	.pn-rows :global(.ui-person .ph) { grid-column: 1; grid-row: 1 / span 2; margin-bottom: 0; }
	.pn-rows :global(.ui-person .n) { grid-column: 2; grid-row: 1; -webkit-line-clamp: 1; line-clamp: 1; }
	.pn-rows :global(.ui-person .r) { grid-column: 2; grid-row: 2; }
	.pn-tabs { display: flex; gap: var(--s-2); margin-bottom: var(--s-3); }
	.pn-tabs button { min-height: var(--tap); padding: 0 var(--s-5); border: 0; border-radius: var(--r-pill); background: none; color: var(--text-muted); font: var(--t-callout); font-weight: 600; cursor: pointer; }
	.pn-tabs button.on { background: var(--surface-2); color: var(--text); }
	.pn-tabs button:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.pn-circles { list-style: none; margin: 0; padding: 0 0 var(--s-1); display: flex; gap: var(--s-4); overflow-x: auto; scrollbar-width: none; }
	.pn-circles::-webkit-scrollbar { display: none; }
	.pn-circles li { flex: none; }
	.pn-linklist { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-2); }
	.pn-linklist.scrolls { display: flex; flex-wrap: nowrap; overflow-x: auto; padding-bottom: var(--s-1); scrollbar-width: none; }
	.pn-linklist.scrolls::-webkit-scrollbar { display: none; }
	.pn-linklist.scrolls li { flex: none; }
	.pn-linklist a { display: flex; align-items: center; gap: var(--s-2); min-height: var(--tap); padding: 0 var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-btn); background: var(--surface-1); color: var(--text); font: var(--t-subhead); font-weight: 600; text-decoration: none; }
	.pn-linklist a:hover { border-color: var(--text-faint); background: var(--surface-2); }
	.pn-linklist a:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.pn-linklist a span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.pn-linklist a :global(.icon) { flex: none; color: var(--text-muted); }
</style>
