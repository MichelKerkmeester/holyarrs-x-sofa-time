<script lang="ts">
	// The variant part page: one profile-totals block alone, chosen by ?v=now
	// or ?v=A to ?v=E, with its other states under it, each under a small
	// label. The shoot tool crops to the data-part box. The numbers here are
	// the same made-up numbers the page states of states.mjs answer with.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { ProfileTotals } from '#lib/profile/profile-totals.ts';
	import Now from '#lib/variants/profile-totals/Now.svelte';
	import A from '#lib/variants/profile-totals/A.svelte';
	import B from '#lib/variants/profile-totals/B.svelte';
	import C from '#lib/variants/profile-totals/C.svelte';
	import D from '#lib/variants/profile-totals/D.svelte';
	import E from '#lib/variants/profile-totals/E.svelte';
	import type { ProfileTotalsProps } from '#lib/variants/profile-totals/types.ts';

	const variant = $derived(page.url.searchParams.get('v') ?? 'now');
	const Block = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : Now);

	// 184 episodes, 186 movies and 26880 minutes, which reads 18 d 16 h.
	const filled: ProfileTotals = { enabled: true, linked: true, movies: 186, shows: 8, episodes: 184, rewatches: 12, minutes: 26880 };
	// A Kid's numbers leave out hidden titles: 3 episodes, 2 movies, 255 minutes, which reads 4 h.
	const kid: ProfileTotals = { enabled: true, linked: true, movies: 2, shows: 1, episodes: 3, rewatches: 0, minutes: 255 };
	const zero = (enabled: boolean, linked: boolean): ProfileTotals => ({ enabled, linked, movies: 0, shows: 0, episodes: 0, rewatches: 0, minutes: 0 });

	// Retry only redraws on the real page; here it is a no-op.
	const noop = () => {};

	const states = $derived<{ label: string; props: ProfileTotalsProps }[]>([
		{ label: t('profile.variant.loading'), props: { totals: null } },
		{ label: t('profile.variant.failed'), props: { totals: null, failed: true, onretry: noop } },
		{
			label: t('profile.variant.off'),
			props: { totals: zero(false, true), empty: { icon: 'cloudOff', title: t('profile.empty.offTitle'), text: t('profile.empty.offText') } }
		},
		{
			label: t('profile.variant.link'),
			props: { totals: zero(true, false), empty: { icon: 'people', title: t('profile.empty.linkTitle'), text: t('profile.empty.linkText') } }
		},
		{
			label: t('profile.variant.none'),
			props: { totals: zero(true, true), empty: { icon: 'eye', title: t('profile.empty.noneTitle'), text: t('profile.empty.noneText') } }
		},
		{ label: t('profile.variant.kid'), props: { totals: kid } }
	]);
</script>

<div class="box" data-part>
	<Block totals={filled} />
	{#each states as state (state.label)}
		<section class="state">
			<h2 class="state-label">{state.label}</h2>
			<Block {...state.props} />
		</section>
	{/each}
</div>

<style>
	.box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.state-label {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
	}
	/* The block inside sits at its real place width: on a phone the box steps
	   out over the page gutter, on a wide screen it is the width of one card
	   in the row of three plus its own padding. */
	@media (max-width: 767px) {
		.box {
			margin-inline: calc(var(--gutter) * -1);
		}
	}
	@media (min-width: 768px) {
		.box {
			max-width: calc((1100px - 2 * var(--s-3)) / 3 + 2 * var(--s-4));
		}
	}
</style>
