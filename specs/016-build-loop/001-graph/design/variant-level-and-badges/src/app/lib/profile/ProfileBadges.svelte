<script lang="ts">
	// The badges page body: the level card, the badges close to earning, the
	// earned ones and a button that opens all 60 by family. Loads once.
	// Phase 013 adds the day each earned badge was reached, under its line,
	// and the off state when the person turned levels and badges off.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { date } from '#lib/core/format.ts';
	import { onMount } from 'svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import ProfileLevelCard from './ProfileLevelCard.svelte';
	import { badgeLine, badgeTitle, earnedBadges, familiesOf, loadLevel, nearBadges, type Badge, type LevelAnswer } from './profile-level.ts';
	import { page } from '$app/state';
	import A from '#lib/variants/level-and-badges/A.svelte';
	import B from '#lib/variants/level-and-badges/B.svelte';
	import C from '#lib/variants/level-and-badges/C.svelte';
	import D from '#lib/variants/level-and-badges/D.svelte';
	import E from '#lib/variants/level-and-badges/E.svelte';

	// The mockup switch: ?variant=A to ?variant=E puts that form on the whole page.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const Face = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null);

	let level = $state<LevelAnswer | null>(null);
	let failed = $state(false);
	let allOpen = $state(false);

	async function load() {
		failed = false;
		try {
			level = await loadLevel();
		} catch {
			failed = true;
		}
	}

	onMount(() => {
		void load();
	});

	// The off answer carries only enabled false, so the badges default to none.
	const badges = $derived(level?.badges ?? []);
	const near = $derived(level && level.enabled !== false ? nearBadges(badges) : null);
	const earned = $derived(earnedBadges(badges));
	const families = $derived(familiesOf(badges));

	const count = (b: Badge) => t('profile.level.progress', { current: b.current.toLocaleString(), goal: b.goal.toLocaleString() });
	const pct = (b: Badge) => (b.goal > 0 ? Math.round((b.current / b.goal) * 100) : 0);
	// Phase 013: the day under the line, Date unknown when the record has no time.
	const reachedWords = (b: Badge) => (b.reached_on ? t('profile.level.reached', { date: date(b.reached_on) }) : t('profile.level.noDate'));
</script>

{#if Face}
	<Face place="page" {level} {failed} onretry={load} />
{:else if failed}
	<LoadError hasData={false} onretry={load} />
{:else if !level}
	<div class="badges-skeleton" aria-hidden="true">
		<Skeleton shape="block" height="132px" />
		<Skeleton shape="line" width="180px" height="24px" />
		<div class="sk-grid">{#each Array(4) as _}<Skeleton shape="block" height="120px" />{/each}</div>
	</div>
{:else if level.enabled === false}
	<EmptyState icon="star" title={t('profile.level.offTitle')} text={t('profile.level.offText')} action={{ label: t('profile.edit.button'), href: to('/profile/edit') }} page />
{:else}
	<div class="badges">
		<ProfileLevelCard {level} long />

		{#if level.partial}
			<p class="note">{t('profile.level.partial')}</p>
		{/if}
		{#if level.earned === 0}
			<p class="note">{t('profile.level.noneEarned')}</p>
		{/if}

		{#if near && near.badges.length > 0}
			<section aria-label={t(near.head === 'almost' ? 'profile.level.almost' : 'profile.level.first')}>
				<h2>{t(near.head === 'almost' ? 'profile.level.almost' : 'profile.level.first')}</h2>
				<div class="grid">
					{#each near.badges as b (b.id)}
						<div class="tile">
							<span class="medal open" aria-hidden="true"><Icon name="star" size={20} /></span>
							<span class="tile-name">{badgeTitle(b)}</span>
							<ProgressBar value={pct(b)} label={count(b)} size="sm" />
							<span class="tile-line">{count(b)}</span>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		{#if earned.length > 0}
			<section aria-label={t('profile.level.earnedPlain')}>
				<h2>{level.partial ? t('profile.level.earnedPlain') : t('profile.level.earned', { n: level.earned })}</h2>
				<div class="grid">
					{#each earned as b (b.id)}
						<div class="tile">
							<span class="medal" aria-hidden="true"><Icon name="star" size={20} /></span>
							<span class="tile-name">{badgeTitle(b)}</span>
							<span class="tile-line">{badgeLine(b)}</span>
							<span class="tile-line">{reachedWords(b)}</span>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		<div class="all">
			<Button variant="secondary" iconAfter={allOpen ? 'chevronUp' : 'chevronDown'} onclick={() => (allOpen = !allOpen)}>{t('profile.level.all')}</Button>
		</div>
		{#if allOpen}
			<section class="all-open" aria-label={t('profile.level.all')}>
				{#each families as f (f.family)}
					<h3>{t(`profile.level.family.${f.family}`)}</h3>
					<ul>
						{#each f.badges as b (b.id)}
							<li>
								<span class="medal sm" class:open={!b.earned} aria-hidden="true"><Icon name="star" size={14} /></span>
								<span class="row-name">{badgeTitle(b)}</span>
								<span class="row-line">{b.earned ? badgeLine(b) : count(b)}</span>
							</li>
						{/each}
					</ul>
				{/each}
			</section>
		{/if}
	</div>
{/if}

<style>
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
	.all { display: flex; scroll-margin-top: 76px; }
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
