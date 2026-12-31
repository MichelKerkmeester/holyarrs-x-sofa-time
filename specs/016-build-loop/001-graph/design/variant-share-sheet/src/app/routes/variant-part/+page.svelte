<!--
	The part page of the share sheet forms. One form alone, chosen by ?v=now or
	?v=A to ?v=E, drawn inline in one box: the sheet as people meet it first,
	then the three other states that matter, each with a small label. Form E
	draws its open field among them, for its two choices sit behind a press.
	Nothing here opens over the page. The data is the same in every form and in the
	present sheet: the Rainy Sundays list of the earlier mockup, shared with
	Demo Member, with four adults and two Kid accounts, all made up.
-->
<script lang="ts">
	import { page } from '$app/state';
	import type { Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import A from '#lib/variants/share-sheet/A.svelte';
	import B from '#lib/variants/share-sheet/B.svelte';
	import C from '#lib/variants/share-sheet/C.svelte';
	import D from '#lib/variants/share-sheet/D.svelte';
	import E from '#lib/variants/share-sheet/E.svelte';
	import Now from '#lib/variants/share-sheet/Now.svelte';
	import type { ShareSheetProps } from '#lib/variants/share-sheet/types.ts';
	import type { ListAnswer, ListPerson } from '#lib/requests/personal-lists.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'A');
	const forms: Record<string, Component<ShareSheetProps>> = { now: Now, A, B, C, D, E };
	const Form = $derived(forms[v] ?? A);

	const list: ListAnswer = {
		id: 2,
		name: 'Rainy Sundays',
		kind: 'personal',
		shared: true,
		owner_id: 0,
		owner_name: 'Demo Owner',
		watched: 4,
		total: 9,
		shared_with: [2],
		items: []
	};
	const people: ListPerson[] = [
		{ id: 2, display_name: 'Demo Member' },
		{ id: 3, display_name: 'Night Owl' },
		{ id: 4, display_name: 'Puck' },
		{ id: 5, display_name: 'River Montezuma-Clarke' }
	];
	const kids: ListPerson[] = [{ display_name: 'Lou' }, { display_name: 'Max' }];
	// The same list with nobody picked, so the cannot-save rule shows.
	const nobody: ListAnswer = { ...list, shared_with: [] };
	// The states under the main drawing. Form E shows its open field in place of
	// the saving state, which every form draws with the same button.
	const nobodyProps: ShareSheetProps = { list: nobody, people, kids, inline: true };
	const busyProps: ShareSheetProps = { list, people, kids, inline: true, busy: true };
	const failedProps: ShareSheetProps = { list, people, kids, inline: true, failed: true };
	const openProps: ShareSheetProps = { list, people, kids, inline: true, expanded: true };
	const states = $derived(
		v === 'E'
			? [
					{ key: 'open', label: t('variant.part.open'), props: openProps },
					{ key: 'nobody', label: t('variant.part.nobody'), props: nobodyProps },
					{ key: 'failed', label: t('variant.part.failed'), props: failedProps }
				]
			: [
					{ key: 'nobody', label: t('variant.part.nobody'), props: nobodyProps },
					{ key: 'busy', label: t('variant.part.busy'), props: busyProps },
					{ key: 'failed', label: t('variant.part.failed'), props: failedProps }
				]
	);
</script>

<svelte:head><title>{t('variant.part.title')} · HolyArrs</title></svelte:head>

<div class="page">
	<h1>{t('variant.part.title')} <span class="letter">{v === 'now' ? 'now' : v.toUpperCase()}</span></h1>

	<div class="part" data-part>
		<Form {list} {people} {kids} inline />
		{#each states as s (s.key)}
			<div class="state">
				<p class="label">{s.label}</p>
				<Form {...s.props} />
			</div>
		{/each}
	</div>
</div>

<style>
	/* The review page carries no app chrome. The phone tab bar floats over the
	   page and would paint across a drawn sheet in a tall picture. */
	:global(.ui-tabbar) {
		display: none;
	}
	.page {
		padding: var(--s-4);
	}
	h1 {
		margin: 0 0 var(--s-4);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.letter {
		color: var(--text-muted);
		font-weight: 400;
	}
	.part {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		padding: var(--s-4);
		width: 100%;
	}
	/* On a wide screen the box is as wide as the place of the sheet on the
	   real page, plus the box padding around it. No token fits this width. */
	@media (min-width: 768px) {
		.part {
			width: calc(400px + 2 * var(--s-4));
			margin-inline: auto;
		}
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.label {
		margin: 0;
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--text-muted);
	}
</style>
