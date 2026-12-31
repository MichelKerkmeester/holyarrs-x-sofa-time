<!-- Variant B: one switch, one line. Private and Shared are one calm row with a
	switch at its end and the consequence said in one line under the label.
	Picked people wear a tick on their picture and their switches rest in ink,
	so red stays only on Create list. The cover pick opens scrolled to the
	title that is the cover now. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Frame from './frame.svelte';
	import NameField from './name-field.svelte';
	import PersonSwitch from './person-switch.svelte';
	import CoverTick from './cover-tick.svelte';
	import type { ListFormProps } from './types.ts';
	import type { ListItem } from '#lib/requests/personal-lists.ts';

	let {
		mode,
		open = $bindable(false),
		kid = false,
		name = '',
		shared = false,
		people = [],
		kids = [],
		picked = [],
		list,
		busy = false,
		busyId = null,
		inline = false,
		region = 'all',
		onname,
		onshared,
		onpick,
		oncreate,
		oncover,
		onclose
	}: ListFormProps = $props();

	const title = $derived(mode === 'new' ? t('requests.personalLists.newList') : t('requests.personalLists.changeCover'));
	const cannotSave = $derived(mode === 'new' && !kid && shared && picked.length === 0);
	const isPicked = (id?: number) => picked.includes(id ?? -1);
	const isCurrent = (item: ListItem) => !!list?.cover_backdrop && item.backdrop === list.cover_backdrop;
	const items = $derived(list?.items ?? []);

	// The cover pick opens with the title that is the cover now in view, so the
	// tick is findable in a long list without hunting for it.
	let rowsEl = $state<HTMLDivElement>();
	$effect(() => {
		if (mode !== 'cover' || !rowsEl || !list) return;
		const current = rowsEl.querySelector<HTMLElement>('[aria-pressed="true"]');
		if (!current) return;
		const r = rowsEl.getBoundingClientRect();
		const c = current.getBoundingClientRect();
		rowsEl.scrollTop += c.top - r.top - (r.height - c.height) / 2;
	});
</script>

{#snippet body()}
	{#if mode === 'new'}
		<NameField value={name} {onname} />
		{#if !kid}
			<div class="who">
				<span class="wholabel">{t('requests.personalLists.whoCanSee')}</span>
				<label class="switch brow">
					<span class="btext">
						<span class="blabel">{shared ? t('requests.personalLists.shared') : t('requests.personalLists.private')}</span>
						<span class="bsub">{shared ? t('requests.personalLists.pickedLine') : t('requests.personalLists.onlyYou')}</span>
					</span>
					<input type="checkbox" role="switch" checked={shared} aria-label={t('requests.personalLists.whoCanSee')} onchange={(e) => onshared?.(e.currentTarget.checked)} />
					<span class="sw" aria-hidden="true"></span>
				</label>
			</div>
			{#if shared}
				<div class="people">
					{#each people as p (p.id)}
						<div class="person">
							<span class="avwrap">
								<Avatar name={p.display_name} src={p.avatar_url ?? null} size={36} />
								{#if isPicked(p.id)}<span class="ptick" aria-hidden="true"><Icon name="check" size={12} /></span>{/if}
							</span>
							<span class="ptext">
								<span class="pname">{p.display_name}</span>
								<span class="psub">{t('requests.personalLists.canSeeAdd')}</span>
							</span>
							<PersonSwitch quiet checked={isPicked(p.id)} label={p.display_name} onchange={() => onpick?.(p.id ?? 0)} />
						</div>
					{/each}
					{#each kids as k (k.display_name)}
						<div class="person">
							<Avatar name={k.display_name} src={k.avatar_url ?? null} size={36} />
							<span class="ptext">
								<span class="pname">{k.display_name}</span>
								<span class="psub">{t('requests.personalLists.kidCannot')}</span>
							</span>
							<PersonSwitch quiet checked={false} disabled label={k.display_name} />
						</div>
					{/each}
				</div>
			{/if}
		{/if}
	{:else}
		<div class="rows" bind:this={rowsEl}>
			{#each items as item (item.id)}
				<button class="row" type="button" onclick={() => oncover?.(item)} disabled={busyId !== null} aria-pressed={isCurrent(item)}>
					<span class="poster">
						{#if item.poster}<img src={item.poster} alt="" />{:else}<ArtPlaceholder name={item.name} shape="poster" />{/if}
					</span>
					<span class="name">{item.name}</span>
					{#if isCurrent(item)}<CoverTick />{/if}
				</button>
			{/each}
		</div>
	{/if}
{/snippet}

{#snippet foot()}
	{#if mode === 'new'}
		<div class="foot">
			{#if cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
			<div class="footrow">
				<Button variant="primary" busy={busy} disabled={cannotSave} onclick={() => oncreate?.()} data-testid="new-list-create">{t('requests.personalLists.createList')}</Button>
			</div>
		</div>
	{/if}
{/snippet}

{#if region === 'body'}
	{@render body()}
{:else if region === 'footer'}
	{@render foot()}
{:else if inline}
	<Frame {title} {onclose} foot={mode === 'new' ? foot : undefined}>{@render body()}</Frame>
{:else}
	<Sheet bind:open {title} size="sm" onclose={() => onclose?.()} footer={mode === 'new' ? foot : undefined}>{@render body()}</Sheet>
{/if}

<style>
	.who {
		margin-top: var(--s-4);
	}
	.wholabel {
		display: block;
		margin-bottom: var(--s-2);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	/* One calm row: the whole row is the label of the switch, so a press
	   anywhere on it turns sharing on or off. */
	.brow {
		display: flex;
		width: 100%;
		padding: var(--s-3);
		border-radius: var(--r-btn);
		background: var(--surface-2);
	}
	.btext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.blabel {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
	}
	.bsub {
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}
	/* This form reserves red for the main action: an on switch rests in ink. */
	.brow input:checked + .sw {
		background: var(--text);
	}
	.people {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-3);
		max-height: calc(var(--s-16) * 5);
		overflow: auto;
		overscroll-behavior: contain;
	}
	.person {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		padding: var(--s-2);
		border-radius: var(--r-btn);
	}
	.avwrap {
		position: relative;
		flex: none;
		display: grid;
	}
	/* The pick shows on the picture, so the eye reads it without colour. */
	.ptick {
		position: absolute;
		inset-block-end: 0;
		inset-inline-end: 0;
		display: grid;
		place-items: center;
		width: var(--s-4);
		height: var(--s-4);
		border-radius: 50%;
		background: var(--text);
		color: var(--bg);
		box-shadow: 0 0 0 var(--border-w) var(--surface-1);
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
		color: var(--text);
		overflow-wrap: anywhere;
	}
	.psub {
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}
	.foot {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		width: 100%;
	}
	/* The reason stands on the button's own bar, never a dead button alone. */
	.hint {
		margin: 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.footrow {
		display: flex;
		justify-content: flex-end;
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		max-height: calc(var(--s-16) * 7);
		overflow: auto;
		overscroll-behavior: contain;
	}
	.row {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.row:hover:not(:disabled) {
		background: var(--surface-2);
	}
	.poster {
		position: relative;
		flex: none;
		width: var(--s-12);
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.name {
		flex: 1;
		min-width: 0;
		font: var(--t-subhead);
		overflow-wrap: anywhere;
	}
</style>
