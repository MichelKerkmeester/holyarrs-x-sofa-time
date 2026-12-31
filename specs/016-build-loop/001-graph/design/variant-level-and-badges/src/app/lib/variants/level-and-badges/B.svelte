<script lang="ts">
	// Variant B: the rank sign is minted as one large medal that heads the card
	// and the page, and the collection hangs as a wall of round medals, each
	// family with its own icon, the date small under the name. The eye sees the
	// big medal first, then the wall.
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

{#snippet medal(icon: string, size: 'sm' | 'md' | 'lg', earned: boolean)}
	<span class="medal {size}" class:open={!earned} aria-hidden="true">
		<span class="face"><Icon name={icon} size={size === 'lg' ? 30 : size === 'md' ? 22 : 15} /></span>
	</span>
{/snippet}

{#if place === 'card'}
	{#if level && f && level.enabled !== false}
		<a class="lvl-card" {href}>
			{@render medal(f.sign, 'md', true)}
			<span class="title">{f.title}</span>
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
		<Skeleton shape="circle" />
		<Skeleton shape="line" width="50%" />
		<Skeleton shape="line" width="70%" />
		<div class="load-grid">{#each Array(6) as _}<Skeleton shape="circle" width="var(--s-8)" height="var(--s-8)" />{/each}</div>
	</div>
{:else if level.enabled === false}
	<EmptyState icon="star" title={t('profile.level.offTitle')} text={t('profile.level.offText')} action={{ label: t('profile.edit.button'), href: to('/profile/edit') }} page />
{:else}
	<div class="page">
		{#if !openOnly}
			<header class="head">
				{@render medal(f.sign, 'lg', true)}
				<h2 class="title">{f.title}</h2>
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
					<ul class="wall near">
						{#each f.near as b (b.id)}
							<li class="cell">
								{@render medal(iconOf(b.family), 'sm', false)}
								<span class="cell-name">{b.title}</span>
								<span class="cell-bar"><ProgressBar value={b.percent} label={b.count} size="sm" /></span>
								<span class="cell-words">{b.count}</span>
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			{#if f.earned.length > 0}
				<section aria-label={t('profile.level.earnedPlain')}>
					<h3>{f.earnedHeading}</h3>
					<ul class="wall">
						{#each f.earned as b (b.id)}
							<li class="cell">
								{@render medal(iconOf(b.family), 'md', true)}
								<span class="cell-name">{b.title}</span>
								<span class="cell-words">{b.line}</span>
								<span class="cell-words">{b.reached}</span>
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
					<ul class="wall">
						{#each fam.badges as b (b.id)}
							<li class="cell">
								{@render medal(iconOf(b.family), 'sm', b.earned)}
								<span class="cell-name">{b.title}</span>
								<span class="cell-words">{allRowWords(b)}</span>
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
		align-items: center;
		text-align: center;
		gap: var(--s-2);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--theme-card, 0 0 0 1px var(--line));
		padding: var(--s-4);
		color: var(--text);
		text-decoration: none;
	}
	.lvl-card:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.medal { display: grid; place-items: center; border-radius: 50%; background: var(--accent-soft); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 35%, transparent); flex: none; }
	.medal .face { display: grid; place-items: center; border-radius: 50%; background: var(--surface-1); color: var(--accent-text); box-shadow: inset 0 0 0 1px var(--line); }
	.medal.sm { width: var(--s-10); height: var(--s-10); }
	.medal.sm .face { width: var(--s-8); height: var(--s-8); }
	.medal.md { width: var(--s-16); height: var(--s-16); }
	.medal.md .face { width: var(--s-12); height: var(--s-12); }
	.medal.lg { width: calc(var(--s-16) + var(--s-8)); height: calc(var(--s-16) + var(--s-8)); }
	.medal.lg .face { width: var(--s-16); height: var(--s-16); }
	.medal.open { background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line-strong); }
	.medal.open .face { background: transparent; color: var(--text-muted); box-shadow: none; }
	.title { font: var(--t-callout); font-weight: 600; }
	.lbar { display: block; width: 100%; }
	.words { color: var(--text-muted); font: var(--t-footnote); margin: 0; }
	.foot { display: flex; justify-content: space-between; align-items: baseline; gap: var(--s-2); width: 100%; color: var(--text-muted); font: var(--t-footnote); }
	.count { display: inline-flex; align-items: center; gap: var(--s-1); white-space: nowrap; font-variant-numeric: tabular-nums; }
	.page { display: flex; flex-direction: column; gap: var(--s-5); max-width: 1100px; padding-bottom: var(--s-8); }
	.head { display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--s-2); }
	.head .title { font: var(--t-title3); letter-spacing: var(--t-title3-track); margin: 0; }
	.head .lbar { max-width: 420px; }
	.head .reached { color: var(--text-muted); font: var(--t-footnote); margin: 0; }
	.note { color: var(--text-muted); font: var(--t-callout); margin: 0; text-align: center; }
	h3 { font: var(--t-headline); margin: 0 0 var(--s-3); }
	h4 { font: var(--t-subhead); font-weight: 600; color: var(--text-muted); margin: var(--s-4) 0 var(--s-2); }
	section { display: flex; flex-direction: column; }
	.wall { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s-4) var(--s-3); }
	.cell { display: flex; flex-direction: column; align-items: center; text-align: center; gap: var(--s-1); min-width: 0; }
	.cell-name { font: var(--t-footnote); font-weight: 600; overflow-wrap: anywhere; }
	.cell-words { color: var(--text-muted); font: var(--t-caption); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
	.cell-bar { width: 100%; }
	.near .cell-name { font: var(--t-callout); }
	.near .cell-words { font: var(--t-footnote); }
	.all { display: flex; justify-content: center; }
	@media (max-width: 767px) {
		.all :global(.ui-btn) { min-height: var(--tap); }
	}
	@media (min-width: 768px) {
		.wall { grid-template-columns: repeat(4, 1fr); }
		.near { grid-template-columns: repeat(3, 1fr); max-width: 640px; }
	}
	.loading { display: flex; flex-direction: column; align-items: center; gap: var(--s-3); max-width: 1100px; }
	.load-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: var(--s-3); width: 100%; }
</style>
