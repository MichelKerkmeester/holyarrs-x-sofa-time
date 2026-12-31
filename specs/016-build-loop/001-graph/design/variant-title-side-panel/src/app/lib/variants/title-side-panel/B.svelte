<script lang="ts">
	// B, portrait wall: people are tall portraits, three across beside the
	// hero and four across on a phone, so faces carry the column. See all is
	// the last tile of the wall.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PersonCircle from '#lib/ui/PersonCircle.svelte';
	import { nextPanelId } from './panel-id.ts';
	import type { TitleSidePanelProps } from './types.ts';

	let { part, streaming = [], cast = [], crew = [], links = [], onseeall }: TitleSidePanelProps = $props();

	const uid = nextPanelId('tspb');
	let tab = $state<'cast' | 'crew'>(cast.length || !crew.length ? 'cast' : 'crew');
	const showWhere = $derived(part !== 'phone-links' && streaming.length > 0);
	const showCast = $derived(part === 'side' ? cast.length > 0 : part === 'phone-top' && (cast.length > 0 || crew.length > 0));
	const showLinks = $derived(part !== 'phone-top' && links.length > 0);
	const tabbed = $derived(part === 'phone-top' && crew.length > 0);
	const people = $derived(part === 'side' ? cast.slice(0, 5) : (tab === 'crew' && crew.length) || !cast.length ? crew : cast);
	const tabs = $derived([
		{ value: 'cast' as const, label: t('discover.titleSide.cast') },
		{ value: 'crew' as const, label: t('discover.titleSide.crew') }
	]);
</script>

<div class="panel">
	{#if showWhere}
		<section aria-labelledby="{uid}-where">
			<h2 class="h" id="{uid}-where">{t('discover.titleSide.whereToWatch')}</h2>
			<ul class="services">
				{#each streaming as s (s.id)}
					<li><span class="big">{s.name}</span><span class="sub">{t('discover.titleSide.subscription')}</span></li>
				{/each}
			</ul>
		</section>
	{/if}
	{#if showCast}
		<section aria-labelledby={tabbed ? undefined : '{uid}-cast'} aria-label={tabbed ? t('discover.titlePage.castAndCrew') : undefined}>
			{#if tabbed}
				<div class="seg"><SegmentedControl options={tabs} bind:value={tab} label={t('discover.titlePage.castAndCrew')} /></div>
			{:else}
				<h2 class="h" id="{uid}-cast">{t('discover.titlePage.castAndCrew')}</h2>
			{/if}
			<ul class="wall">
				{#each people as p (p.name)}
					<li><PersonCircle name={p.name} role={p.role} image={p.image} href={p.href} size={128} /></li>
				{/each}
				{#if onseeall && part === 'side'}
					<li>
						<button type="button" class="more" onclick={onseeall}>
							<span class="tile" aria-hidden="true"><Icon name="people" size={24} /></span>
							<span class="more-t">{t('ui.shelf.seeAll')}</span>
						</button>
					</li>
				{/if}
			</ul>
		</section>
	{/if}
	{#if showLinks}
		<section aria-labelledby="{uid}-links">
			<h2 class="h" id="{uid}-links">{t('discover.titleSide.relatedLinks')}</h2>
			<ul class="links">
				{#each links as l (l.name)}
					<li><a href={l.href} target="_blank" rel="noopener noreferrer"><Icon name="arrowUpRight" size={16} /><span>{l.name}</span></a></li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

<style>
	.panel { display: flex; flex-direction: column; gap: var(--s-5); min-width: 0; }
	section { min-width: 0; }
	ul { list-style: none; margin: 0; padding: 0; }
	.h { margin: 0 0 var(--s-3); font: var(--t-headline); color: var(--text); }
	.services { display: grid; grid-template-columns: repeat(auto-fit, minmax(calc(var(--s-16) * 2), 1fr)); gap: var(--s-2); }
	.services li { display: flex; flex-direction: column; padding: var(--s-3) var(--s-4); border-radius: var(--r-card); background: var(--surface-2); }
	.big { font: var(--t-title3); color: var(--text); }
	.sub { font: var(--t-footnote); color: var(--text-muted); }
	.seg { margin-bottom: var(--s-3); }
	.wall { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s-4) var(--s-2); align-items: start; }
	@media (max-width: 767px) { .wall { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
	.wall li { min-width: 0; }
	.wall :global(.ui-person) { width: 100%; align-items: stretch; text-align: start; gap: 0; }
	.wall :global(.ui-person .ph) { width: 100%; height: auto; aspect-ratio: 4 / 5; border-radius: var(--r-card); margin-bottom: var(--s-2); }
	.wall :global(.ui-person .aph), .wall :global(.ui-person .ph.sk) { border-radius: var(--r-card); }
	.wall :global(.ui-person .n) { font: var(--t-subhead); font-weight: 600; }
	.wall :global(.ui-person .r) { white-space: normal; overflow-wrap: break-word; }
	.more { display: flex; flex-direction: column; width: 100%; gap: var(--s-2); padding: 0; border: 0; background: none; color: var(--text); text-align: start; cursor: pointer; border-radius: var(--r-card); }
	.tile { display: grid; place-items: center; width: 100%; aspect-ratio: 4 / 5; border: var(--border-w) solid var(--line-strong); border-radius: var(--r-card); color: var(--text-muted); }
	.more:hover .tile { background: var(--surface-2); color: var(--text); }
	.more:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.more-t { font: var(--t-subhead); font-weight: 600; }
	.links { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-2); }
	.links a { display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; gap: var(--s-2); height: 100%; min-height: var(--s-16); padding: var(--s-3); border: var(--border-w) solid var(--line); border-radius: var(--r-card); color: var(--text); font: var(--t-subhead); font-weight: 600; text-decoration: none; }
	.links a:hover { background: var(--surface-2); border-color: var(--line-strong); }
	.links a:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.links a :global(.icon) { align-self: flex-end; color: var(--text-muted); }
</style>
