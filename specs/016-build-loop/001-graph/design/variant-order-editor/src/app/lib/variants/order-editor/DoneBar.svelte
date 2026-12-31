<!-- The phone Done, sticky above the tab bar so the thumb reaches it. Inline
     draws it in the flow, for the part page. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';

	let { href, inline = false }: { href: string; inline?: boolean } = $props();
</script>

<div class="done-bottom" class:inline>
	<Button variant="primary" full {href}>{t('requests.personalLists.done')}</Button>
</div>

<style>
	.done-bottom {
		display: none;
	}
	@media (max-width: 767px) {
		.done-bottom {
			display: block;
			position: sticky;
			bottom: calc(var(--tabbar, 56px) + env(safe-area-inset-bottom));
			margin-top: auto;
			padding-top: var(--s-4);
			padding-bottom: var(--s-3);
			background: var(--bg);
		}
		.done-bottom::before {
			content: '';
			position: absolute;
			bottom: 100%;
			inset-inline: 0;
			height: var(--s-4);
			background: linear-gradient(to top, var(--bg), transparent);
			pointer-events: none;
		}
		.done-bottom.inline {
			position: static;
			margin-top: var(--s-4);
			padding-top: 0;
		}
		.done-bottom.inline::before {
			content: none;
		}
	}
</style>
