<script lang="ts">
	// The level card: sign, name, percent bar and the badge count. On /profile
	// the whole card links to the badges page; there the count stands, because
	// the badges page carries it in its Earned heading. Phase 013 adds the day
	// the level was reached, under the words.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { rankName, rankSign, type LevelAnswer } from './profile-level.ts';

	let { level, href = undefined, long = false }: { level: LevelAnswer; href?: string; long?: boolean } = $props();

	const name = $derived(rankName(level.rank));
	const top = $derived(level.level >= 50);
	const words = $derived(top ? t('profile.level.top') : t('profile.level.toNext', { percent: level.percent, next: level.next }));
	const title = $derived(long ? t('profile.level.long', { n: level.level, name }) : t('profile.level.short', { n: level.level, name }));
	const reached = $derived(level.reached_on ? t('profile.level.reached', { date: date(level.reached_on) }) : t('profile.level.noDate'));
</script>

<svelte:element this={href ? 'a' : 'div'} class="level-card" {href}>
	<span class="sign" aria-hidden="true"><Icon name={rankSign(level.rank)} size={22} /></span>
	<span class="name">{title}</span>
	{#if !long}
		<span class="count">
			<Icon name="star" size={14} />
			{level.partial ? level.earned : t('profile.level.count', { earned: level.earned })}
		</span>
	{/if}
	<span class="bar"><ProgressBar value={level.percent} label={words} size="sm" /></span>
	<span class="words">{words}</span>
	<span class="reached">{reached}</span>
</svelte:element>

<style>
	.level-card {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: var(--s-2) var(--s-3);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--theme-card, 0 0 0 1px var(--line));
		padding: var(--s-4);
		color: var(--text);
		text-decoration: none;
	}
	.sign {
		grid-column: 1;
		grid-row: 1;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--accent);
		color: var(--text-on-red);
	}
	.name { grid-column: 2; grid-row: 1; font: var(--t-callout); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.count { grid-column: 3; grid-row: 1; display: flex; align-items: center; gap: 4px; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.bar { grid-column: 1 / -1; grid-row: 2; }
	.words { grid-column: 1 / -1; grid-row: 3; color: var(--text-muted); font: var(--t-footnote); }
	.reached { grid-column: 1 / -1; grid-row: 4; color: var(--text-muted); font: var(--t-footnote); }
</style>
