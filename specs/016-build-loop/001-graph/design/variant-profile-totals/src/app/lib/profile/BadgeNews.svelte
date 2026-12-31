<script lang="ts">
	// The badge message of phase 013. Mounted by the layout while signed in, it checks on
	// mount, when the window becomes visible and eight seconds after the last save, and
	// tells new badges and levels once, never over another dialog.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { date } from '#lib/core/format.ts';
	import { onMount } from 'svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { session } from '#lib/core/session.svelte.ts';
	import { onWatchSaved } from '#lib/core/level-news.ts';
	import { checkLevelNews, rankName, rankSign, type LevelNews } from './profile-level.ts';

	let news = $state<LevelNews | null>(null);
	let open = $state(false);
	let lastCheck = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function check() {
		// Never over another dialog.
		if (document.querySelector('dialog[open]')) return;
		const now = Date.now();
		if (now - lastCheck < 60_000) return;
		lastCheck = now;
		try {
			const r = await checkLevelNews();
			if (r.news) {
				news = r.news;
				open = true;
			}
		} catch {
			// A lost answer tells nothing; the badge and its date stay on the page.
		}
	}

	function soon() {
		clearTimeout(timer);
		// Eight seconds outlast the Undo toast, so an undone mark tells nothing.
		timer = setTimeout(() => void check(), 8000);
	}

	onMount(() => {
		if (session.s.state !== 'signed_in') return;
		void check();
		const off = onWatchSaved(soon);
		const onVisible = () => {
			if (document.visibilityState === 'visible') void check();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			off();
			document.removeEventListener('visibilitychange', onVisible);
			clearTimeout(timer);
		};
	});

	// The rank of a level number, from the phase 010 table.
	function rankOf(n: number): string {
		if (n <= 2) return 'opening';
		if (n <= 5) return 'curious';
		if (n <= 8) return 'regular';
		if (n <= 11) return 'wanderer';
		if (n <= 14) return 'marathoner';
		if (n <= 18) return 'nightOwl';
		if (n <= 23) return 'projectionist';
		if (n <= 29) return 'archivist';
		if (n <= 39) return 'lighthouse';
		return 'constellation';
	}

	const title = $derived(
		!news
			? ''
			: news.summary
				? t('profile.news.summaryTitle')
				: news.level
					? t('profile.news.levelTitle', { n: news.level })
					: (news.badges?.length ?? 0) > 1
						? t('profile.news.newBadges', { count: news.badges?.length ?? 0 })
						: t('profile.news.badgeTitle')
	);
	// A level news shows its rank sign, anything else a star. A summary keeps the star.
	const sign = $derived(news && !news.summary && news.level ? rankSign(rankOf(news.level)) : 'star');

	const lines = $derived.by(() => {
		if (!news) return [];
		if (news.summary) {
			const count = news.count ?? 0;
			const n = news.level ?? 0;
			return [count === 1 ? t('profile.news.summaryOne', { n }) : t('profile.news.summary', { count, n })];
		}
		const out: string[] = [];
		for (const b of news.badges ?? []) {
			const reached = b.reached_on ? t('profile.level.reached', { date: date(b.reached_on) }) : t('profile.level.noDate');
			out.push(`${t(`profile.level.badge.${b.id}`)} · ${reached}`);
		}
		if (news.level) out.push(rankName(rankOf(news.level)));
		return out;
	});
</script>

<Sheet bind:open {title} size="sm" placement="center">
	<div class="news">
		<span class="sign" aria-hidden="true"><Icon name={sign} size={26} /></span>
		{#each lines as line}<p>{line}</p>{/each}
	</div>
	{#snippet footer()}
		<a class="see" href={to('/profile/badges')}>{t('profile.news.see')}</a>
		<Button variant="secondary" onclick={() => (open = false)}>{t('profile.news.close')}</Button>
	{/snippet}
</Sheet>

<style>
	.news { display: flex; flex-direction: column; align-items: center; gap: var(--s-2); text-align: center; padding: var(--s-2) 0; }
	.sign { width: 48px; height: 48px; display: grid; place-items: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent-text); }
	.news p { font: var(--t-callout); }
	.see { color: var(--accent-text); font: var(--t-callout); font-weight: 500; min-height: 44px; display: inline-flex; align-items: center; }
</style>
