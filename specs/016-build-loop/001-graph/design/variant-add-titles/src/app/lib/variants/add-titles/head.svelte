<script lang="ts">
	// The header of the Add titles view, as the present page draws it: the back
	// button on the phone, the title, the list it fills and Done at the end.
	// Shared by every form so the chrome never moves while the forms change.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import type { ListAnswer } from '#lib/requests/personal-lists.ts';

	let { list, listHref }: { list: ListAnswer; listHref: string } = $props();
</script>

<header class="head">
	<span class="back">
		<IconButton icon="back" label={t('frame.top.back')} href={listHref} variant="tinted" />
	</span>
	<div class="titles">
		<h1>{t('requests.personalLists.addTitlesTitle')}</h1>
		<p>{t('requests.personalLists.toList', { name: list.name })}</p>
	</div>
	<span class="done-top">
		<Button variant="primary" href={listHref}>{t('requests.personalLists.done')}</Button>
	</span>
</header>

<style>
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		margin-block-end: var(--s-4);
	}
	.back {
		display: none;
	}
	.titles {
		flex: 1;
		min-width: 0;
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text);
	}
	.titles p {
		margin-block-start: var(--s-1);
		font: var(--t-body);
		color: var(--text-muted);
	}
	@media (max-width: 767px) {
		.head {
			position: relative;
		}
		.back {
			display: inline-flex;
			position: absolute;
			inset-inline-start: 0;
			inset-block-start: 50%;
			transform: translateY(-50%);
		}
		.done-top {
			display: none;
		}
		h1 {
			font: var(--t-title3);
			letter-spacing: var(--t-title3-track);
			text-align: center;
		}
		.titles p {
			text-align: center;
		}
	}
</style>
