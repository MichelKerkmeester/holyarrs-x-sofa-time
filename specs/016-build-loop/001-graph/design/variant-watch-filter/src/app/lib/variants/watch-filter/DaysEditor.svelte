<script lang="ts" module>
	// Ids stay unique while the part page draws the editor more than once.
	let nextId = 0;
</script>

<script lang="ts">
	// The owner's control for the split days: a number input and Save, the same
	// form the present SplitDaysControl draws. The optional moment and draft
	// props draw a moment (invalid, busy, failed) for the mockup pictures;
	// without them the control runs its own save like the present one. The prop
	// is not named state: that name collides with the $state rune.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api, message } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Field from '#lib/ui/Field.svelte';
	import { parseSplitDays } from '#lib/mediafiles/watch-view.ts';

	let {
		days,
		ondays,
		moment,
		draft
	}: {
		days: number;
		ondays: (days: number) => void;
		/** Draws a moment instead of running the save: invalid, busy or failed. */
		moment?: 'invalid' | 'busy' | 'failed';
		/** The typed value a drawn invalid moment shows. */
		draft?: string;
	} = $props();

	const id = `watch-split-days-${++nextId}`;
	let value = $state(draft ?? String(days));
	let typed = $state(false);
	let invalid = $state(false);
	let busy = $state(false);
	let failed = $state(false);

	// The input follows a days value that changed from outside, until the person types.
	$effect(() => {
		if (!typed && draft === undefined) value = String(days);
	});

	const error = $derived(
		moment === 'invalid' || (moment === undefined && invalid)
			? t('watch.split.invalid')
			: moment === 'failed' || (moment === undefined && failed)
				? t('watch.split.failed', { days })
				: undefined
	);
	const working = $derived(moment === 'busy' || (moment === undefined && busy));

	async function save(e: SubmitEvent) {
		e.preventDefault();
		// A drawn moment never sends; the pictures show the form, not a write.
		if (moment !== undefined) return;
		const n = parseSplitDays(value);
		if (n === null) {
			invalid = true;
			return;
		}
		invalid = false;
		busy = true;
		failed = false;
		try {
			const answer = await api.put<{ days: number }>('/settings/up-next', { days: n });
			toasts.push(t('watch.split.saved'), 'info');
			ondays(answer?.days ?? n);
		} catch (err) {
			failed = true;
			toasts.push(t('watch.split.failed', { days }), 'fail', { body: message(err) });
		} finally {
			busy = false;
		}
	}
</script>

<form class="wf-split" onsubmit={save} data-testid="watch-split">
	<Field {id} label={t('watch.split.days')} {error}>
		<input
			{id}
			class="input"
			type="number"
			min="1"
			max="3650"
			step="1"
			inputmode="numeric"
			{value}
			oninput={(e) => {
				value = e.currentTarget.value;
				typed = true;
			}}
			data-testid="watch-split-days"
		/>
	</Field>
	<Button type="submit" variant="primary" size="sm" busy={working} data-testid="watch-split-save">{t('watch.split.save')}</Button>
</form>

<style>
	.wf-split { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--s-2); }
	.wf-split :global(.field) { flex: 1; min-width: calc(var(--s-16) * 2 + var(--s-8)); }
	.input { width: 100%; }
</style>
