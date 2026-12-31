<script lang="ts">
	// The Sharing sheet: Private or Shared with picked adults. Kid accounts show but cannot be picked.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { saveSharing, type ListAnswer, type ListPerson } from './personal-lists.ts';

	let {
		open = $bindable(false),
		list,
		people,
		kids,
		onsaved
	}: { open?: boolean; list: ListAnswer; people: ListPerson[]; kids: ListPerson[]; onsaved?: (shared: boolean) => void } = $props();

	let shared = $state(list.shared);
	let picked = $state<Set<number>>(new Set(list.shared_with ?? []));
	let busy = $state(false);

	const cannotSave = $derived(shared && picked.size === 0);

	function toggle(id: number) {
		const next = new Set(picked);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		picked = next;
	}

	async function save() {
		if (busy || cannotSave) return;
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

<Sheet bind:open title={t('requests.personalLists.sharing')} size="sm" onclose={() => (open = false)}>
	<p class="body">{t('requests.personalLists.shareBody')}</p>

	<div class="choices" role="radiogroup" aria-label={t('requests.personalLists.sharing')}>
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
					<Avatar name={p.display_name || t('requests.personalLists.unnamed')} src={p.avatar_url ?? null} size={36} />
					<span class="ptext">
						<span class="pname">{p.display_name || t('requests.personalLists.unnamed')}</span>
						<span class="psub">{t('requests.personalLists.canSeeAdd')}</span>
					</span>
					<button
						class="switch"
						class:on={picked.has(p.id ?? 0)}
						type="button"
						role="switch"
						aria-checked={picked.has(p.id ?? 0)}
						aria-label={p.display_name || t('requests.personalLists.unnamed')}
						onclick={() => toggle(p.id ?? 0)}
					>
						<span class="track"></span>
					</button>
				</div>
			{/each}
			{#each kids as k (k.display_name)}
				<div class="person off">
					<Avatar name={k.display_name || t('requests.personalLists.unnamed')} src={k.avatar_url ?? null} size={36} />
					<span class="ptext">
						<span class="pname">{k.display_name || t('requests.personalLists.unnamed')}</span>
						<span class="psub">{t('requests.personalLists.kidCannot')}</span>
					</span>
					<span class="switch disabled" aria-hidden="true"><span class="track"></span></span>
				</div>
			{/each}
		</div>
		{#if cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
	{/if}

	{#snippet footer()}
		<Button variant="primary" busy={busy} disabled={cannotSave} onclick={() => void save()}>{t('requests.personalLists.save')}</Button>
	{/snippet}
</Sheet>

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
		border: 1px solid var(--line);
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
		gap: 2px;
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
		min-height: 56px;
		padding: var(--s-2) var(--s-2);
		border-radius: var(--r-btn);
	}
	.person.off {
		opacity: 0.55;
	}
	.ptext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.pname {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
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
		opacity: 0.55;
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
</style>
