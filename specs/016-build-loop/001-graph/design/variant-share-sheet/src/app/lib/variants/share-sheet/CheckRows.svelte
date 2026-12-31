<!--
	The people of a list as check rows: a check circle at the start, the picture,
	the name and what the person may do. The whole row toggles. Kid accounts show
	dimmed with their own line and no circle to pick, so they read as a boundary.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import type { ListPerson } from '#lib/requests/personal-lists.ts';

	let {
		people,
		kids,
		picked,
		ontoggle
	}: {
		people: ListPerson[];
		kids: ListPerson[];
		picked: Set<number>;
		ontoggle: (id: number) => void;
	} = $props();
</script>

<div class="crows">
	{#each people as p (p.id)}
		<button
			type="button"
			class="crow"
			role="checkbox"
			aria-checked={picked.has(p.id ?? 0)}
			onclick={() => ontoggle(p.id ?? 0)}
		>
			<span class="circle" class:on={picked.has(p.id ?? 0)} aria-hidden="true">
				{#if picked.has(p.id ?? 0)}<Icon name="check" size={12} />{/if}
			</span>
			<Avatar name={p.display_name} src={p.avatar_url ?? null} size={36} />
			<span class="text">
				<span class="name">{p.display_name}</span>
				<span class="sub">{t('requests.personalLists.canSeeAdd')}</span>
			</span>
		</button>
	{/each}
	{#each kids as k (k.display_name)}
		<div class="crow off">
			<span class="circle" aria-hidden="true"></span>
			<Avatar name={k.display_name} src={k.avatar_url ?? null} size={36} />
			<span class="text">
				<span class="name">{k.display_name}</span>
				<span class="sub">{t('requests.personalLists.kidCannot')}</span>
			</span>
		</div>
	{/each}
</div>

<style>
	.crows {
		display: flex;
		flex-direction: column;
	}
	.crow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: 0;
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.crow + .crow {
		border-top: var(--border-w) solid var(--line);
	}
	button.crow:hover {
		background: var(--surface-2);
	}
	.crow:focus-visible {
		outline: none;
		box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--text) 35%, transparent);
	}
	.crow.off {
		opacity: var(--disabled-opacity);
		cursor: default;
	}
	.circle {
		flex: none;
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border: var(--border-w) solid var(--line-strong);
		border-radius: 50%;
		color: var(--text-on-red);
		transition:
			background var(--dur-fast) var(--ease-out),
			border-color var(--dur-fast) var(--ease-out);
	}
	.circle.on {
		border-color: var(--accent-fill);
		background: var(--accent-fill);
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.sub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
</style>
