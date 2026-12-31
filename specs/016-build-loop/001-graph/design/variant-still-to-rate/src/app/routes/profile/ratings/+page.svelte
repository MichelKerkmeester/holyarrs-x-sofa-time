<script lang="ts">
	// The still to rate page: what the person finished and has not scored yet, with the own scores in a sheet.
	// Phone draws its own top bar with back, title and the history button. Desktop keeps the page header.
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { registerPageTopbar, setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import { RatingHistory, StillToRateList, ratings } from '#lib/requests/index.ts';
	import VariantA from '#lib/variants/still-to-rate/A.svelte';
	import VariantB from '#lib/variants/still-to-rate/B.svelte';
	import VariantC from '#lib/variants/still-to-rate/C.svelte';
	import VariantD from '#lib/variants/still-to-rate/D.svelte';
	import VariantE from '#lib/variants/still-to-rate/E.svelte';

	setTopCrumbs({ label: t('requests.ratings.profile'), href: to('/profile') }, t('requests.ratings.stillTitle'));

	onMount(() => void ratings.refreshStill());

	// A design variant of the still list, chosen by ?variant=A to E. Empty means the present component.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const Still = $derived(
		variant === 'A' ? VariantA : variant === 'B' ? VariantB : variant === 'C' ? VariantC : variant === 'D' ? VariantD : variant === 'E' ? VariantE : StillToRateList
	);

	let phone = $state(false);
	let historyOpen = $state(false);

	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	// Back goes back, and to the home page when this page was opened directly.
	function back() {
		if (history.length > 1) history.back();
		else void goto(to('/'));
	}
</script>

{#if phone}
	<div class="topbar" use:registerPageTopbar>
		<IconButton icon="chevronLeft" label={t('frame.top.back')} variant="tinted" onclick={back} />
		<h1 class="ttl">{t('requests.ratings.stillTitle')}</h1>
		<IconButton icon="list" label={t('requests.ratings.history')} variant="tinted" onclick={() => (historyOpen = true)} />
	</div>
{:else}
	<PageHeader title={t('requests.ratings.stillTitle')}>
		{#snippet actions()}
			<Button variant="secondary" icon="list" onclick={() => (historyOpen = true)}>{t('requests.ratings.history')}</Button>
		{/snippet}
	</PageHeader>
{/if}

<Still />
<RatingHistory bind:open={historyOpen} />

<style>
	.topbar {
		position: sticky;
		top: 0;
		z-index: 5;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--topbar);
		padding: var(--s-2) var(--gutter);
		border-bottom: 1px solid var(--line);
		background: var(--surface-1);
	}
	.ttl { flex: 1; margin: 0; text-align: center; color: var(--text); font: 600 17px/1.3 var(--font-ui); }
</style>
