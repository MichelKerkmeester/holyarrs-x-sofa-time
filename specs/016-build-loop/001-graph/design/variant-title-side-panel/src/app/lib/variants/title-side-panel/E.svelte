<script lang="ts">
	// E, capsules: services, people and links are all rounded capsules that
	// flow and fill the line, so a whole cast takes a few short rows.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PersonCircle from '#lib/ui/PersonCircle.svelte';
	import { nextPanelId } from './panel-id.ts';
	import type { TitleSidePanelProps } from './types.ts';

	let { part, streaming = [], cast = [], crew = [], links = [], onseeall }: TitleSidePanelProps = $props();

	const uid = nextPanelId('tspe');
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
			<ul class="flow">
				{#each streaming as s (s.id)}
					<li class="svc"><Icon name="tv" size={18} /><span class="nm">{s.name}</span><span class="sub">{t('discover.titleSide.subscription')}</span></li>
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
			<ul class="flow">
				{#each people as p (p.name)}
					<li class="person"><PersonCircle name={p.name} role={p.role} image={p.image} href={p.href} size={40} /></li>
				{/each}
				{#if onseeall && part === 'side'}
					<li class="more"><button type="button" class="cap" onclick={onseeall}>{t('ui.shelf.seeAll')}<Icon name="chevronRight" size={16} /></button></li>
				{/if}
			</ul>
		</section>
	{/if}
	{#if showLinks}
		<section aria-labelledby="{uid}-links">
			<h2 class="h" id="{uid}-links">{t('discover.titleSide.relatedLinks')}</h2>
			<ul class="flow">
				{#each links as l (l.name)}
					<li><a class="cap" href={l.href} target="_blank" rel="noopener noreferrer">{l.name}<Icon name="arrowUpRight" size={16} /></a></li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

<style>
	.panel { display: flex; flex-direction: column; gap: var(--s-5); min-width: 0; }
	section { min-width: 0; }
	.h { margin: 0 0 var(--s-2); font: var(--t-headline); color: var(--text); }
	.seg { margin-bottom: var(--s-3); }
	.flow { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--s-2); }
	.flow li { min-width: 0; max-width: 100%; }
	.svc { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); min-height: var(--tap); padding: 0 var(--s-4); border-radius: var(--r-pill); background: var(--text); color: var(--bg); }
	.svc .nm { font: var(--t-callout); font-weight: 700; }
	.svc .sub { font: var(--t-footnote); opacity: .72; }
	.person { flex: 1 1 auto; }
	.person :global(.ui-person) { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: var(--s-2); row-gap: 0; align-content: center; align-items: center; width: 100%; height: 100%; padding: var(--s-1); padding-inline-end: var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-pill); background: var(--surface-1); text-align: start; }
	.person :global(a.ui-person:hover) { background: var(--surface-2); border-color: var(--line-strong); }
	.person :global(a.ui-person:focus-visible) { box-shadow: var(--focus-ring); }
	.person :global(.ph) { grid-row: 1 / span 2; margin: 0; }
	.person :global(.n) { grid-column: 2; }
	.person :global(.r) { grid-column: 2; white-space: normal; overflow-wrap: break-word; }
	.cap { display: inline-flex; align-items: center; justify-content: center; gap: var(--s-2); min-height: var(--tap); padding: 0 var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-pill); background: var(--surface-1); color: var(--text); font: var(--t-subhead); font-weight: 600; text-decoration: none; cursor: pointer; }
	.cap:hover { background: var(--surface-2); border-color: var(--line-strong); }
	.cap:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.cap :global(.icon) { color: var(--text-muted); }
	.more { flex: 1 1 auto; display: flex; }
	.more .cap { width: 100%; background: var(--surface-2); min-height: calc(var(--tap) + var(--s-1) * 1); }
	.more :global(.icon):dir(rtl) { transform: scaleX(-1); }
</style>
