<script lang="ts">
	// Variant A: the level percent rides a ring with the number at its centre,
	// beside a thin bar, and every badge is a quiet hairline row with its count
	// or date at the far end. No boxes and no per-row icons; the ring is the one
	// shape in the form. The eye sees the ring first, then the rows.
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

{#snippet ring(big: boolean)}
	<span class="ring" class:big aria-hidden="true">
		<svg viewBox="0 0 64 64">
			<circle class="track" cx="32" cy="32" r="28" pathLength="100" />
			<circle class="fill" cx="32" cy="32" r="28" pathLength="100" stroke-dasharray="100" stroke-dashoffset={f ? 100 - f.percent : 100} />
		</svg>
		{#if f}<span class="ring-num">{t('profile.level.percent', { percent: f.percent })}</span>{/if}
	</span>
{/snippet}

{#if place === 'card'}
	{#if level && f && level.enabled !== false}
		<a class="lvl-card" {href}>
			{@render ring(false)}
			<span class="title"><span class="sign" aria-hidden="true"><Icon name={f.sign} size={14} /></span>{f.title}</span>
			<span class="words">{f.words}</span>
			<span class="foot">
				<span class="reached">{f.reached}</span>
				<span class="count"><Icon name="star" size={14} />{f.count}</span>
			</span>
			<span class="lbar"><ProgressBar value={f.percent} label={f.words} size="sm" /></span>
		</a>
	{/if}
{:else if failed}
	<LoadError hasData={false} {onretry} />
{:else if !level || !f}
	<div class="loading" aria-hidden="true">
		<div class="load-head">
			<Skeleton shape="circle" />
			<span class="load-lines"><Skeleton shape="line" width="55%" /><Skeleton shape="line" width="35%" /></span>
		</div>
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
				{@render ring(true)}
				<div class="head-text">
					<h2 class="title"><span class="sign" aria-hidden="true"><Icon name={f.sign} size={18} /></span>{f.title}</h2>
					<p class="words">{f.words}</p>
					<p class="reached">{f.reached}</p>
				</div>
				<span class="lbar"><ProgressBar value={f.percent} label={f.words} size="sm" /></span>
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
							<li class="lrow">
								<span class="row-name">{b.title}</span>
								<span class="row-end">{b.count}</span>
								<span class="row-bar"><ProgressBar value={b.percent} label={b.count} size="sm" /></span>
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
							<li class="lrow">
								<span class="row-name">{b.title}<span class="row-line">{b.line}</span></span>
								<span class="row-end">{b.reached}</span>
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
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: var(--s-2) var(--s-4);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--theme-card, 0 0 0 1px var(--line));
		padding: var(--s-4);
		color: var(--text);
		text-decoration: none;
	}
	.lvl-card:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.ring { position: relative; display: grid; place-items: center; width: var(--s-16); height: var(--s-16); grid-column: 1; grid-row: 1 / span 3; }
	.ring.big { width: calc(var(--s-16) + var(--s-8)); height: calc(var(--s-16) + var(--s-8)); }
	.ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
	:global([dir='rtl']) .ring svg { transform: rotate(-90deg) scaleX(-1); }
	.ring circle { fill: none; stroke-width: calc(var(--s-1) * 1.5); }
	.track { stroke: var(--surface-3); }
	.fill { stroke: var(--accent); stroke-linecap: round; transition: stroke-dashoffset var(--dur-slow) var(--ease-out); }
	.ring-num { position: absolute; font: var(--t-footnote); font-weight: 600; font-variant-numeric: tabular-nums; color: var(--text); }
	.ring.big .ring-num { font: var(--t-headline); }
	.title { grid-column: 2; grid-row: 1; display: flex; align-items: center; gap: var(--s-1); font: var(--t-callout); font-weight: 600; min-width: 0; }
	.sign { display: inline-grid; place-items: center; color: var(--text-muted); flex: none; }
	.words { grid-column: 2; grid-row: 2; color: var(--text-muted); font: var(--t-footnote); margin: 0; }
	.foot { grid-column: 2; grid-row: 3; display: flex; justify-content: space-between; align-items: baseline; gap: var(--s-2); color: var(--text-muted); font: var(--t-footnote); min-width: 0; }
	.count { display: inline-flex; align-items: center; gap: var(--s-1); white-space: nowrap; font-variant-numeric: tabular-nums; }
	.lbar { grid-column: 1 / -1; grid-row: 4; display: block; }
	.page { display: flex; flex-direction: column; gap: var(--s-5); max-width: 1100px; padding-bottom: var(--s-8); }
	.head { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: var(--s-2) var(--s-4); }
	.head .ring { grid-row: 1 / span 2; }
	.head-text { grid-column: 2; grid-row: 1; min-width: 0; }
	.head-text .title { font: var(--t-title3); letter-spacing: var(--t-title3-track); margin: 0; }
	.head-text .words { margin-top: var(--s-1); }
	.head-text .reached { color: var(--text-muted); font: var(--t-footnote); margin: var(--s-1) 0 0; }
	.head .lbar { grid-column: 1 / -1; grid-row: 2; }
	.note { color: var(--text-muted); font: var(--t-callout); margin: 0; }
	h3 { font: var(--t-headline); margin: 0 0 var(--s-2); }
	h4 { font: var(--t-subhead); font-weight: 600; color: var(--text-muted); margin: var(--s-4) 0 var(--s-1); }
	section { display: flex; flex-direction: column; }
	.lrows { list-style: none; margin: 0; padding: 0; }
	.lrow { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: var(--s-1) var(--s-3); padding: var(--s-2) 0; }
	.lrow + .lrow { border-top: 1px solid var(--line); }
	.row-name { min-width: 0; font: var(--t-callout); font-weight: 600; }
	.row-line { display: block; color: var(--text-muted); font: var(--t-footnote); font-weight: 400; }
	.row-end { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; text-align: end; }
	.row-bar { grid-column: 1 / -1; display: block; max-width: 420px; }
	.all { display: flex; }
	@media (max-width: 767px) {
		.all :global(.ui-btn) { min-height: var(--tap); }
	}
	.loading { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; }
	.load-head { display: flex; align-items: center; gap: var(--s-4); }
	.load-lines { flex: 1; display: flex; flex-direction: column; gap: var(--s-2); }
</style>
