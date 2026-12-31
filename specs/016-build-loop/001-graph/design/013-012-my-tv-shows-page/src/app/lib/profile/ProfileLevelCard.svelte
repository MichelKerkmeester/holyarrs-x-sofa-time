<script lang="ts">
	// The level card of /profile: sign, name, percent bar and the badge count. One link to /profile/badges.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { rankName, rankSign, type LevelAnswer } from './profile-level.ts';

	let { level, href = true }: { level: LevelAnswer; href?: boolean } = $props();

	const name = $derived(rankName(level.rank));
	const barLabel = $derived(t('profile.level.toNext', { percent: level.percent, next: level.next }));
</script>

<svelte:element this={href ? 'a' : 'div'} class="level-card" href={href ? to('/profile/badges') : undefined}>
	<span class="sign" aria-hidden="true"><Icon name={rankSign(level.rank)} size={26} /></span>
	<span class="mid">
		<span class="name">{t('profile.level.short', { n: level.level, name })}</span>
		<ProgressBar value={level.percent} label={barLabel} size="sm" />
		<span class="tonext">{barLabel}</span>
	</span>
	<span class="count"><Icon name="star" size={14} />{t('profile.level.count', { earned: level.earned })}</span>
</svelte:element>

<style>
	.level-card { display: flex; align-items: center; gap: var(--s-3); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); padding: var(--s-4); color: var(--text); text-decoration: none; }
	.sign { flex: none; width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent-text); }
	.mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.name { font: var(--t-subhead); font-weight: 600; }
	.tonext { color: var(--text-muted); font: var(--t-footnote); }
	.count { flex: none; display: inline-flex; align-items: center; gap: 4px; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
</style>
