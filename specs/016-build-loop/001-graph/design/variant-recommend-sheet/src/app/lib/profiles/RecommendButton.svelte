<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import { api } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { page } from '$app/state';
	import { pickRecommendSheet } from '#lib/variants/recommend-sheet/pick.ts';

	let { kind, tmdb }: { kind: string; tmdb: string } = $props();

	let featureOn = $state(false);
	let open = $state(false);
	// Plain, not reactive: the one-time guard of the read below.
	let asked = false;

	// The session loads after the page mounts, so the read waits for it.
	// A Kid and a switched-off feature see no button and send no request.
	const allowed = $derived(!session.kid && featureOn);

	// The address picks the form of the sheet; no param keeps the present one.
	const Sheet = $derived(pickRecommendSheet(page.url.searchParams.get('variant')));

	$effect(() => {
		if (session.s.state !== 'signed_in' || session.kid || asked) return;
		asked = true;
		void (async () => {
			try {
				const v = await api.get<{ enabled: boolean; show_people: boolean }>('/my/profile-visibility');
				featureOn = v.enabled && v.show_people;
			} catch {
				// The owner switch off answers 404 feature_off. No button then.
				featureOn = false;
			}
		})();
	});
</script>

{#if allowed}
	<!-- The round form matches the bell and the other hero buttons. -->
	<ActionButton icon="arrowUpRight" label={t('profiles.recommend.button')} onclick={() => (open = true)} data-testid="recommend-button" />
	<Sheet bind:open {kind} {tmdb} />
{/if}
