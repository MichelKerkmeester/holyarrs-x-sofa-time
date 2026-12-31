<script lang="ts">
	// The phone Done of the Add titles view: full width at the bottom edge, above
	// the tab bar the shell pads for. On the part page (inline) it stands in the
	// flow instead of sticking, so a tall picture keeps every state in reach.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';

	let { listHref, inline = false }: { listHref: string; inline?: boolean } = $props();
</script>

<div class="done-bottom" class:inline>
	<Button variant="primary" full href={listHref}>{t('requests.personalLists.done')}</Button>
</div>

<style>
	.done-bottom {
		display: none;
	}
	@media (max-width: 767px) {
		.done-bottom {
			display: block;
			position: sticky;
			inset-block-end: calc(var(--tabbar, 56px) + env(safe-area-inset-bottom));
			margin-block-start: auto;
			padding-block-start: var(--s-4);
			padding-block-end: var(--s-3);
			background: var(--bg);
		}
		.done-bottom::before {
			content: '';
			position: absolute;
			inset-block-end: 100%;
			inset-inline: 0;
			height: var(--s-4);
			background: linear-gradient(to top, var(--bg), transparent);
			pointer-events: none;
		}
		.done-bottom.inline {
			position: static;
			margin-block-start: var(--s-4);
		}
		.done-bottom.inline::before {
			display: none;
		}
	}
</style>
