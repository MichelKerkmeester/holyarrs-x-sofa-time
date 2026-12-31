<script lang="ts">
	// The variant part page: one level-and-badges variant alone, chosen by ?v=now
	// or ?v=A to ?v=E. The box with data-part holds the component as people meet
	// it: the card on the profile at the width of its place in the card row, and
	// the badges page body at the width of the page. Under them, each with a
	// small label, the states that matter, drawn inline. The shoot tool crops to
	// data-part.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import Now from '#lib/variants/level-and-badges/Now.svelte';
	import A from '#lib/variants/level-and-badges/A.svelte';
	import B from '#lib/variants/level-and-badges/B.svelte';
	import C from '#lib/variants/level-and-badges/C.svelte';
	import D from '#lib/variants/level-and-badges/D.svelte';
	import E from '#lib/variants/level-and-badges/E.svelte';
	import type { LevelBadgesProps } from '#lib/variants/level-and-badges/types.ts';
	import type { LevelAnswer } from '#lib/profile/profile-level.ts';

	const variant = $derived(page.url.searchParams.get('v') ?? 'now');
	const Face = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : Now);

	let level = $state<LevelAnswer | null>(null);
	let failed = $state(false);

	async function load() {
		failed = false;
		try {
			level = await api.get<LevelAnswer>('/my/level');
		} catch {
			failed = true;
		}
	}

	onMount(() => {
		void load();
	});

	const noop = () => {};

	// A person with no play yet: level 1, no badge, every count at zero. The
	// near block reads First up with the three smallest goals.
	const newPerson = $derived<LevelAnswer | null>(
		level
			? {
					...level,
					level: 1,
					next: 2,
					points: 0,
					percent: 0,
					rank: 'opening',
					earned: 0,
					reached_on: '',
					badges: level.badges.map((b) => ({ ...b, current: 0, earned: false, reached_on: '' }))
				}
			: null
	);

	// A partial answer: the hours family could not be read, so it is left out,
	// the of 60 hides and nothing counts as zero.
	const partial = $derived<LevelAnswer | null>(level ? (() => {
		const badges = level.badges.filter((b) => b.family !== 'hours');
		return { ...level, partial: true, earned: badges.filter((b) => b.earned).length, badges };
	})() : null);

	// The off answer carries only enabled false.
	const offAnswer = { enabled: false } as LevelAnswer;

	// The present form draws only the compact states: its partial and all-open
	// pages are already as tall as the whole variant page, and the present
	// mockup pictures them.
	const states = $derived<{ key: string; props: LevelBadgesProps }[]>(
		variant === 'now'
			? [
					{ key: 'profile.variant.loading', props: { place: 'page', level: null } },
					{ key: 'profile.variant.failed', props: { place: 'page', level: null, failed: true, onretry: noop } },
					{ key: 'profile.variant.none', props: { place: 'page', level: newPerson } },
					{ key: 'profile.variant.off', props: { place: 'page', level: offAnswer } }
				]
			: [
					{ key: 'profile.variant.loading', props: { place: 'page', level: null } },
					{ key: 'profile.variant.failed', props: { place: 'page', level: null, failed: true, onretry: noop } },
					{ key: 'profile.variant.none', props: { place: 'page', level: newPerson } },
					{ key: 'profile.variant.partial', props: { place: 'page', level: partial } },
					{ key: 'profile.variant.allOpen', props: { place: 'page', level, allOpen: true, openOnly: true } },
					{ key: 'profile.variant.off', props: { place: 'page', level: offAnswer } }
				]
	);
</script>

<div class="box" data-part>
	<h1 class="title">{t('profile.level.title')}</h1>

	<section class="group">
		<h2 class="state-label">{t('profile.variant.onProfile')}</h2>
		<div class="card-place">
			<Face place="card" {level} href={to('/profile/badges')} />
		</div>
	</section>

	<section class="group">
		<h2 class="state-label">{t('profile.variant.onBadges')}</h2>
		<div class="page-place">
			<Face place="page" {level} {failed} onretry={load} />
		</div>
	</section>

	{#each states as s (s.key)}
		<section class="group">
			<h2 class="state-label">{t(s.key)}</h2>
			<div class="page-place">
				<Face {...s.props} />
			</div>
		</section>
	{/each}
</div>

<style>
	.box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		min-width: 0;
	}
	.title {
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
		margin: 0;
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.state-label {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
		margin: 0;
	}
	/* The card stands at the width of its place in the profile card row. */
	.card-place {
		max-width: 320px;
		min-width: 0;
	}
	.page-place {
		max-width: 1100px;
		min-width: 0;
	}
	@media (max-width: 767px) {
		.card-place {
			max-width: none;
		}
	}
</style>
