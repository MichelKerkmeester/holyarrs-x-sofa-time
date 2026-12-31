<script lang="ts">
	// The host of one variant on the real page. It owns the question state (the
	// rows read, the picked score, the note, the save and its toast) and draws
	// the chosen form with the shared props, so the page swaps forms without a
	// change. The present form keeps its own RatingSheet.
	import { onMount, type Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { message } from '#lib/core/api.ts';
	import { ratings } from '#lib/requests/ratings.svelte.ts';
	import type { Rating, RatingKind } from '#lib/requests/ratings.ts';
	import type { RatingPromptProps } from './types.ts';

	let {
		kind,
		tmdb,
		season,
		name,
		poster,
		finished,
		question,
		form,
		onclose
	}: {
		kind: RatingKind;
		tmdb: string;
		season: number;
		name: string;
		poster: string | null;
		finished: string;
		question: string;
		form: Component<RatingPromptProps>;
		onclose: () => void;
	} = $props();

	let open = $state(true);
	let phone = $state(false);
	let reading = $state(true);
	let readFailed = $state(false);
	let score = $state<number | undefined>(undefined);
	let note = $state('');
	let saveFailed = $state(false);
	let detail = $state('');
	let busy = $state(false);

	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	// Each open reads the rows again; until the read answers the form waits
	// behind placeholder shapes, and a failed read asks to try again.
	onMount(() => void read());

	async function read() {
		reading = true;
		readFailed = false;
		saveFailed = false;
		detail = '';
		try {
			const rows = await ratings.refresh(kind, tmdb);
			const row = rows.find((r) => r.season === season);
			score = row?.score;
			note = row?.note ?? '';
			reading = false;
		} catch {
			readFailed = true;
			reading = false;
		}
	}

	// Undo puts the earlier row back, or deletes a row that was new.
	function undoSave(previous: Rating | undefined) {
		void (async () => {
			if (previous) await ratings.save(kind, tmdb, season, previous.score, previous.note, previous.import_run_id);
			else await ratings.remove(kind, tmdb, season);
		})();
	}

	async function save() {
		if (!score || reading || busy) return;
		busy = true;
		saveFailed = false;
		detail = '';
		try {
			const { previous } = await ratings.save(kind, tmdb, season, score, note);
			onclose();
			toasts.push(t(phone ? 'requests.ratingSheet.savedPhone' : 'requests.ratingSheet.saved'), 'ok', {
				action: { label: t('requests.ratingSheet.undo'), run: () => undoSave(previous) }
			});
		} catch (e) {
			saveFailed = true;
			detail = message(e);
		} finally {
			busy = false;
		}
	}

	const Form = $derived(form);
</script>

<Form
	bind:open
	{name}
	{poster}
	{finished}
	{question}
	{reading}
	{readFailed}
	{score}
	{note}
	{saveFailed}
	{detail}
	{busy}
	{phone}
	inline={false}
	onpick={(n) => (score = n)}
	onnote={(v) => (note = v)}
	onsave={save}
	onretry={read}
	{onclose}
/>
