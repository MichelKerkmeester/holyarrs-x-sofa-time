<script lang="ts">
	// Shows one profile header variant alone, chosen by ?v=now or ?v=A to ?v=E.
	// The box has data-part for the picture crop. Under it, the other states
	// that matter, each with a small label.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Now from '#lib/variants/profile-header/Now.svelte';
	import A from '#lib/variants/profile-header/A.svelte';
	import B from '#lib/variants/profile-header/B.svelte';
	import C from '#lib/variants/profile-header/C.svelte';
	import D from '#lib/variants/profile-header/D.svelte';
	import E from '#lib/variants/profile-header/E.svelte';
	import type { ProfileHeaderProps } from '#lib/variants/profile-header/types.ts';

	const IMG_WIDE = 'http://127.0.0.1:23799/images/w1280';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');

	const components = { now: Now, A, B, C, D, E } as const;
	const Current = $derived(components[v as keyof typeof components] ?? Now);

	// The same made-up data on every variant and every picture.
	const base: ProfileHeaderProps = {
		name: 'Maya',
		role: 'owner',
		avatarUrl: null,
		coverUrl: `${IMG_WIDE}/s95396-b.jpg`,
		editHref: '/profile/edit',
		settingsHref: '/settings',
		isKid: false,
		onshare: () => {},
		onalerts: () => {}
	};

	// The states that matter, each with a short label.
	const states: { label: string; props: Partial<ProfileHeaderProps> }[] = [
		{ label: 'No cover', props: { coverUrl: null } },
		{ label: 'Long name', props: { name: 'Maya van der Berg-Smith' } },
		{ label: 'Member', props: { role: 'member' } },
		{ label: 'Kid, no share', props: { isKid: true } }
	];
</script>

<svelte:head><title>Profile header variants · HolyArrs</title></svelte:head>

<div class="page">
	<div class="part-box" data-part>
		<Current {...base} />
	</div>

	<div class="states">
		{#each states as s (s.label)}
			<div class="state">
				<p class="state-label">{s.label}</p>
				<div class="state-box">
					<Current {...base} {...s.props} />
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.page { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-4); max-width: 720px; margin: 0 auto; }
	.part-box { padding: var(--s-4); border-radius: var(--r-panel); background: var(--bg); }
	.states { display: flex; flex-direction: column; gap: var(--s-5); }
	.state { display: flex; flex-direction: column; gap: var(--s-2); }
	.state-label { font: var(--t-footnote); color: var(--text-muted); margin: 0; }
	.state-box { padding: var(--s-4); border-radius: var(--r-panel); background: var(--bg); box-shadow: 0 0 0 1px var(--line); }
</style>
