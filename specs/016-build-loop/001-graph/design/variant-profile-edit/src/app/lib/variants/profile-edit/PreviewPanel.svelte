<script lang="ts">
	// The live preview of the profile as others see it: the draft cover behind,
	// the draft picture and the draft name on top of it. Three looks: a wide
	// banner above the form, a tall panel beside it, a compact strip on a phone.
	// An optional actions snippet sits at the end of the name row.
	import type { Snippet } from 'svelte';
	import Avatar from '#lib/ui/Avatar.svelte';

	let {
		coverUrl,
		picUrl,
		name,
		look = 'banner',
		actions
	}: {
		coverUrl: string | null;
		picUrl: string | null;
		name: string;
		look?: 'banner' | 'panel' | 'strip';
		actions?: Snippet;
	} = $props();
</script>

{#if look === 'strip'}
	<div class="strip">
		<span class="thumb">{#if coverUrl}<img src={coverUrl} alt="" decoding="async" />{/if}</span>
		<span class="strip-name">{name}</span>
	</div>
{:else}
	<div class="preview" class:panel={look === 'panel'}>
		{#if coverUrl}<img class="cover" src={coverUrl} alt="" decoding="async" />{:else}<span class="cover empty"></span>{/if}
		<span class="who">
			<span class="ring on-art"><Avatar {name} src={picUrl} size={look === 'panel' ? 72 : 64} /></span>
			<span class="name">{name}</span>
			{#if actions}<span class="acts">{@render actions()}</span>{/if}
		</span>
	</div>
{/if}

<style>
	.preview { position: relative; border-radius: var(--r-panel); overflow: hidden; background: var(--surface-2); aspect-ratio: var(--wide-ratio); max-height: 320px; }
	.preview.panel { aspect-ratio: auto; max-height: none; height: 100%; min-height: 420px; }
	.cover { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
	.cover.empty { background: var(--surface-2); }
	/* The scrim rides on the name row itself, so it covers the name however
	   many lines it takes, and fades into the cover above it. */
	.who { position: absolute; inset-inline: 0; bottom: 0; display: flex; align-items: center; gap: var(--s-3); padding: var(--s-6) var(--s-4) var(--s-4); background: linear-gradient(to top, var(--on-art-scrim-mid) 55%, var(--on-art-scrim-none)); }
	.ring { display: grid; place-items: center; padding: var(--s-1); border-radius: 50%; background: var(--surface-1); box-shadow: 0 0 0 var(--border-w) var(--line-strong); flex: none; }
	.ring.on-art { background: var(--on-art-fill); box-shadow: 0 0 0 var(--border-w) var(--on-art-ring); }
	.name { flex: 1; min-width: 0; color: var(--on-art); font: var(--t-title2); letter-spacing: var(--t-title2-track); text-wrap-style: balance; overflow-wrap: break-word; }
	.acts { flex: none; margin-inline-start: auto; }
	/* On a phone the action drops to its own line inside the preview, so the
	   name keeps the width of the row instead of breaking mid-word. */
	@media (max-width: 767px) {
		.who { flex-wrap: wrap; row-gap: var(--s-2); }
		.acts { flex-basis: 100%; display: flex; justify-content: flex-end; }
	}
	/* The compact strip: one row with a small cover, the picture and the name. */
	.strip { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 var(--border-w) var(--line)); }
	.thumb { width: 96px; aspect-ratio: var(--wide-ratio); border-radius: var(--r-card); overflow: hidden; background: var(--surface-2); flex: none; }
	.thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.strip-name { font: var(--t-headline); font-weight: 600; min-width: 0; overflow-wrap: break-word; }
</style>
