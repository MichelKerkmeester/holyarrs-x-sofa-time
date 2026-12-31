<!--
	The present share sheet, drawn inline for the part page so the owner can lay
	it beside the five new forms. The script, the parts and the words are the
	present ones; only the wrapper changes, from the modal sheet to the page
	flow, and the raw values of the present file stand as tokens here. The
	failed prop draws the failure word inside the sheet; the real sheet shows
	the same word as a toast, which a cropped picture would cut away.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Frame from './Frame.svelte';
	import Head from './Head.svelte';
	import { saveSharing, type ListAnswer, type ListPerson } from '#lib/requests/personal-lists.ts';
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
	let shared = $state(list.shared);
	let picked = $state<Set<number>>(new Set(list.shared_with ?? []));
	let busy = $state(false);

	const working = $derived(forceBusy || busy);
	const cannotSave = $derived(shared && picked.size === 0);

	function toggle(id: number) {
		const next = new Set(picked);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		picked = next;
	}

	async function save() {
		// A drawing never writes; the real sheet saves through the same call.
		if (inline || busy || cannotSave) return;
		busy = true;
		try {
			await saveSharing(list.id, shared ? [...picked] : []);
			open = false;
			onsaved?.(shared);
		} catch {
			// The sheet stays open so the pick can be saved again.
			toasts.push(t('requests.personalLists.shareFailed'), 'fail');
		} finally {
			busy = false;
		}
	}
</script>

{#snippet body()}
	<p class="body">{t('requests.personalLists.shareBody')}</p>

	<div class="choices" role="radiogroup" aria-label={title}>
		<button class="choice" class:on={!shared} type="button" role="radio" aria-checked={!shared} onclick={() => (shared = false)}>
			<span class="radio" aria-hidden="true"></span>
			<span class="ctext">
				<span class="clabel">{t('requests.personalLists.private')}</span>
				<span class="csub">{t('requests.personalLists.onlyYou')}</span>
			</span>
		</button>
		<button class="choice" class:on={shared} type="button" role="radio" aria-checked={shared} onclick={() => (shared = true)}>
			<span class="radio" aria-hidden="true"></span>
			<span class="ctext">
				<span class="clabel">{t('requests.personalLists.shared')}</span>
				<span class="csub">{t('requests.personalLists.withPicked')}</span>
			</span>
		</button>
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
					<button
						class="switch"
						class:on={picked.has(p.id ?? 0)}
						type="button"
						role="switch"
						aria-checked={picked.has(p.id ?? 0)}
						aria-label={p.display_name}
						onclick={() => toggle(p.id ?? 0)}
					>
						<span class="track"></span>
					</button>
				</div>
			{/each}
			{#each kids as k (k.display_name)}
				<div class="person off">
					<Avatar name={k.display_name} src={k.avatar_url ?? null} size={36} />
					<span class="ptext">
						<span class="pname">{k.display_name}</span>
						<span class="psub">{t('requests.personalLists.kidCannot')}</span>
					</span>
					<span class="switch disabled" aria-hidden="true"><span class="track"></span></span>
				</div>
			{/each}
		</div>
		{#if cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
	{/if}
	{#if forceFailed}<p class="failed" role="alert">{t('requests.personalLists.shareFailed')}</p>{/if}
{/snippet}

{#snippet foot()}
	<Button variant="primary" busy={working} disabled={cannotSave} onclick={() => void save()}>{t('requests.personalLists.save')}</Button>
{/snippet}

{#if inline}
	<Frame foot={foot}>
		<Head {title} onclose={() => {}} closeLabel={t('ui.sheet.close')} />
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
	.body {
		margin: 0 0 var(--s-4);
		font: var(--t-body);
		color: var(--text-muted);
	}
	.choices {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.choice {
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
	.choice.on {
		border-color: var(--accent-fill);
		background: color-mix(in srgb, var(--accent-fill) 8%, transparent);
	}
	.radio {
		flex: none;
		width: 20px;
		height: 20px;
		border: 2px solid var(--line-strong);
		border-radius: 50%;
		display: grid;
		place-items: center;
	}
	.choice.on .radio {
		border-color: var(--accent-fill);
	}
	.choice.on .radio::after {
		content: '';
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--accent-fill);
	}
	.ctext {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.clabel {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.csub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.people {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-4);
	}
	.person {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		padding: var(--s-2);
		border-radius: var(--r-btn);
	}
	.person.off {
		opacity: var(--disabled-opacity);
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
	}
	.switch {
		flex: none;
		display: grid;
		place-items: center;
		min-width: var(--tap);
		min-height: var(--tap);
		padding: 0;
		border: 0;
		border-radius: var(--r-pill);
		background: none;
		cursor: pointer;
	}
	.track {
		position: relative;
		width: 40px;
		height: 24px;
		border-radius: var(--r-pill);
		background: color-mix(in srgb, var(--text) 16%, transparent);
		transition: background var(--dur-fast);
	}
	.track::after {
		content: '';
		position: absolute;
		top: 3px;
		inset-inline-start: 3px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--text-on-red);
		transition: inset-inline-start var(--dur-fast);
	}
	.switch.on .track {
		background: var(--accent-fill);
	}
	.switch.on .track::after {
		inset-inline-start: 19px;
	}
	.switch.disabled {
		cursor: default;
	}
	.switch.disabled .track {
		opacity: var(--disabled-opacity);
	}
	.switch:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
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
