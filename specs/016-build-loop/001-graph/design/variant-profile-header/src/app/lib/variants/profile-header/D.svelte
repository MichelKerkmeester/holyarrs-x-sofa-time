<script lang="ts">
	// D: Ribbon. The shortest form: one band, the cover fading in and out between name and actions.
	import Avatar from '#lib/ui/Avatar.svelte';
	import HeaderActions from './HeaderActions.svelte';
	import RoleLine from './RoleLine.svelte';
	import type { ProfileHeaderProps } from './types.ts';

	let { name, role, avatarUrl, coverUrl, editHref, settingsHref, isKid, onshare, onalerts }: ProfileHeaderProps = $props();
</script>

<header class="wrap">
	<div class="ribbon">
		<div class="who">
			<Avatar {name} src={avatarUrl} size={56} />
			<div class="id">
				<h1>{name}</h1>
				<RoleLine {role} />
			</div>
		</div>
		<div class="art" class:empty={!coverUrl} aria-hidden="true">
			{#if coverUrl}<img src={coverUrl} alt="" decoding="async" />{/if}
		</div>
		<div class="acts"><HeaderActions {editHref} {settingsHref} {isKid} {onshare} {onalerts} /></div>
	</div>
</header>

<style>
	.wrap { container-type: inline-size; }
	.ribbon { display: grid; grid-template-columns: minmax(0, 1fr) 88px; grid-template-areas: 'who art' 'acts acts'; column-gap: var(--s-2); border-block: 1px solid var(--line); }
	.who { grid-area: who; display: flex; align-items: center; gap: var(--s-3); min-width: 0; padding-block: var(--s-3); }
	.id { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	h1 { margin: 0; font: var(--t-title2); letter-spacing: var(--t-title2-track); overflow-wrap: anywhere; }
	.art {
		grid-area: art; position: relative; min-height: 80px; overflow: hidden;
		-webkit-mask-image: linear-gradient(to right, transparent, var(--text) 35%, var(--text) 65%, transparent);
		mask-image: linear-gradient(to right, transparent, var(--text) 35%, var(--text) 65%, transparent);
	}
	.art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 25%; }
	.art.empty { background: var(--accent-soft); }
	.acts { grid-area: acts; padding-bottom: var(--s-3); }
	@container (min-width: 600px) {
		.ribbon { grid-template-columns: fit-content(45%) minmax(0, 1fr) auto; grid-template-areas: 'who art acts'; column-gap: var(--s-4); align-items: center; }
		.art { align-self: stretch; min-height: 104px; }
		.acts { padding: 0; }
		.acts :global(.actions) { flex-wrap: nowrap; }
	}
</style>
