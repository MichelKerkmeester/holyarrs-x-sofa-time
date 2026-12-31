<!--
	Form C: the choice is a tab bar at the top of the body, Private and Shared,
	and each tab is one view of the same question. The Private tab says who sees
	the list in one calm block. The Shared tab says it in one line above the
	people, held as a plain divided list with a check at the end of each picked
	row. Save saves the tab on show. Kid rows stay dimmed with their own line.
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

	const uid = $props.id();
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
	<div class="tabs" role="tablist" aria-label={title}>
		<button
			type="button"
			role="tab"
			id="{uid}-tab-private"
			aria-selected={!sheet.shared}
			aria-controls="{uid}-panel"
			class="tab"
			class:on={!sheet.shared}
			onclick={() => sheet.choose(false)}
		>
			{t('requests.personalLists.private')}
		</button>
		<button
			type="button"
			role="tab"
			id="{uid}-tab-shared"
			aria-selected={sheet.shared}
			aria-controls="{uid}-panel"
			class="tab"
			class:on={sheet.shared}
			onclick={() => sheet.choose(true)}
		>
			{t('requests.personalLists.shared')}
		</button>
	</div>
	<p class="intro">{t('requests.personalLists.shareBody')}</p>

	<div class="panel" role="tabpanel" id="{uid}-panel" aria-labelledby={sheet.shared ? `${uid}-tab-shared` : `${uid}-tab-private`}>
		{#if !sheet.shared}
			<div class="priv">
				<span class="picto" aria-hidden="true"><Icon name="eyeOff" size={24} /></span>
				<p class="plabel">{t('requests.personalLists.private')}</p>
				<p class="ponly">{t('requests.personalLists.onlyYou')}</p>
			</div>
		{:else}
			<p class="pwho">{t('requests.personalLists.withPicked')}</p>
			<div class="people">
				{#each people as p (p.id)}
					<button
						type="button"
						class="prow"
						role="checkbox"
						aria-checked={sheet.picked.has(p.id ?? 0)}
						onclick={() => sheet.toggle(p.id ?? 0)}
					>
						<Avatar name={p.display_name} src={p.avatar_url ?? null} size={36} />
						<span class="ptext">
							<span class="pname">{p.display_name}</span>
							<span class="psub">{t('requests.personalLists.canSeeAdd')}</span>
						</span>
						<span class="tick" class:on={sheet.picked.has(p.id ?? 0)} aria-hidden="true">
							{#if sheet.picked.has(p.id ?? 0)}<Icon name="check" size={12} />{/if}
						</span>
					</button>
				{/each}
				{#each kids as k (k.display_name)}
					<div class="prow off">
						<Avatar name={k.display_name} src={k.avatar_url ?? null} size={36} />
						<span class="ptext">
							<span class="pname">{k.display_name}</span>
							<span class="psub">{t('requests.personalLists.kidCannot')}</span>
						</span>
						<span class="tick" aria-hidden="true"></span>
					</div>
				{/each}
			</div>
			{#if sheet.cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
		{/if}
	</div>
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
	.tabs {
		display: flex;
		gap: var(--s-2);
		margin-bottom: var(--s-3);
	}
	.tab {
		flex: 1;
		padding: var(--s-2) var(--s-2) var(--s-3);
		border: 0;
		border-bottom: var(--border-w) solid var(--line);
		background: none;
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text-muted);
		cursor: pointer;
	}
	.tab:hover {
		color: var(--text);
	}
	.tab.on {
		color: var(--text);
		box-shadow: inset 0 -2px 0 var(--accent-fill);
	}
	.tab:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.tab.on:focus-visible {
		box-shadow:
			inset 0 -2px 0 var(--accent-fill),
			var(--focus-ring);
	}
	.intro {
		margin: 0 0 var(--s-4);
		font: var(--t-body);
		color: var(--text-muted);
	}
	.priv {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-5) 0 var(--s-4);
		text-align: center;
	}
	.picto {
		display: grid;
		place-items: center;
		width: var(--s-12);
		height: var(--s-12);
		border-radius: 50%;
		background: var(--surface-2);
		color: var(--text-muted);
	}
	.plabel {
		margin: 0;
		font: var(--t-headline);
		font-weight: 600;
		color: var(--text);
	}
	.ponly {
		margin: 0;
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.pwho {
		margin: 0 0 var(--s-3);
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.people {
		display: flex;
		flex-direction: column;
	}
	.prow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2);
		margin-inline: calc(-1 * var(--s-2));
		border: 0;
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.prow + .prow {
		border-top: var(--border-w) solid var(--line);
	}
	button.prow:hover {
		background: var(--surface-2);
	}
	.prow:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.prow.off {
		opacity: var(--disabled-opacity);
		cursor: default;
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
	.tick {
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
	.tick.on {
		border-color: var(--accent-fill);
		background: var(--accent-fill);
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
