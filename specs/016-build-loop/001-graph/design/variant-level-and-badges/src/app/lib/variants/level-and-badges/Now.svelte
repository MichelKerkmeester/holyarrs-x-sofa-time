<script lang="ts">
	// The present form, kept as it stands, on the same props as the variants so
	// ?v=now draws it with the same data. The card face reuses ProfileLevelCard
	// itself; the page face carries the present ProfileBadges body markup here,
	// because that component loads its own data and cannot take the shared props.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import ProfileLevelCard from '#lib/profile/ProfileLevelCard.svelte';
	import { allRowWords, levelFacts, type LevelBadgesProps } from './types.ts';

	let { place, level, failed = false, onretry, href, allOpen = false, openOnly = false }: LevelBadgesProps = $props();

	let open = $state(allOpen);
	const f = $derived(level ? levelFacts(level, place) : null);
</script>

{#if place === 'card'}
	{#if level && level.enabled !== false}
		<ProfileLevelCard {level} {href} />
	{/if}
{:else if failed}
	<LoadError hasData={false} {onretry} />
{:else if !level || !f}
	<div class="badges-skeleton" aria-hidden="true">
		<Skeleton shape="block" height="132px" />
		<Skeleton shape="line" width="180px" height="24px" />
		<div class="sk-grid">{#each Array(4) as _}<Skeleton shape="block" height="120px" />{/each}</div>
	</div>
{:else if level.enabled === false}
	<EmptyState icon="star" title={t('profile.level.offTitle')} text={t('profile.level.offText')} action={{ label: t('profile.edit.button'), href: to('/profile/edit') }} page />
{:else}
	<div class="badges">
		{#if !openOnly}
			<ProfileLevelCard {level} long />

			{#if f.partial}
				<p class="note">{t('profile.level.partial')}</p>
			{/if}
			{#if f.noneEarned}
				<p class="note">{t('profile.level.noneEarned')}</p>
			{/if}

			{#if f.near.length > 0}
				<section aria-label={f.nearHead}>
					<h2>{f.nearHead}</h2>
					<div class="grid">
						{#each f.near as b (b.id)}
							<div class="tile">
								<span class="medal open" aria-hidden="true"><Icon name="star" size={20} /></span>
								<span class="tile-name">{b.title}</span>
								<ProgressBar value={b.percent} label={b.count} size="sm" />
								<span class="tile-line">{b.count}</span>
							</div>
						{/each}
					</div>
				</section>
			{/if}

			{#if f.earned.length > 0}
				<section aria-label={t('profile.level.earnedPlain')}>
					<h2>{f.earnedHeading}</h2>
					<div class="grid">
						{#each f.earned as b (b.id)}
							<div class="tile">
								<span class="medal" aria-hidden="true"><Icon name="star" size={20} /></span>
								<span class="tile-name">{b.title}</span>
								<span class="tile-line">{b.line}</span>
								<span class="tile-line">{b.reached}</span>
							</div>
						{/each}
					</div>
				</section>
			{/if}
		{/if}

		<div class="all">
			<Button variant="secondary" iconAfter={open ? 'chevronUp' : 'chevronDown'} onclick={() => (open = !open)}>{t('profile.level.all')}</Button>
		</div>
		{#if open}
			<section class="all-open" aria-label={t('profile.level.all')}>
				{#each f.families as fam (fam.family)}
					<h3>{fam.name}</h3>
					<ul>
						{#each fam.badges as b (b.id)}
							<li>
								<span class="medal sm" class:open={!b.earned} aria-hidden="true"><Icon name="star" size={14} /></span>
								<span class="row-name">{b.title}</span>
								<span class="row-line">{allRowWords(b)}</span>
							</li>
						{/each}
					</ul>
				{/each}
			</section>
		{/if}
	</div>
{/if}

<style>
	/* The present page body styles, copied with the markup above. */
	.badges { display: flex; flex-direction: column; gap: var(--s-5); max-width: 1100px; padding-bottom: var(--s-8); }
	.badges-skeleton { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; }
	.sk-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--s-3); }
	.note { color: var(--text-muted); font: var(--t-callout); margin: 0; }
	h2 { font: var(--t-title2); letter-spacing: var(--t-title2-track); margin-bottom: var(--s-3); }
	h3 { font: var(--t-headline); margin: var(--s-4) 0 var(--s-2); }
	section { display: flex; flex-direction: column; }
	.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--s-3); }
	.tile {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-2);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--theme-card, 0 0 0 1px var(--line));
		padding: var(--s-4);
		min-width: 0;
	}
	.medal { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--accent); color: var(--text-on-red); flex: none; }
	.medal.open { background: var(--surface-2); color: var(--text-muted); }
	.medal.sm { width: 28px; height: 28px; }
	.tile-name { font: var(--t-callout); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; }
	.tile-line { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.tile :global(.ui-progress) { width: 100%; }
	.all { display: flex; scroll-margin-top: calc(var(--s-16) + var(--s-3)); }
	.all-open ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); overflow: hidden; }
	.all-open li { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-2) var(--s-4); min-height: var(--tap); }
	.all-open li + li { border-top: 1px solid var(--line); }
	.row-name { flex: 1; min-width: 0; font: var(--t-callout); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.row-line { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	@media (min-width: 768px) {
		.grid { grid-template-columns: repeat(3, 1fr); }
		.sk-grid { grid-template-columns: repeat(3, 1fr); }
	}
</style>
