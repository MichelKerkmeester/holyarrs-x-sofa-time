<script lang="ts">
	// One variant of the profile menu alone, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part holds the variant at the width of its place on the
	// real page. Below it, the other states that matter, each with a small label.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { computeProfileMenu } from '#lib/variants/profile-menu/profile-menu-data.ts';
	import { getProfilePlaces } from '#lib/profile/profile-manage.ts';
	import ProfileManage from '#lib/profile/ProfileManage.svelte';
	import ProfileShortcuts from '#lib/profile/ProfileShortcuts.svelte';
	import A from '#lib/variants/profile-menu/A.svelte';
	import B from '#lib/variants/profile-menu/B.svelte';
	import C from '#lib/variants/profile-menu/C.svelte';
	import D from '#lib/variants/profile-menu/D.svelte';
	import E from '#lib/variants/profile-menu/E.svelte';
	import type { ProfileMenuProps } from '#lib/variants/profile-menu/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const places = getProfilePlaces();
	const props = $derived(computeProfileMenu(places));

	const variants: Record<string, typeof A> = { A, B, C, D, E };
	const Current = $derived(variants[v] ?? null);

	// States that matter, drawn inline below the main box.
	// Each gets the same data with one thing changed.
	const states = $derived.by(() => {
		const base = props;
		const out: { label: string; props: ProfileMenuProps }[] = [];

		// A member: no admin sections, no support link.
		out.push({
			label: 'Member',
			props: {
				...base,
				sections: base.sections.filter((s) => s.id !== 'activity' && s.id !== 'system'),
				youLinks: base.youLinks.filter((l) => !l.href.includes('support'))
			}
		});

		// A reason lit: one failed setting.
		out.push({
			label: 'Needs attention',
			props: {
				...base,
				reasons: [
					{ key: 'movies', tone: 'fail', title: 'Movies', body: 'The folder is missing.', href: '/settings/libraries' }
				]
			}
		});

		// A long name on a row.
		out.push({
			label: 'Long name',
			props: {
				...base,
				sections: base.sections.map((s) => ({
					...s,
					items: s.items.map((i) =>
						i.label === 'New & Popular'
							? { ...i, label: 'New & Popular on this server this week' }
							: i
					)
				}))
			}
		});

		// A part off: the Requests shortcut and row leave.
		out.push({
			label: 'Part off',
			props: {
				...base,
				shortcuts: base.shortcuts.filter((s) => !s.href.includes('/requests')),
				sections: base.sections.map((s) => ({
					...s,
					items: s.items.filter((i) => !i.href.includes('/requests'))
				})).filter((s) => s.items.length > 0)
			}
		});

		return out;
	});
</script>

<svelte:head><title>Profile menu variants · HolyArrs</title></svelte:head>

<div class="vp-page">
	<h1 class="vp-title">Profile menu</h1>

	<!-- The one box with data-part, at the width of the place on the real page. -->
	<div class="vp-box" data-part>
		{#if v === 'now'}
			<div class="vp-now">
				<ProfileShortcuts />
				<ProfileManage />
			</div>
		{:else if Current}
			<Current {...props} />
		{/if}
	</div>

	<!-- The other states, each with a small label. -->
	{#each states as state (state.label)}
		<div class="vp-state">
			<p class="vp-state-label">{state.label}</p>
			<div class="vp-state-box">
				{#if v === 'now'}
					<div class="vp-now">
						<ProfileShortcuts />
						<ProfileManage />
					</div>
				{:else if Current}
					<Current {...state.props} />
				{/if}
			</div>
		</div>
	{/each}
</div>

<style>
	.vp-page { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-4); max-width: 480px; margin: 0 auto; }
	.vp-title { font: var(--t-title2); }
	.vp-box { padding: var(--s-4); border-radius: var(--r-panel); background: var(--bg); box-shadow: 0 0 0 1px var(--line); }
	.vp-now { display: flex; flex-direction: column; gap: var(--s-4); }
	/* The present components hide on desktop. The box shows them at any width. */
	.vp-now :global(.profile-manage) { display: block !important; }
	.vp-now :global(.shortcuts) { display: flex !important; }
	.vp-state { display: flex; flex-direction: column; gap: var(--s-2); }
	.vp-state-label { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
	.vp-state-box { padding: var(--s-4); border-radius: var(--r-panel); background: var(--bg); box-shadow: 0 0 0 1px var(--line); }
	.vp-state-box .vp-now :global(.profile-manage) { display: block !important; }
	.vp-state-box .vp-now :global(.shortcuts) { display: flex !important; }
</style>
