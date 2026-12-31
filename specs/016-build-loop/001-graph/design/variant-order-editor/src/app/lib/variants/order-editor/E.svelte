<!-- Variant E: the whole editor arrives as a sheet. The head carries the list
     name and Done at the top, the rows are flat with a leading quiet remove x
     and a trailing drag handle, and a removed title leaves a strip in its
     place. Inline (the part page) draws its own sheet panel; the real page
     lays it inside the Sheet part. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Thumb from './Thumb.svelte';
	import FailedNote from './FailedNote.svelte';
	import RemovedStrip from './RemovedStrip.svelte';
	import SavingMark from './SavingMark.svelte';
	import { OrderState } from './order-state.svelte.ts';
	import type { OrderEditorProps } from './types.ts';

	let props: OrderEditorProps = $props();
	const state = new OrderState(props);
	const listHref = $derived(to(`/lists/${props.list.id}`));
</script>

<div class="sheet" class:inline={state.inline}>
	{#if state.inline}<span class="grabber" aria-hidden="true"></span>{/if}

	<header class="shead">
		<div class="stitles">
			<h2>{t('requests.personalLists.editOrder')}</h2>
			<p class="sub">
				<span class="listname">{state.listName}</span>
				{#if state.busy}<SavingMark />{/if}
			</p>
		</div>
		<Button variant="primary" href={listHref}>{t('requests.personalLists.done')}</Button>
	</header>

	<p class="hint">{t('requests.personalLists.orderHint')}</p>
	{#if !state.canEdit}<p class="ro">{t('requests.personalLists.orderReadOnly')}</p>{/if}
	{#if state.notice}<FailedNote word={state.noticeWord} />{/if}

	<ol class="orderrows">
		{#each state.items as item, i (item.id)}
			{#if state.removed && state.removed.at === i}
				<li class="stripitem">
					<RemovedStrip
						text={t('requests.personalLists.removed', { name: state.removed.item.name })}
						onundo={() => state.undo()}
						ondismiss={() => state.dismiss()}
					/>
				</li>
			{/if}
			<li class="orderrow" class:lifted={state.dragId === item.id}>
				{#if state.canEdit}
					<span class="act remove">
						<IconButton
							icon="x"
							size="sm"
							variant="plain"
							label={t('requests.personalLists.removeName', { name: item.name })}
							tooltip={false}
							onclick={() => void state.remove(item)}
						/>
					</span>
				{/if}
				<span class="poster">
					<Thumb src={item.poster} name={item.name} />
				</span>
				<span class="text">
					<span class="name">{item.name}</span>
					<span class="line">{state.line(item)}</span>
				</span>
				{#if state.canEdit}
					<button
						class="handle"
						type="button"
						aria-label={t('requests.personalLists.dragName', { name: item.name })}
						onpointerdown={(e) => state.down(e, item)}
						onpointermove={(e) => state.over(e, item)}
						onpointerup={() => state.up()}
						onpointercancel={() => state.up()}
						onkeydown={(e) => state.keyed(e, item)}
					>
						<Icon name="menu" size={18} />
					</button>
				{/if}
			</li>
		{/each}
		{#if state.removed && state.removed.at >= state.items.length}
			<li class="stripitem">
				<RemovedStrip
					text={t('requests.personalLists.removed', { name: state.removed.item.name })}
					onundo={() => state.undo()}
					ondismiss={() => state.dismiss()}
				/>
			</li>
		{/if}
	</ol>
</div>

<style>
	.sheet {
		display: flex;
		flex-direction: column;
	}
	.sheet.inline {
		padding: var(--s-4);
		border: 1px solid var(--line);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		box-shadow: var(--shadow-modal);
	}
	.grabber {
		align-self: center;
		width: var(--s-10);
		height: var(--s-1);
		margin-bottom: var(--s-3);
		border-radius: var(--r-pill);
		background: var(--line-strong);
	}
	.shead {
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}
	.stitles {
		flex: 1;
		min-width: 0;
	}
	h2 {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		color: var(--text);
	}
	.sub {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		margin-top: var(--s-1);
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.listname {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.hint {
		margin: var(--s-3) 0 var(--s-4);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.ro {
		margin: 0 0 var(--s-4);
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.orderrows {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.stripitem {
		display: block;
		list-style: none;
	}
	.orderrow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-2);
		border-bottom: 1px solid var(--line);
	}
	.orderrow.lifted {
		background: var(--surface-2);
		border-radius: var(--r-btn);
		border-bottom-color: transparent;
		box-shadow: var(--shadow-lift);
	}
	.act {
		flex: none;
		display: inline-flex;
	}
	.remove :global(.ui-ibtn) {
		color: var(--text-muted);
	}
	.remove :global(.ui-ibtn):hover {
		color: var(--fail-text);
		background: color-mix(in srgb, var(--fail) 10%, transparent);
	}
	.poster {
		flex: none;
		display: block;
		width: 48px;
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
		color: var(--text);
		overflow-wrap: anywhere;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.handle {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text-muted);
		cursor: grab;
		touch-action: none;
	}
	.handle:hover {
		background: var(--surface-2);
		color: var(--text);
	}
	.handle:active {
		cursor: grabbing;
	}
	.handle:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	@media (hover: hover) {
		.orderrow:hover {
			background: var(--surface-2);
			border-radius: var(--r-btn);
		}
	}
</style>
