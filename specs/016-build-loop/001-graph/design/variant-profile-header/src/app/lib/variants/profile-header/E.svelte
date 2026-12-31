<script lang="ts">
	// E: Poster. A very large name, and the cover standing beside it as a tilted poster.
	import Avatar from '#lib/ui/Avatar.svelte';
	import HeaderActions from './HeaderActions.svelte';
	import RoleLine from './RoleLine.svelte';
	import type { ProfileHeaderProps } from './types.ts';

	let { name, role, avatarUrl, coverUrl, editHref, settingsHref, isKid, onshare, onalerts }: ProfileHeaderProps = $props();
</script>

<header class="wrap">
	<div class="bill">
		<div class="id">
			<RoleLine {role} />
			<h1>{name}</h1>
		</div>
		<div class="stand">
			<div class="poster" class:empty={!coverUrl} aria-hidden="true">
				{#if coverUrl}<img src={coverUrl} alt="" decoding="async" />{/if}
			</div>
			<span class="face"><Avatar {name} src={avatarUrl} size={64} /></span>
		</div>
		<div class="acts"><HeaderActions {editHref} {settingsHref} {isKid} {onshare} {onalerts} /></div>
	</div>
</header>

<style>
	.wrap { container-type: inline-size; }
	.bill { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'id stand' 'acts acts'; gap: var(--s-4) var(--s-6); padding-block: var(--s-4); }
	.id { grid-area: id; align-self: center; display: flex; flex-direction: column; align-items: flex-start; gap: var(--s-2); min-width: 0; }
	h1 { margin: 0; font: var(--t-large-title); font-size: calc(var(--text-3xl) * 1.3); line-height: 1; letter-spacing: var(--t-large-title-track); overflow-wrap: anywhere; }
	.stand { grid-area: stand; position: relative; margin-inline-end: var(--s-2); }
	.poster { position: relative; width: 112px; aspect-ratio: var(--poster-ratio); overflow: hidden; border-radius: var(--r-card); box-shadow: var(--shadow-lift); rotate: 5deg; }
	:global([dir='rtl']) .poster { rotate: -5deg; }
	.poster img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.poster.empty { background: linear-gradient(160deg, var(--accent-soft), var(--surface-3)); }
	.face { position: absolute; display: flex; bottom: calc(var(--s-3) * -1); inset-inline-start: calc(var(--s-8) * -1); border-radius: 50%; box-shadow: 0 0 0 4px var(--bg); }
	.acts { grid-area: acts; }
	@container (min-width: 600px) {
		.bill { grid-template-areas: 'id stand' 'acts stand'; column-gap: var(--s-12); padding-inline: var(--s-2); }
		.id { align-self: end; }
		.acts { align-self: start; }
		h1 { font-size: calc(var(--text-3xl) * 2); }
		.poster { width: 160px; }
		.stand { margin-inline-end: var(--s-6); }
	}
</style>
