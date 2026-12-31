<!--
	The host that puts one of the five forms of the list sheet on the real
	pages. It keeps the present NewListSheet and CoverSheet logic (the create
	flow with the sharing retry, the cover save, the toasts) and swaps only
	the drawn form, chosen by the variant prop. Any variant replaces any other
	without a change here.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { fetchPeople, saveCover, saveSharing, type ListAnswer, type ListItem, type ListPerson } from '#lib/requests/personal-lists.ts';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';

	let {
		open = $bindable(false),
		mode,
		variant,
		list,
		oncreated,
		onsaved
	}: {
		open?: boolean;
		mode: 'new' | 'cover';
		variant: 'A' | 'B' | 'C' | 'D' | 'E';
		list?: ListAnswer;
		oncreated?: (id: number) => void;
		onsaved?: (item: ListItem) => void;
	} = $props();

	const forms = { A, B, C, D, E };
	const Comp = $derived(forms[variant] ?? A);
	const kid = $derived(session.kid);

	// The New list state, as the present sheet keeps it.
	let name = $state('');
	let shared = $state(false);
	let people = $state<ListPerson[]>([]);
	let kids = $state<ListPerson[]>([]);
	let picked = $state<Set<number>>(new Set());
	let busy = $state(false);
	let peopleTried = $state(false);
	// Set once the list exists, so a second press saves only the sharing and makes no second list.
	let createdId = $state<number | null>(null);
	let choicesOpen = $state(false);

	const cannotSave = $derived(shared && picked.size === 0);

	async function loadPeople() {
		if (peopleTried) return;
		peopleTried = true;
		try {
			const a = await fetchPeople();
			people = a.people;
			kids = a.kids;
		} catch {
			people = [];
			kids = [];
		}
	}

	function choose(next: boolean) {
		shared = next;
		if (next) void loadPeople();
	}

	function toggle(id: number) {
		const next = new Set(picked);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		picked = next;
	}

	async function create() {
		if (!name.trim() || busy || cannotSave) return;
		busy = true;
		try {
			if (createdId === null) {
				const a = await api.post<{ id: number }>('/my/lists', { name: name.trim() });
				createdId = a.id;
			}
			if (shared) await saveSharing(createdId, [...picked]);
			const id = createdId;
			open = false;
			name = '';
			createdId = null;
			oncreated?.(id);
		} catch {
			// The list stays made when only the sharing failed; the sheet stays open to retry it.
			toasts.push(t(createdId !== null && shared ? 'requests.personalLists.shareFailed' : 'requests.personalLists.addFailed'), 'fail');
		} finally {
			busy = false;
		}
	}

	// The Change cover state, as the present sheet keeps it.
	let busyId = $state<number | null>(null);

	async function pick(item: ListItem) {
		if (busyId !== null || !list) return;
		busyId = item.id;
		try {
			await saveCover(list.id, item);
			open = false;
			onsaved?.(item);
		} catch {
			toasts.push(t('requests.personalLists.coverFailed'), 'fail');
		} finally {
			busyId = null;
		}
	}
</script>

<Comp
	bind:open
	{mode}
	{kid}
	{name}
	{shared}
	{people}
	{kids}
	picked={[...picked]}
	{list}
	{busy}
	{busyId}
	choicesOpen={choicesOpen}
	onname={(v) => (name = v)}
	onshared={(s) => choose(s)}
	onpick={(id) => toggle(id)}
	onchoicesopen={(o) => (choicesOpen = o)}
	oncreate={() => void create()}
	oncover={(item) => void pick(item)}
	onclose={() => (open = false)}
/>
