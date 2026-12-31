<script lang="ts">
	// C: Ticket. A cinema ticket: the cover on one part, the person on the stub, a tear line between.
	import Avatar from '#lib/ui/Avatar.svelte';
	import HeaderActions from './HeaderActions.svelte';
	import RoleLine from './RoleLine.svelte';
	import type { ProfileHeaderProps } from './types.ts';

	let { name, role, avatarUrl, coverUrl, editHref, settingsHref, isKid, onshare, onalerts }: ProfileHeaderProps = $props();
</script>

<header class="wrap">
	<div class="ticket">
		<div class="art" class:empty={!coverUrl} aria-hidden="true">
			{#if coverUrl}<img src={coverUrl} alt="" decoding="async" />{/if}
		</div>
		<div class="tear" aria-hidden="true"></div>
		<div class="stub">
			<div class="who">
				<Avatar {name} src={avatarUrl} size={64} />
				<div class="id">
					<h1>{name}</h1>
					<RoleLine {role} />
				</div>
			</div>
			<HeaderActions {editHref} {settingsHref} {isKid} {onshare} {onalerts} />
		</div>
	</div>
</header>

<style>
	.wrap { container-type: inline-size; }
	.ticket { display: flex; flex-direction: column; overflow: hidden; border-radius: var(--r-modal); background: var(--surface-1); box-shadow: inset 0 0 0 1px var(--line); }
	.art { position: relative; height: 148px; margin: var(--s-2) var(--s-2) 0; overflow: hidden; border-radius: var(--r-card); }
	.art img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 25%; }
	.art.empty { background: repeating-linear-gradient(135deg, var(--accent-soft) 0 var(--s-3), transparent var(--s-3) var(--s-6)); }
	.tear { position: relative; height: var(--s-6); }
	.tear::before { content: ''; position: absolute; inset-inline: var(--s-5); top: 50%; border-top: 2px dashed var(--line-strong); }
	/* The two bites out of the edge, half of each is cut off by the ticket. */
	.tear::after {
		content: ''; position: absolute; inset-block: 0; inset-inline: calc(var(--s-3) * -1);
		background:
			radial-gradient(circle closest-side, var(--bg) 92%, var(--line) 94% 99%, transparent) left / var(--s-6) var(--s-6) no-repeat,
			radial-gradient(circle closest-side, var(--bg) 92%, var(--line) 94% 99%, transparent) right / var(--s-6) var(--s-6) no-repeat;
	}
	.stub { display: flex; flex-direction: column; gap: var(--s-4); padding: var(--s-1) var(--s-4) var(--s-4); }
	.who { display: flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.id { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	h1 { margin: 0; font: var(--t-title1); letter-spacing: var(--t-title1-track); overflow-wrap: anywhere; }
	@container (min-width: 600px) {
		.ticket { flex-direction: row-reverse; align-items: stretch; }
		.art { flex: 1; height: auto; min-height: 200px; margin: var(--s-2); margin-inline-start: 0; }
		.tear { width: var(--s-6); height: auto; }
		.tear::before { inset-block: var(--s-5); inset-inline: 50% auto; border-top: 0; border-inline-start: 2px dashed var(--line-strong); }
		.tear::after {
			inset-block: calc(var(--s-3) * -1); inset-inline: 0;
			background:
				radial-gradient(circle closest-side, var(--bg) 92%, var(--line) 94% 99%, transparent) top / var(--s-6) var(--s-6) no-repeat,
				radial-gradient(circle closest-side, var(--bg) 92%, var(--line) 94% 99%, transparent) bottom / var(--s-6) var(--s-6) no-repeat;
		}
		.stub { flex: none; width: 320px; justify-content: center; padding: var(--s-5); padding-inline-end: var(--s-1); }
	}
</style>
