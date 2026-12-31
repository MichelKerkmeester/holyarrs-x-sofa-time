<!--
	Form D: the choice is two large tiles side by side, each with its icon, its
	name and its sentence, so both answers say who gets access before anything
	is picked. The picked tile takes the accent edge and a check badge. When
	Shared is picked, the people follow as rows where the picture carries the
	state: a picked face wears the accent ring and its check badge. Kid rows
	stay dimmed with their own line.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Frame from './Frame.svelte';
	import Head from './Head.svelte';
	import { ShareState } from './share-state.svelte.ts';
	import type { ShareSheetProps } from './types.ts';

	let {
		open = $bindable(false),
		list,
		people,
		kids,
		onsaved,
		inline = false,
		busy: forceBusy = false,
		failed: forceFailed = false
	}: ShareSheetProps = $props();

	const title = t('requests.personalLists.sharing');
	const sheet = new ShareState(
		() => open || inline,
		() => list
	);
	const working = $derived(forceBusy || sheet.busy);
	const showFailed = $derived(forceFailed || sheet.failed);
	const close = () => {
		if (!inline) open = false;
	};
</script>

{#snippet body()}
	<p class="intro">{t('requests.personalLists.shareBody')}</p>

	<div class="tiles" role="radiogroup" aria-label={title}>
		<button
			type="button"
			class="tile"
			class:on={!sheet.shared}
			role="radio"
			aria-checked={!sheet.shared}
			onclick={() => sheet.choose(false)}
		>
			<span class="ticto" aria-hidden="true"><Icon name="eyeOff" size={22} /></span>
			<span class="tlabel">{t('requests.personalLists.private')}</span>
			<span class="tsub">{t('requests.personalLists.onlyYou')}</span>
			{#if !sheet.shared}<span class="tbadge" aria-hidden="true"><Icon name="check" size={10} /></span>{/if}
		</button>
		<button
			type="button"
			class="tile"
			class:on={sheet.shared}
			role="radio"
			aria-checked={sheet.shared}
			onclick={() => sheet.choose(true)}
		>
			<span class="ticto" aria-hidden="true"><Icon name="people" size={22} /></span>
			<span class="tlabel">{t('requests.personalLists.shared')}</span>
			<span class="tsub">{t('requests.personalLists.withPicked')}</span>
			{#if sheet.shared}<span class="tbadge" aria-hidden="true"><Icon name="check" size={10} /></span>{/if}
		</button>
	</div>

	{#if sheet.shared}
		<div class="people">
			{#each people as p (p.id)}
				<button
					type="button"
					class="prow"
					class:on={sheet.picked.has(p.id ?? 0)}
					role="checkbox"
					aria-checked={sheet.picked.has(p.id ?? 0)}
					onclick={() => sheet.toggle(p.id ?? 0)}
				>
					<span class="pav" class:on={sheet.picked.has(p.id ?? 0)}>
						<Avatar name={p.display_name} src={p.avatar_url ?? null} size={40} />
						{#if sheet.picked.has(p.id ?? 0)}<span class="pbadge" aria-hidden="true"><Icon name="check" size={10} /></span>{/if}
					</span>
					<span class="ptext">
						<span class="pname">{p.display_name}</span>
						<span class="psub">{t('requests.personalLists.canSeeAdd')}</span>
					</span>
				</button>
			{/each}
			{#each kids as k (k.display_name)}
				<div class="prow off">
					<span class="pav"><Avatar name={k.display_name} src={k.avatar_url ?? null} size={40} /></span>
					<span class="ptext">
						<span class="pname">{k.display_name}</span>
						<span class="psub">{t('requests.personalLists.kidCannot')}</span>
					</span>
				</div>
			{/each}
		</div>
		{#if sheet.cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
	{/if}
	{#if showFailed}<p class="failed" role="alert">{t('requests.personalLists.shareFailed')}</p>{/if}
{/snippet}

{#snippet foot()}
	<Button variant="primary" size="lg" full busy={working} disabled={sheet.cannotSave} onclick={() => void sheet.save(list, close, onsaved, inline)}>
		{t('requests.personalLists.save')}
	</Button>
{/snippet}

{#if inline}
	<Frame foot={foot}>
		<Head {title} onclose={close} closeLabel={t('ui.sheet.close')} />
		{@render body()}
	</Frame>
{:else}
	<Sheet bind:open {title} size="sm" onclose={() => (open = false)}>
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.intro {
		margin: 0 0 var(--s-4);
		font: var(--t-body);
		color: var(--text-muted);
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--s-3);
	}
	.tile {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-2);
		min-height: var(--tap);
		padding: var(--s-4) var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		color: var(--text);
		text-align: start;
		cursor: pointer;
		transition:
			border-color var(--dur-fast) var(--ease-out),
			background var(--dur-fast) var(--ease-out);
	}
	.tile:hover {
		border-color: var(--line-strong);
	}
	.tile.on {
		border-color: var(--accent-fill);
		background: var(--accent-soft);
	}
	.tile:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.ticto {
		display: grid;
		place-items: center;
		width: var(--s-10);
		height: var(--s-10);
		border-radius: 50%;
		background: var(--surface-2);
		color: var(--text-muted);
	}
	.tile.on .ticto {
		background: var(--surface-1);
		color: var(--accent-text);
	}
	.tlabel {
		font: var(--t-headline);
		font-weight: 600;
	}
	.tsub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.tbadge {
		position: absolute;
		inset-block-start: var(--s-2);
		inset-inline-end: var(--s-2);
		display: grid;
		place-items: center;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--accent-fill);
		color: var(--text-on-red);
	}
	.people {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-4);
	}
	.prow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
		transition: background var(--dur-fast) var(--ease-out);
	}
	button.prow:hover {
		background: var(--surface-2);
	}
	.prow.on {
		background: var(--accent-soft);
	}
	.prow:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.prow.off {
		opacity: var(--disabled-opacity);
		cursor: default;
	}
	.pav {
		position: relative;
		flex: none;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	.pav.on {
		box-shadow: 0 0 0 2px var(--accent-fill);
	}
	.pbadge {
		position: absolute;
		inset-block-end: 0;
		inset-inline-end: 0;
		display: grid;
		place-items: center;
		width: 16px;
		height: 16px;
		border: var(--border-w) solid var(--surface-1);
		border-radius: 50%;
		background: var(--accent-fill);
		color: var(--text-on-red);
	}
	.ptext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.pname {
		font: var(--t-subhead);
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.psub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.hint {
		margin: var(--s-3) 0 0;
		font: var(--t-footnote);
		color: var(--wait-text);
	}
	.failed {
		margin: var(--s-3) 0 0;
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--fail-text);
	}
</style>
