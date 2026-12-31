<!-- Variant C: two halves of one sheet. The name and the visibility choice stay
	pinned in the top half; when Shared is chosen the household takes the lower
	half behind a hairline, as its own zone that scrolls in itself, so a long
	family never turns the sheet into a page. The cover pick gives the lower
	half to a wall of poster tiles. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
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
</script>

{#snippet body()}
	{#if mode === 'new'}
		<div class="top">
			<NameField value={name} {onname} />
			{#if !kid}
				<div class="who">
					<span class="wholabel">{t('requests.personalLists.whoCanSee')}</span>
					<div class="choices" role="radiogroup" aria-label={t('requests.personalLists.whoCanSee')}>
						<button class="choice" class:on={!shared} type="button" role="radio" aria-checked={!shared} onclick={() => onshared?.(false)}>
							<span class="radio" aria-hidden="true"></span>
							<span class="ctext">
								<span class="clabel">{t('requests.personalLists.private')}</span>
								<span class="csub">{t('requests.personalLists.onlyYou')}</span>
							</span>
						</button>
						<button class="choice" class:on={shared} type="button" role="radio" aria-checked={shared} onclick={() => onshared?.(true)}>
							<span class="radio" aria-hidden="true"></span>
							<span class="ctext">
								<span class="clabel">{t('requests.personalLists.shared')}</span>
								<span class="csub">{t('requests.personalLists.pickedLine')}</span>
							</span>
						</button>
					</div>
				</div>
			{/if}
		</div>
		{#if shared && !kid}
			<div class="lower">
				<div class="people">
					{#each people as p (p.id)}
						<div class="person">
							<Avatar name={p.display_name} src={p.avatar_url ?? null} size={36} />
							<span class="ptext">
								<span class="pname">{p.display_name}</span>
								<span class="psub">{t('requests.personalLists.canSeeAdd')}</span>
							</span>
							<PersonSwitch checked={isPicked(p.id)} label={p.display_name} onchange={() => onpick?.(p.id ?? 0)} />
						</div>
					{/each}
					{#each kids as k (k.display_name)}
						<div class="person">
							<Avatar name={k.display_name} src={k.avatar_url ?? null} size={36} />
							<span class="ptext">
								<span class="pname">{k.display_name}</span>
								<span class="psub">{t('requests.personalLists.kidCannot')}</span>
							</span>
							<PersonSwitch checked={false} disabled label={k.display_name} />
						</div>
					{/each}
				</div>
				{#if cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
			</div>
		{/if}
	{:else}
		<div class="grid">
			{#each items as item (item.id)}
				<button class="tile" type="button" onclick={() => oncover?.(item)} disabled={busyId !== null} aria-pressed={isCurrent(item)}>
					<span class="art">
						{#if item.poster}<img src={item.poster} alt="" />{:else}<ArtPlaceholder name={item.name} shape="poster" />{/if}
						{#if isCurrent(item)}<span class="badge"><CoverTick /></span>{/if}
					</span>
					<span class="tname">{item.name}</span>
				</button>
			{/each}
		</div>
	{/if}
{/snippet}

{#snippet foot()}
	{#if mode === 'new'}
		<div class="foot">
			<Button variant="primary" busy={busy} disabled={cannotSave} onclick={() => oncreate?.()} data-testid="new-list-create">{t('requests.personalLists.createList')}</Button>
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
	.top {
		display: flex;
		flex-direction: column;
	}
	.who {
		margin-top: var(--s-4);
	}
	.wholabel {
		display: block;
		margin-bottom: var(--s-2);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.choices {
		display: flex;
		flex-direction: column;
	}
	.choice {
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
	}
	.choice:hover {
		background: var(--surface-2);
	}
	.radio {
		flex: none;
		width: var(--s-5);
		height: var(--s-5);
		border: var(--border-w) solid var(--line-strong);
		border-radius: 50%;
		display: grid;
		place-items: center;
	}
	.choice.on .radio {
		border-color: var(--text);
	}
	.choice.on .radio::after {
		content: '';
		width: var(--s-3);
		height: var(--s-3);
		border-radius: 50%;
		background: var(--text);
	}
	.ctext {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.clabel {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.csub {
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}
	/* The lower half: its own zone behind a hairline, scrolling in itself. */
	.lower {
		margin-top: var(--s-4);
		padding-top: var(--s-3);
		border-top: var(--border-w) solid var(--line);
	}
	.people {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		max-height: calc(var(--s-16) * 6);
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
	.hint {
		margin: var(--s-2) 0 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.foot {
		display: flex;
		justify-content: flex-end;
		width: 100%;
	}
	/* The cover pick: a wall of faces, not a table of files. */
	.grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--s-3);
		max-height: calc(var(--s-16) * 7);
		overflow: auto;
		overscroll-behavior: contain;
	}
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		padding: 0;
		border: 0;
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.art {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.tile:hover:not(:disabled) .art {
		box-shadow: 0 0 0 var(--border-w) var(--text-muted);
	}
	.badge {
		position: absolute;
		inset-block-start: var(--s-1);
		inset-inline-end: var(--s-1);
	}
	.tname {
		font: var(--t-footnote);
		color: var(--text);
		overflow-wrap: anywhere;
	}
</style>
