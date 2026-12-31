<script lang="ts">
	// Variant C: the day reached leads. The card opens with the reached line set
	// large where the name line stood, and on the page every earned badge is a
	// diary row whose date column stands at the start, so the dates read as
	// memories down the edge rather than audit lines at the end.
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
			<span class="reached-big">{f.reached}</span>
			<span class="title-row">
				<span class="sign" aria-hidden="true"><Icon name={f.sign} size={18} /></span>
				<span class="title">{f.title}</span>
				<span class="count"><Icon name="star" size={14} />{f.count}</span>
			</span>
			<span class="lbar"><ProgressBar value={f.percent} label={f.words} size="sm" /></span>
			<span class="words">{f.words}</span>
		</a>
	{/if}
{:else if failed}
	<LoadError hasData={false} {onretry} />
{:else if !level || !f}
	<div class="loading" aria-hidden="true">
		<Skeleton shape="line" width="45%" height="var(--s-6)" />
		<Skeleton shape="line" width="60%" />
		<Skeleton shape="line" />
		<Skeleton shape="line" />
		<Skeleton shape="line" width="75%" />
	</div>
{:else if level.enabled === false}
	<EmptyState icon="star" title={t('profile.level.offTitle')} text={t('profile.level.offText')} action={{ label: t('profile.edit.button'), href: to('/profile/edit') }} page />
{:else}
	<div class="page">
		{#if !openOnly}
			<header class="head">
				<p class="reached-big">{f.reached}</p>
				<div class="title-row">
					<span class="sign" aria-hidden="true"><Icon name={f.sign} size={20} /></span>
					<h2 class="title">{f.title}</h2>
				</div>
				<span class="lbar"><ProgressBar value={f.percent} label={f.words} size="sm" /></span>
				<p class="words">{f.words}</p>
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
					<ul class="lrows">
						{#each f.near as b (b.id)}
							<li class="lrow near">
								<span class="row-name">{b.title}</span>
								<span class="row-bar"><ProgressBar value={b.percent} label={b.count} size="sm" /></span>
								<span class="row-end">{b.count}</span>
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			{#if f.earned.length > 0}
				<section aria-label={t('profile.level.earnedPlain')}>
					<h3>{f.earnedHeading}</h3>
					<ul class="lrows">
						{#each f.earned as b (b.id)}
							<li class="lrow diary">
								<span class="row-when">{b.reached}</span>
								<span class="row-name">{b.title}<span class="row-line">{b.line}</span></span>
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
							<li class="lrow diary">
								<span class="row-when">{allRowWords(b)}</span>
								<span class="row-name">{b.title}</span>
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
	.reached-big { font: var(--t-title3); letter-spacing: var(--t-title3-track); text-wrap-style: balance; }
	.title-row { display: flex; align-items: center; gap: var(--s-2); min-width: 0; }
	.sign { display: inline-grid; place-items: center; color: var(--text-muted); flex: none; }
	.title { flex: 1; min-width: 0; font: var(--t-callout); font-weight: 600; }
	.count { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--text-muted); font: var(--t-footnote); white-space: nowrap; font-variant-numeric: tabular-nums; }
	.lbar { display: block; }
	.words { color: var(--text-muted); font: var(--t-footnote); }
	.page { display: flex; flex-direction: column; gap: var(--s-5); max-width: 1100px; padding-bottom: var(--s-8); }
	.head { display: flex; flex-direction: column; gap: var(--s-2); padding-bottom: var(--s-4); border-bottom: 1px solid var(--line); }
	.head .reached-big { font: var(--t-title2); letter-spacing: var(--t-title2-track); margin: 0; }
	.head .title { font: var(--t-headline); margin: 0; }
	.head .words { margin: 0; }
	.note { color: var(--text-muted); font: var(--t-callout); margin: 0; }
	h3 { font: var(--t-headline); margin: 0 0 var(--s-2); }
	h4 { font: var(--t-subhead); font-weight: 600; color: var(--text-muted); margin: var(--s-4) 0 var(--s-1); }
	section { display: flex; flex-direction: column; }
	.lrows { list-style: none; margin: 0; padding: 0; }
	.lrow { display: grid; align-items: center; gap: var(--s-1) var(--s-3); padding: var(--s-2) 0; }
	.lrow + .lrow { border-top: 1px solid var(--line); }
	.near { grid-template-columns: 1fr auto; }
	.near .row-name { grid-column: 1 / -1; font: var(--t-callout); font-weight: 600; min-width: 0; }
	.row-bar { display: block; min-width: 0; max-width: 420px; }
	.row-end { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; text-align: end; }
	.diary { grid-template-columns: 140px 1fr; }
	.row-when { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.diary .row-name { font: var(--t-callout); font-weight: 600; min-width: 0; }
	.row-line { display: block; color: var(--text-muted); font: var(--t-footnote); font-weight: 400; }
	.all { display: flex; }
	@media (max-width: 767px) {
		.all :global(.ui-btn) { min-height: var(--tap); }
	}
	.loading { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; }
</style>
