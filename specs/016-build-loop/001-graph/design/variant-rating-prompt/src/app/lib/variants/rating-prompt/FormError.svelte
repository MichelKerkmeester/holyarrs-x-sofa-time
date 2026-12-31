<script lang="ts">
	// The error line every form shares, for a failed read and a failed save,
	// with the server's own detail under it when there is one.
	let { text, detail = '' }: { text: string; detail?: string } = $props();
</script>

{#if text}
	<p class="form-error" role="alert">
		{text}
		{#if detail}<span class="detail">{detail}</span>{/if}
	</p>
{/if}

<style>
	p { margin: var(--s-2) 0 0; }
	.detail { display: block; margin-block-start: var(--s-1); color: var(--text-muted); font-weight: 500; }
</style>
