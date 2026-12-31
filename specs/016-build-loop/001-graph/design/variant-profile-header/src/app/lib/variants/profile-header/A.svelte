<script lang="ts">
	// A: Marquee. The cover runs edge to edge and melts into the page. No box.
	import Avatar from '#lib/ui/Avatar.svelte';
	import HeaderActions from './HeaderActions.svelte';
	import RoleLine from './RoleLine.svelte';
	import type { ProfileHeaderProps } from './types.ts';

	let { name, role, avatarUrl, coverUrl, editHref, settingsHref, isKid, onshare, onalerts }: ProfileHeaderProps = $props();
</script>

<header class="marquee">
	<div class="art" class:empty={!coverUrl} aria-hidden="true">
		{#if coverUrl}<img src={coverUrl} alt="" decoding="async" />{/if}
	</div>
	<div class="foot">
		<div class="who">
			<span class="face"><Avatar {name} src={avatarUrl} size={80} /></span>
			<div class="id">
				<h1>{name}</h1>
				<RoleLine {role} />
			</div>
		</div>
		<HeaderActions {editHref} {settingsHref} {isKid} {onshare} {onalerts} />
	</div>
</header>

<style>
	.marquee { container-type: inline-size; }
	.art {
		height: 232px; margin-inline: calc(var(--gutter) * -1); overflow: hidden;
		-webkit-mask-image: linear-gradient(to bottom, var(--text) 40%, transparent);
		mask-image: linear-gradient(to bottom, var(--text) 40%, transparent);
	}
	.art img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 25%; }
	.art.empty { height: 160px; background: linear-gradient(160deg, var(--accent-soft), var(--surface-3)); }
	.foot { position: relative; display: flex; flex-direction: column; gap: var(--s-4); margin-top: calc(var(--s-12) * -1); }
	.who { display: flex; align-items: center; gap: var(--s-4); min-width: 0; }
	.face { display: flex; border-radius: 50%; box-shadow: 0 0 0 4px var(--bg); }
	.id { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	h1 { margin: 0; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); overflow-wrap: anywhere; }
	@container (min-width: 600px) {
		.art { height: 300px; margin-inline: 0; border-start-start-radius: var(--r-modal); border-start-end-radius: var(--r-modal); }
		.art.empty { height: 180px; }
		.foot { flex-direction: row; align-items: flex-end; justify-content: space-between; margin-top: calc(var(--s-16) * -1); padding-inline: var(--s-5); }
		h1 { font-size: calc(var(--text-3xl) * 1.3); }
	}
</style>
