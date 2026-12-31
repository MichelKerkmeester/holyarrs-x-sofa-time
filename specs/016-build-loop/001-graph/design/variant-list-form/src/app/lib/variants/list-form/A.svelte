<!-- Variant A: one row per fact. Who can see it is one quiet row that already
	says the choice and opens its two choices under itself; the household joins
	the same column and scrolls in its own area, so the name and Create list
	stay reachable. The cover pick keeps the same calm rows. -->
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
		choicesOpen = false,
		onname,
		onshared,
		onpick,
		onchoicesopen,
		oncreate,
		oncover,
		onclose
	}: ListFormProps = $props();

	const title = $derived(mode === 'new' ? t('requests.personalLists.newList') : t('requests.personalLists.changeCover'));
	const cannotSave = $derived(mode === 'new' && !kid && shared && picked.length === 0);
	const isPicked = (id?: number) => picked.includes(id ?? -1);
	const isCurrent = (item: ListItem) => !!list?.cover_backdrop && item.backdrop === list.cover_backdrop;
	const items = $derived(list?.items ?? []);

	function choose(next: boolean) {
		onshared?.(next);
		onchoicesopen?.(false);
	}
</script>

{#snippet body()}
	{#if mode === 'new'}
		<NameField value={name} {onname} />
		{#if !kid}
			<div class="who">
				<button class="fact" type="button" aria-expanded={choicesOpen} onclick={() => onchoicesopen?.(!choicesOpen)}>
					<span class="ftext">
						<span class="flabel">{t('requests.personalLists.whoCanSee')}</span>
						<span class="fvalue">{shared ? t('requests.personalLists.shared') : t('requests.personalLists.private')}</span>
						<span class="fsub">{shared ? t('requests.personalLists.pickedLine') : t('requests.personalLists.onlyYou')}</span>
					</span>
					<span class="chev" class:open={choicesOpen} aria-hidden="true"><Icon name="chevronDown" size={18} /></span>
				</button>
				{#if choicesOpen}
					<div class="choices" role="radiogroup" aria-label={t('requests.personalLists.whoCanSee')}>
						<button class="choice" class:on={!shared} type="button" role="radio" aria-checked={!shared} onclick={() => choose(false)}>
							<span class="radio" aria-hidden="true"></span>
							<span class="ctext">
								<span class="clabel">{t('requests.personalLists.private')}</span>
								<span class="csub">{t('requests.personalLists.onlyYou')}</span>
							</span>
						</button>
						<button class="choice" class:on={shared} type="button" role="radio" aria-checked={shared} onclick={() => choose(true)}>
							<span class="radio" aria-hidden="true"></span>
							<span class="ctext">
								<span class="clabel">{t('requests.personalLists.shared')}</span>
								<span class="csub">{t('requests.personalLists.pickedLine')}</span>
							</span>
						</button>
					</div>
				{/if}
			</div>
			{#if shared}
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
			{/if}
		{/if}
	{:else}
		<div class="rows">
			{#each items as item (item.id)}
				<button class="row" class:current={isCurrent(item)} type="button" onclick={() => oncover?.(item)} disabled={busyId !== null} aria-pressed={isCurrent(item)}>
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
	.who {
		margin-top: var(--s-4);
	}
	.fact {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.fact:hover {
		border-color: var(--line-strong);
	}
	.ftext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.flabel {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.fvalue {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.fsub {
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}
	.chev {
		flex: none;
		display: grid;
		place-items: center;
		color: var(--text-muted);
		transition: transform var(--dur) var(--ease-out);
	}
	.chev.open {
		transform: rotate(180deg);
	}
	.choices {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-2);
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
	.row.current {
		background: var(--surface-2);
	}
	.poster {
		position: relative;
		flex: none;
		width: var(--s-10);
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
