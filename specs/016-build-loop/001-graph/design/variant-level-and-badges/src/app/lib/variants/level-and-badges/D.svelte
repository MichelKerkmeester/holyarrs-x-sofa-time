<script lang="ts">
	// Variant D: the rank name is set large where the level line stood, with the
	// level number small above it, and every badge row carries its family icon so
	// the collection reads as ten paths. The all-60 view draws each family as a
	// path with a tick on every earned step. The eye sees the name first.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { iconOf } from './family-icon.ts';
	import { allRowWords, levelFacts, type LevelBadgesProps } from './types.ts';

	let { place, level, failed = false, onretry, href, allOpen = false, openOnly = false }: LevelBadgesProps = $props();

	let open = $state(allOpen);
	const f = $derived(level ? levelFacts(level, place) : null);
</script>

{#if place === 'card'}
	{#if level && f && level.enabled !== false}
		<a class="lvl-card" {href}>
			<span class="title-row">
				<span class="tile" aria-hidden="true"><Icon name={f.sign} size={22} /></span>
				<span class="name-col">
					<span class="number">{f.number}</span>
					<span class="rank">{f.rank}</span>
				</span>
			</span>
			<span class="lbar"><ProgressBar value={f.percent} label={f.words} size="sm" /></span>
			<span class="words">{f.words}</span>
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
		<div class="load-head"><Skeleton shape="block" width="var(--s-12)" height="var(--s-12)" /><span class="load-lines"><Skeleton shape="line" width="30%" /><Skeleton shape="line" width="45%" /></span></div>
		<Skeleton shape="line" />
		<Skeleton shape="line" width="65%" />
		<Skeleton shape="line" />
	</div>
{:else if level.enabled === false}
	<EmptyState icon="star" title={t('profile.level.offTitle')} text={t('profile.level.offText')} action={{ label: t('profile.edit.button'), href: to('/profile/edit') }} page />
{:else}
	<div class="page">
		{#if !openOnly}
			<header class="head">
				<div class="title-row">
					<span class="tile big" aria-hidden="true"><Icon name={f.sign} size={26} /></span>
					<div class="name-col">
						<p class="number">{f.number}</p>
						<h2 class="rank">{f.rank}</h2>
					</div>
				</div>
				<span class="lbar"><ProgressBar value={f.percent} label={f.words} size="sm" /></span>
				<p class="words">{f.words}</p>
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
					<ul class="lrows">
						{#each f.near as b (b.id)}
							<li class="lrow">
								<span class="tile sm" aria-hidden="true"><Icon name={iconOf(b.family)} size={15} /></span>
								<span class="row-name">{b.title}<span class="row-bar"><ProgressBar value={b.percent} label={b.count} size="sm" /></span></span>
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
							<li class="lrow">
								<span class="tile sm" aria-hidden="true"><Icon name={iconOf(b.family)} size={15} /></span>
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
					<h4 class="path-head"><span class="tile sm" aria-hidden="true"><Icon name={iconOf(fam.family)} size={15} /></span>{fam.name}</h4>
					<ul class="lrows">
						{#each fam.badges as b (b.id)}
							<li class="lrow step">
								<span class="step-mark" class:open={!b.earned} aria-hidden="true">{#if b.earned}<Icon name="check" size={12} />{/if}</span>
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
	.title-row { display: flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.tile { display: inline-grid; place-items: center; width: var(--s-10); height: var(--s-10); border-radius: var(--r-btn); background: var(--accent-soft); color: var(--accent-text); flex: none; }
	.tile.big { width: var(--s-12); height: var(--s-12); }
	.tile.sm { width: var(--s-6); height: var(--s-6); border-radius: var(--r-sm); background: var(--surface-2); color: var(--text-muted); }
	.name-col { display: flex; flex-direction: column; min-width: 0; }
	.number { color: var(--text-muted); font: var(--t-footnote); }
	.rank { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.lvl-card .rank { text-wrap-style: balance; }
	.lbar { display: block; }
	.words { color: var(--text-muted); font: var(--t-footnote); }
	.foot { display: flex; justify-content: space-between; align-items: baseline; gap: var(--s-2); color: var(--text-muted); font: var(--t-footnote); }
	.count { display: inline-flex; align-items: center; gap: var(--s-1); white-space: nowrap; font-variant-numeric: tabular-nums; }
	.page { display: flex; flex-direction: column; gap: var(--s-5); max-width: 1100px; padding-bottom: var(--s-8); }
	.head { display: flex; flex-direction: column; gap: var(--s-2); padding-bottom: var(--s-4); border-bottom: 1px solid var(--line); }
	.head .number { margin: 0; }
	.head .rank { font: var(--t-title1); letter-spacing: var(--t-title1-track); margin: 0; }
	.head .words, .head .reached { margin: 0; color: var(--text-muted); font: var(--t-footnote); }
	.note { color: var(--text-muted); font: var(--t-callout); margin: 0; }
	h3 { font: var(--t-headline); margin: 0 0 var(--s-2); }
	.path-head { display: flex; align-items: center; gap: var(--s-2); font: var(--t-subhead); font-weight: 600; color: var(--text-muted); margin: var(--s-4) 0 var(--s-1); }
	section { display: flex; flex-direction: column; }
	.lrows { list-style: none; margin: 0; padding: 0; }
	.lrow { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: var(--s-1) var(--s-3); padding: var(--s-2) 0; }
	.lrow + .lrow { border-top: 1px solid var(--line); }
	.row-name { min-width: 0; font: var(--t-callout); font-weight: 600; }
	.row-line { display: block; color: var(--text-muted); font: var(--t-footnote); font-weight: 400; }
	.row-bar { display: block; margin-top: var(--s-1); max-width: 420px; }
	.row-end { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; text-align: end; }
	.step { grid-template-columns: auto 1fr auto; }
	.step-mark { display: grid; place-items: center; width: var(--s-5); height: var(--s-5); border-radius: 50%; box-shadow: inset 0 0 0 1px var(--line-strong); color: var(--text); }
	.step-mark.open { box-shadow: inset 0 0 0 1px var(--line); color: transparent; }
	.all { display: flex; }
	@media (max-width: 767px) {
		.all :global(.ui-btn) { min-height: var(--tap); }
	}
	.loading { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; }
	.load-head { display: flex; align-items: center; gap: var(--s-3); }
	.load-lines { flex: 1; display: flex; flex-direction: column; gap: var(--s-2); }
</style>
