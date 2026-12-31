<script lang="ts">
	// B: Afterglow. Everything centred, lit by the colours of the cover. No box, no hard edge.
	import Avatar from '#lib/ui/Avatar.svelte';
	import HeaderActions from './HeaderActions.svelte';
	import RoleLine from './RoleLine.svelte';
	import type { ProfileHeaderProps } from './types.ts';

	let { name, role, avatarUrl, coverUrl, editHref, settingsHref, isKid, onshare, onalerts }: ProfileHeaderProps = $props();
</script>

<header class="glow">
	<div class="light" class:empty={!coverUrl} aria-hidden="true">
		{#if coverUrl}<img src={coverUrl} alt="" decoding="async" />{/if}
	</div>
	<span class="face"><Avatar {name} src={avatarUrl} size={128} /></span>
	<h1>{name}</h1>
	<RoleLine {role} />
	<div class="row"><HeaderActions {editHref} {settingsHref} {isKid} {onshare} {onalerts} /></div>
</header>

<style>
	.glow { position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: center; gap: var(--s-2); padding-block: var(--s-8) var(--s-4); text-align: center; }
	.light {
		position: absolute; z-index: -1; inset-block: 0; inset-inline: calc(var(--gutter) * -1); overflow: hidden;
		-webkit-mask-image: radial-gradient(closest-side, var(--text) 25%, transparent);
		mask-image: radial-gradient(closest-side, var(--text) 25%, transparent);
	}
	.light img { width: 100%; height: 100%; object-fit: cover; filter: blur(40px) saturate(250%); transform: scale(1.3); opacity: 0.7; }
	.light.empty { background: var(--accent); opacity: 0.3; }
	.face { display: flex; margin-bottom: var(--s-2); border-radius: 50%; box-shadow: 0 0 0 4px var(--bg), var(--shadow-lift); }
	h1 { margin: 0; max-width: 100%; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); overflow-wrap: anywhere; }
	.row { margin-top: var(--s-4); }
	.row :global(.actions) { justify-content: center; }
</style>
