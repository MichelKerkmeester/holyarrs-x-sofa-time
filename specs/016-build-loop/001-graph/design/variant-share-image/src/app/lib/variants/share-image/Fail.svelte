<script lang="ts">
	// The short line a failed save or share leaves. The same words in every form.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let { kind, class: cls = '' }: { kind: 'save' | 'share'; class?: string } = $props();
</script>

<p class="si-fail {cls}" role="alert">
	{t(kind === 'save' ? 'mediaservers.month.wrapped.actions.saveFailed' : 'mediaservers.month.wrapped.actions.shareFailed')}
</p>

<style>
	.si-fail {
		margin: 0;
		font: var(--t-callout);
		color: var(--fail-text);
	}
</style>
