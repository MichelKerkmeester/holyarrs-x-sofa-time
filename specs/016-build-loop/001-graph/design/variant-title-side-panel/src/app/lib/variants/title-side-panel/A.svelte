<script lang="ts">
	// A, grouped lists: each kind is one inset group under its own heading.
	// Every row has a mark at the start, two lines, and a sign of where it
	// leads. See all closes the cast group as its last row.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PersonRow from './PersonRow.svelte';
	import { nextPanelId } from './panel-id.ts';
	import type { TitleSidePanelProps } from './types.ts';

	let { part, streaming = [], cast = [], crew = [], links = [], onseeall }: TitleSidePanelProps = $props();

	const uid = nextPanelId('tspa');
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
			<ul class="group">
				{#each streaming as s (s.id)}
					<li class="row svc">
						<span class="mark" aria-hidden="true"><Icon name="tv" size={20} /></span>
						<span class="two"><span class="nm">{s.name}</span><span class="sub">{t('discover.titleSide.subscription')}</span></span>
					</li>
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
			<div class="group">
				<ul>
					{#each people as p (p.name)}
						<li class="person">
							<PersonRow person={p} />
							{#if p.href}<span class="go" aria-hidden="true"><Icon name="chevronRight" size={16} /></span>{/if}
						</li>
					{/each}
				</ul>
				{#if onseeall && part === 'side'}
					<button type="button" class="row act all" onclick={onseeall}><span>{t('ui.shelf.seeAll')}</span><Icon name="chevronRight" size={16} /></button>
				{/if}
			</div>
		</section>
	{/if}
	{#if showLinks}
		<section aria-labelledby="{uid}-links">
			<h2 class="h" id="{uid}-links">{t('discover.titleSide.relatedLinks')}</h2>
			<ul class="group">
				{#each links as l (l.name)}
					<li><a class="row act" href={l.href} target="_blank" rel="noopener noreferrer"><span>{l.name}</span><Icon name="arrowUpRight" size={16} /></a></li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

<style>
	.panel { display: flex; flex-direction: column; gap: var(--s-5); min-width: 0; }
	section { min-width: 0; }
	ul { list-style: none; margin: 0; padding: 0; }
	.h { margin: 0 0 var(--s-2); padding-inline: var(--s-4); font: var(--t-subhead); font-weight: 600; color: var(--text-muted); }
	.group { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); overflow: hidden; }
	.seg { margin-bottom: var(--s-3); }
	.row { display: flex; align-items: center; gap: var(--s-3); min-height: var(--tap); padding: 0 var(--s-4); }
	li + li > .row, li.row + li.row { border-block-start: var(--border-w) solid var(--line); }
	.svc { padding-block: var(--s-3); padding-inline-start: var(--s-3); }
	.mark { display: grid; place-items: center; flex: none; width: var(--tap); height: var(--tap); border-radius: 50%; background: var(--surface-2); color: var(--text); }
	.two { display: flex; flex-direction: column; min-width: 0; }
	.nm { font: var(--t-callout); font-weight: 600; color: var(--text); }
	.sub { font: var(--t-footnote); color: var(--text-muted); }
	.person { position: relative; }
	/* The hairline starts after the face, so the faces read as one column. */
	.person + .person::before { content: ''; position: absolute; inset-block-start: 0; inset-inline: calc(var(--s-3) + var(--tap) + var(--s-3)) 0; border-block-start: var(--border-w) solid var(--line); }
	.person :global(.ui-person) { padding: var(--s-2) var(--s-8) var(--s-2) var(--s-3); padding-inline: var(--s-3) var(--s-8); border-radius: 0; }
	.person :global(a.ui-person:focus-visible) { box-shadow: inset var(--focus-ring); background: var(--surface-2); }
	.go { position: absolute; inset-inline-end: var(--s-4); inset-block: 0; display: grid; place-items: center; color: var(--text-faint); pointer-events: none; }
	.act { width: 100%; justify-content: space-between; border: 0; background: none; color: var(--text); font: var(--t-callout); font-weight: 600; text-align: start; text-decoration: none; cursor: pointer; }
	.act:hover { background: var(--surface-2); }
	.act:focus-visible { outline: none; box-shadow: inset var(--focus-ring); background: var(--surface-2); }
	.act span { min-width: 0; }
	.act :global(.icon) { flex: none; color: var(--text-faint); }
	.all { border-block-start: var(--border-w) solid var(--line); }
	.go :global(.icon):dir(rtl), .all :global(.icon):dir(rtl) { transform: scaleX(-1); }
</style>
