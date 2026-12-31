<!--
	Form A: the choice is one segmented bar under the title, and the people it
	opens are a grid of faces. The line under the bar says who gets access in
	the words of the picked segment, so the bar reads as one state control and
	never as two buttons. Picked faces carry a check badge; Kid faces stay
	dimmed with their own line.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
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
	<SegmentedControl
		label={title}
		options={[
			{ value: 'private', label: t('requests.personalLists.private') },
			{ value: 'shared', label: t('requests.personalLists.shared') }
		]}
		value={sheet.shared ? 'shared' : 'private'}
		onchange={(v) => sheet.choose(v === 'shared')}
	/>
	<p class="sense">{sheet.shared ? t('requests.personalLists.withPicked') : t('requests.personalLists.onlyYou')}</p>

	{#if sheet.shared}
		<div class="faces">
			{#each people as p (p.id)}
				<button
					type="button"
					class="face"
					class:on={sheet.picked.has(p.id ?? 0)}
					role="checkbox"
					aria-checked={sheet.picked.has(p.id ?? 0)}
					onclick={() => sheet.toggle(p.id ?? 0)}
				>
					<span class="av">
						<Avatar name={p.display_name} src={p.avatar_url ?? null} size={48} />
						{#if sheet.picked.has(p.id ?? 0)}<span class="badge" aria-hidden="true"><Icon name="check" size={10} /></span>{/if}
					</span>
					<span class="fname">{p.display_name}</span>
					<span class="fsub">{t('requests.personalLists.canSeeAdd')}</span>
				</button>
			{/each}
			{#each kids as k (k.display_name)}
				<div class="face off">
					<span class="av"><Avatar name={k.display_name} src={k.avatar_url ?? null} size={48} /></span>
					<span class="fname">{k.display_name}</span>
					<span class="fsub">{t('requests.personalLists.kidCannot')}</span>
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
	.sense {
		margin: var(--s-2) 0 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.faces {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--s-3);
		margin-top: var(--s-4);
	}
	.face {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--tap);
		padding: var(--s-3) var(--s-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		color: var(--text);
		text-align: center;
		cursor: pointer;
		transition:
			border-color var(--dur-fast) var(--ease-out),
			background var(--dur-fast) var(--ease-out);
	}
	button.face:hover {
		border-color: var(--line-strong);
	}
	.face.on {
		border-color: var(--accent-fill);
		background: var(--accent-soft);
	}
	.face:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.face.off {
		opacity: var(--disabled-opacity);
		cursor: default;
	}
	.av {
		position: relative;
		display: grid;
		place-items: center;
	}
	.badge {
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
	.fname {
		font: var(--t-subhead);
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.fsub {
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
