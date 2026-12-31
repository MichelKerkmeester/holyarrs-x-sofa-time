<script lang="ts">
	// Variant E: words carry everything. The card gives the percent words the
	// strong line and keeps the sign as a small quiet icon, and the page is
	// boxless with no icon on any badge: the near ones stand as plain blocks
	// with their count in words, and the earned ones as a calm index of names
	// with the day small under each. The eye sees the words first, then names.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { allRowWords, levelFacts, type LevelBadgesProps } from './types.ts';

	let { place, level, failed = false, onretry, href, allOpen = false, openOnly = false }: LevelBadgesProps = $props();

	let open = $state(allOpen);
	const f = $derived(level ? levelFacts(level, place) : null);
</script>

{#if place === 'card'}
	{#if level && f && level.enabled !== false}
		<a class="lvl-card" {href}>
			<span class="title-row">
				<span class="sign" aria-hidden="true"><Icon name={f.sign} size={18} /></span>
				<span class="title">{f.title}</span>
			</span>
			<span class="words">{f.words}</span>
			<span class="lbar"><ProgressBar value={f.percent} label={f.words} size="sm" /></span>
			<span class="foot">
				<span class="reached">{f.reached}</span>
				<span class="count"><Icon name="star" size={14} />{f.count}</span>
			</span>
		</a>
	{/if}
{:else if failed}
	<LoadError hasData={false} {onretry} />
{:else if !level || !f}
	<div class="loading" aria-hidden="true">
		<Skeleton shape="line" width="40%" />
		<Skeleton shape="line" width="55%" />
		<Skeleton shape="line" />
		<Skeleton shape="line" />
		<Skeleton shape="line" width="70%" />
	</div>
{:else if level.enabled === false}
	<EmptyState icon="star" title={t('profile.level.offTitle')} text={t('profile.level.offText')} action={{ label: t('profile.edit.button'), href: to('/profile/edit') }} page />
{:else}
	<div class="page">
		{#if !openOnly}
			<header class="head">
				<div class="title-row">
					<span class="sign" aria-hidden="true"><Icon name={f.sign} size={20} /></span>
					<h2 class="title">{f.title}</h2>
				</div>
				<p class="words">{f.words}</p>
				<span class="lbar"><ProgressBar value={f.percent} label={f.words} size="sm" /></span>
				<p class="reached">{f.reached}</p>
			</header>

			{#if f.partial}
				<p class="note">{t('profile.level.partial')}</p>
			{/if}
			{#if f.noneEarned}
				<p class="note">{t('profile.level.noneEarned')}</p>
			{/if}

			{#if f.near.length > 0}
				<section aria-label={f.nearHead}>
					<h3>{f.nearHead}</h3>
					<ul class="near">
						{#each f.near as b (b.id)}
							<li class="block">
								<span class="block-name">{b.title}</span>
								<span class="block-words">{b.count}</span>
								<span class="block-bar"><ProgressBar value={b.percent} label={b.count} size="sm" /></span>
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			{#if f.earned.length > 0}
				<section aria-label={t('profile.level.earnedPlain')}>
					<h3>{f.earnedHeading}</h3>
					<ul class="index">
						{#each f.earned as b (b.id)}
							<li class="cell">
								<span class="cell-name">{b.title}</span>
								<span class="cell-line">{b.line}</span>
								<span class="cell-when">{b.reached}</span>
							</li>
						{/each}
					</ul>
				</section>
			{/if}
		{/if}

		<div class="all">
			<Button variant="secondary" iconAfter={open ? 'chevronUp' : 'chevronDown'} onclick={() => (open = !open)}>{t('profile.level.all')}</Button>
		</div>
		{#if open}
			<section class="all-open" aria-label={t('profile.level.all')}>
				{#each f.families as fam (fam.family)}
					<h4>{fam.name}</h4>
					<ul class="lrows">
						{#each fam.badges as b (b.id)}
							<li class="lrow">
								<span class="row-name">{b.title}</span>
								<span class="row-end">{allRowWords(b)}</span>
							</li>
						{/each}
					</ul>
				{/each}
			</section>
		{/if}
	</div>
{/if}

<style>
	.lvl-card {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--theme-card, 0 0 0 1px var(--line));
		padding: var(--s-4);
		color: var(--text);
		text-decoration: none;
	}
	.lvl-card:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.title-row { display: flex; align-items: center; gap: var(--s-2); min-width: 0; }
	.sign { display: inline-grid; place-items: center; color: var(--text-muted); flex: none; }
	.title { font: var(--t-callout); font-weight: 600; min-width: 0; }
	.words { font: var(--t-body); }
	.lbar { display: block; }
	.foot { display: flex; justify-content: space-between; align-items: baseline; gap: var(--s-2); color: var(--text-muted); font: var(--t-footnote); }
	.count { display: inline-flex; align-items: center; gap: var(--s-1); white-space: nowrap; font-variant-numeric: tabular-nums; }
	.page { display: flex; flex-direction: column; gap: var(--s-5); max-width: 1100px; padding-bottom: var(--s-8); }
	.head { display: flex; flex-direction: column; gap: var(--s-2); padding-bottom: var(--s-4); border-bottom: 1px solid var(--line); }
	.head .title { font: var(--t-headline); margin: 0; }
	.head .words { margin: 0; }
	.head .reached { margin: 0; color: var(--text-muted); font: var(--t-footnote); }
	.note { color: var(--text-muted); font: var(--t-callout); margin: 0; }
	h3 { font: var(--t-headline); margin: 0 0 var(--s-3); }
	h4 { font: var(--t-subhead); font-weight: 600; color: var(--text-muted); margin: var(--s-4) 0 var(--s-1); }
	section { display: flex; flex-direction: column; }
	.near { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr; gap: var(--s-4); }
	.block { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.block-name { font: var(--t-callout); font-weight: 600; }
	.block-words { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.block-bar { display: block; }
	.index { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr; }
	.cell { display: flex; flex-direction: column; gap: var(--s-1); padding: var(--s-2) 0; min-width: 0; border-top: 1px solid var(--line); }
	.cell-name { font: var(--t-callout); font-weight: 600; overflow-wrap: anywhere; }
	.cell-line, .cell-when { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.lrows { list-style: none; margin: 0; padding: 0; }
	.lrow { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: var(--s-1) var(--s-3); padding: var(--s-2) 0; }
	.lrow + .lrow { border-top: 1px solid var(--line); }
	.row-name { min-width: 0; font: var(--t-callout); }
	.row-end { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; text-align: end; }
	.all { display: flex; }
	@media (max-width: 767px) {
		.all :global(.ui-btn) { min-height: var(--tap); }
	}
	@media (min-width: 768px) {
		.near { grid-template-columns: repeat(3, 1fr); }
		.index { grid-template-columns: repeat(2, 1fr); column-gap: var(--s-6); }
	}
	.loading { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; }
</style>
