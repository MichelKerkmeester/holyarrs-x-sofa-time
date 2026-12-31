<script lang="ts">
	// The five forms of the follow request side by side with the present one.
	// ?v=now shows the present form, ?v=A to ?v=E a variant. The people are the
	// same in every picture, so the forms can be compared.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Now from '#lib/variants/follow-request/Now.svelte';
	import A from '#lib/variants/follow-request/A.svelte';
	import B from '#lib/variants/follow-request/B.svelte';
	import C from '#lib/variants/follow-request/C.svelte';
	import D from '#lib/variants/follow-request/D.svelte';
	import E from '#lib/variants/follow-request/E.svelte';
	import type { RequestPerson } from '#lib/variants/follow-request/types.ts';

	const forms = { now: Now, A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const Form = $derived(forms[key as keyof typeof forms] ?? Now);

	const list: RequestPerson[] = [
		{ user_id: 12, display_name: 'Night Owl', handle: 'nightowl', avatar_url: null, followed_by: '', titles_in_common: 12 },
		{ user_id: 13, display_name: 'Puck', handle: 'puck', avatar_url: null, followed_by: 'River', titles_in_common: 0 },
		{ user_id: 18, display_name: 'Wren', handle: 'wren', avatar_url: null, followed_by: 'Milo', titles_in_common: 0 }
	];
	const longName: RequestPerson = { user_id: 19, display_name: 'Alexandria Cassandra Nightingale', handle: 'alexandria-cassandra', avatar_url: null, followed_by: 'Milo', titles_in_common: 0 };
	const mutual: RequestPerson = { user_id: 20, display_name: 'Juno', handle: 'juno', avatar_url: null, followed_by: 'Ada', titles_in_common: 0 };
	const titles: RequestPerson = { user_id: 21, display_name: 'Iris', handle: 'iris', avatar_url: null, followed_by: '', titles_in_common: 3 };

	// The showcase draws states, so the answers do nothing here.
	const noop = () => {};
</script>

<div class="fr-page">
	<div class="fr-box" data-part>
		<section class="fr-block">
			<span class="fr-lab">{t('profiles.variant.list')}</span>
			<div class="fr-stack">
				{#each list as p (p.user_id)}
					<Form person={p} onaccept={noop} ondecline={noop} />
				{/each}
			</div>
		</section>
		<section class="fr-block">
			<span class="fr-lab">{t('profiles.variant.alone')}</span>
			<Form person={list[0]} onaccept={noop} ondecline={noop} />
		</section>
		<section class="fr-block">
			<span class="fr-lab">{t('profiles.variant.states')}</span>
			<div class="fr-stack">
				<div class="fr-state">
					<span class="fr-lab">{t('profiles.variant.longName')}</span>
					<Form person={longName} onaccept={noop} ondecline={noop} />
				</div>
				<div class="fr-state">
					<span class="fr-lab">{t('profiles.variant.inFlight')}</span>
					<Form person={list[0]} busy onaccept={noop} ondecline={noop} />
				</div>
				<div class="fr-state">
					<span class="fr-lab">{t('profiles.variant.gone')}</span>
					<Form person={list[1]} gone onaccept={noop} ondecline={noop} />
				</div>
				<div class="fr-state">
					<span class="fr-lab">{t('profiles.variant.mutual')}</span>
					<Form person={mutual} onaccept={noop} ondecline={noop} />
				</div>
				<div class="fr-state">
					<span class="fr-lab">{t('profiles.variant.titles')}</span>
					<Form person={titles} onaccept={noop} ondecline={noop} />
				</div>
			</div>
		</section>
	</div>
</div>

<style>
	.fr-page {
		display: grid;
		justify-items: center;
		padding: var(--s-4);
	}
	/* As wide as the requests column on the real page: (960 - 28) / 2. */
	.fr-box {
		width: 100%;
		max-width: 466px;
		padding: var(--s-4);
		display: grid;
		gap: var(--s-6);
		align-content: start;
	}
	.fr-block {
		display: grid;
		gap: var(--s-2);
		align-content: start;
	}
	.fr-stack {
		display: grid;
		gap: var(--s-2);
		align-content: start;
	}
	.fr-state {
		display: grid;
		gap: var(--s-1);
		align-content: start;
	}
	.fr-lab {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
