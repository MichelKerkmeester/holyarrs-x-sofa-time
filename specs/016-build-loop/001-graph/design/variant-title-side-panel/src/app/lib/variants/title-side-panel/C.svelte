<script lang="ts">
	// C, end credits: type only, set around one centre line like the credits
	// after a film. The muted word is on the first side, the name on the other.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SeeAll from './SeeAll.svelte';
	import TextTabs from './TextTabs.svelte';
	import { nextPanelId } from './panel-id.ts';
	import type { TitleSidePanelProps } from './types.ts';

	let { part, streaming = [], cast = [], crew = [], links = [], onseeall }: TitleSidePanelProps = $props();

	const uid = nextPanelId('tspc');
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
			<ul>
				{#each streaming as s (s.id)}
					<li class="line"><span class="nm">{s.name}</span><span class="rl">{t('discover.titleSide.subscription')}</span></li>
				{/each}
			</ul>
		</section>
	{/if}
	{#snippet list()}
		<ul>
			{#each people as p (p.name)}
				<li>
					<svelte:element this={p.href ? 'a' : 'div'} class="line person" href={p.href}><span class="nm">{p.name}</span><span class="rl">{p.role}</span></svelte:element>
				</li>
			{/each}
		</ul>
	{/snippet}
	{#if showCast}
		<section aria-labelledby={tabbed ? undefined : '{uid}-cast'} aria-label={tabbed ? t('discover.titlePage.castAndCrew') : undefined}>
			{#if tabbed}
				<div class="tabs"><TextTabs options={tabs} bind:value={() => tab, (v) => (tab = v as 'cast' | 'crew')} label={t('discover.titlePage.castAndCrew')} idprefix={uid} /></div>
				<div role="tabpanel" id="{uid}-panel" aria-labelledby="{uid}-tab-{tab}">{@render list()}</div>
			{:else}
				<h2 class="h" id="{uid}-cast">{t('discover.titlePage.castAndCrew')}</h2>
				{@render list()}
				{#if onseeall && part === 'side'}<div class="all"><SeeAll onclick={onseeall} /></div>{/if}
			{/if}
		</section>
	{/if}
	{#if showLinks}
		<section aria-labelledby="{uid}-links">
			<h2 class="h" id="{uid}-links">{t('discover.titleSide.relatedLinks')}</h2>
			<ul>
				{#each links as l (l.name)}
					<li><a class="out" href={l.href} target="_blank" rel="noopener noreferrer"><span>{l.name}</span><Icon name="arrowUpRight" size={14} /></a></li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

<style>
	.panel { display: flex; flex-direction: column; gap: var(--s-6); min-width: 0; }
	section { min-width: 0; }
	ul { list-style: none; margin: 0; padding: 0; }
	/* A small heading between two rules. */
	.h { display: flex; align-items: center; gap: var(--s-3); margin: 0 0 var(--s-2); font: var(--t-caption); text-transform: uppercase; letter-spacing: .12em; color: var(--text-muted); text-align: center; justify-content: center; }
	.h::before, .h::after { content: ''; flex: 1; min-width: var(--s-4); border-block-start: var(--border-w) solid var(--line-strong); }
	.line { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--s-4); align-items: baseline; padding-block: var(--s-1); color: var(--text); text-decoration: none; overflow-wrap: break-word; }
	.nm { grid-column: 2; grid-row: 1; font: var(--t-callout); font-weight: 600; text-align: start; }
	.rl { grid-column: 1; grid-row: 1; font: var(--t-subhead); color: var(--text-muted); text-align: end; }
	.person { min-height: var(--tap); align-content: center; border-radius: var(--r-btn); }
	a.person:hover { background: var(--surface-2); }
	a:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.tabs { margin-bottom: var(--s-2); }
	.tabs :global([role='tablist']) { justify-content: center; }
	.all { display: flex; justify-content: center; }
	.out { display: flex; align-items: center; justify-content: center; gap: var(--s-2); min-height: var(--tap); border-radius: var(--r-btn); color: var(--text); font: var(--t-callout); font-weight: 600; text-decoration: none; }
	.out:hover { background: var(--surface-2); }
	.out :global(.icon) { color: var(--text-muted); }
</style>
