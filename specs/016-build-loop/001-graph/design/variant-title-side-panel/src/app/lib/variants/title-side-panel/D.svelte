<script lang="ts">
	// D, drawers: one card, one row per kind. A closed drawer already tells
	// what is in it: overlapping faces for the people, the names for the links.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PersonRow from './PersonRow.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import { tmdbSized } from '#lib/ui/library-art.ts';
	import { nextPanelId } from './panel-id.ts';
	import type { TitleSidePanelProps } from './types.ts';

	let { part, streaming = [], cast = [], crew = [], links = [], onseeall }: TitleSidePanelProps = $props();

	const uid = nextPanelId('tspd');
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

<div class="card" class:empty={!showWhere && !showCast && !showLinks}>
	{#if showWhere}
		<section class="where" aria-labelledby="{uid}-where">
			<h2 class="h" id="{uid}-where">{t('discover.titleSide.whereToWatch')}</h2>
			<ul>
				{#each streaming as s (s.id)}
					<li><span class="nm">{s.name}</span><span class="sub">{t('discover.titleSide.subscription')}</span></li>
				{/each}
			</ul>
		</section>
	{/if}
	{#if showCast}
		<details>
			<summary>
				<span class="txt">
					<h2 class="h">{t('discover.titlePage.castAndCrew')}</h2>
					<span class="faces" aria-hidden="true">
						{#each (cast.length ? cast : crew).slice(0, 5) as p (p.name)}
							<span class="face">{#if p.image}<img src={tmdbSized(p.image, 'profile', 40)} alt="" />{:else}<ArtPlaceholder name={p.name} shape="circle" />{/if}</span>
						{/each}
					</span>
				</span>
				<span class="chev" aria-hidden="true"><Icon name="chevronDown" size={20} /></span>
			</summary>
			<div class="body">
				{#if tabbed}<div class="seg"><SegmentedControl options={tabs} bind:value={tab} label={t('discover.titlePage.castAndCrew')} /></div>{/if}
				<ul>
					{#each people as p (p.name)}
						<li><PersonRow person={p} /></li>
					{/each}
				</ul>
				{#if onseeall && part === 'side'}<button type="button" class="all" onclick={onseeall}>{t('ui.shelf.seeAll')}</button>{/if}
			</div>
		</details>
	{/if}
	{#if showLinks}
		<details>
			<summary>
				<span class="txt">
					<h2 class="h">{t('discover.titleSide.relatedLinks')}</h2>
					<span class="preview">{links.map((l) => l.name).join(' · ')}</span>
				</span>
				<span class="chev" aria-hidden="true"><Icon name="chevronDown" size={20} /></span>
			</summary>
			<ul class="body">
				{#each links as l (l.name)}
					<li><a class="out" href={l.href} target="_blank" rel="noopener noreferrer"><span>{l.name}</span><Icon name="arrowUpRight" size={16} /></a></li>
				{/each}
			</ul>
		</details>
	{/if}
</div>

<style>
	.card { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); min-width: 0; overflow: hidden; }
	.card.empty { display: none; }
	.card > * + * { border-block-start: var(--border-w) solid var(--line); }
	ul { list-style: none; margin: 0; padding: 0; }
	.where { padding: var(--s-3) var(--s-4); }
	.where li { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 var(--s-3); }
	.h { margin: 0; font: var(--t-subhead); color: var(--text-muted); }
	.nm { font: var(--t-title3); color: var(--text); }
	.sub { font: var(--t-footnote); color: var(--text-muted); }
	summary { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); padding: var(--s-3) var(--s-4); cursor: pointer; list-style: none; }
	summary::-webkit-details-marker { display: none; }
	summary:hover { background: var(--surface-2); }
	summary:focus-visible { outline: none; box-shadow: inset var(--focus-ring); }
	.txt { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.faces { display: flex; padding-inline-start: var(--s-2); }
	.face { position: relative; width: var(--s-10); height: var(--s-10); margin-inline-start: calc(-1 * var(--s-2)); border: calc(var(--border-w) * 2) solid var(--surface-1); border-radius: 50%; overflow: hidden; }
	.face img { width: 100%; height: 100%; object-fit: cover; }
	.preview { font: var(--t-callout); font-weight: 600; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.chev { flex: none; color: var(--text-muted); transition: transform var(--dur-fast) var(--ease-out); }
	details[open] .chev { transform: rotate(180deg); }
	details[open] .faces, details[open] .preview { display: none; }
	.body { padding: 0 var(--s-2) var(--s-2); }
	.seg { padding: 0 var(--s-2) var(--s-2); }
	.all, .out { display: flex; align-items: center; gap: var(--s-3); width: 100%; min-height: var(--tap); padding: 0 var(--s-2); border: 0; border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-callout); font-weight: 600; text-decoration: none; cursor: pointer; }
	.all { justify-content: center; margin-top: var(--s-1); background: var(--surface-2); }
	.all:hover { background: var(--surface-3); }
	.out { justify-content: space-between; }
	.out:hover { background: var(--surface-2); }
	.all:focus-visible, .out:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.out :global(.icon) { color: var(--text-muted); }
</style>
