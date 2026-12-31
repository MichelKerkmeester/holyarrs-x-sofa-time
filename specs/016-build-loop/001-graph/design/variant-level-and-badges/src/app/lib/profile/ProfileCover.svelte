<script lang="ts">
	// The cover picture behind the profile header (phase 013/008), drawn as small as
	// possible for 013/011. Without choices it only draws the picture, as on /profile.
	let { url }: { url: string | null; choices?: unknown; value?: unknown; onpick?: unknown } = $props();
</script>

{#if url}
	<div class="cover" aria-hidden="true">
		<img src={url} alt="" loading="eager" decoding="async" />
		<span class="scrim"></span>
	</div>
{/if}

<style>
	/* Full width behind the header, a rounded card on a phone. The dark fade keeps the
	   art strong and lets the name stand white on it, as phase 009 draws it. */
	.cover { position: absolute; inset: 0; overflow: hidden; border-radius: inherit; }
	.cover img { width: 100%; height: 100%; object-fit: cover; }
	.scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgb(0 0 0 / 72%) 0%, rgb(0 0 0 / 28%) 55%, rgb(0 0 0 / 18%) 100%); }
</style>
