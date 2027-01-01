<script lang="ts">
	// The one button for the next episode of a show: Download, its state with a menu, or Watch.
	// The list row and the poster card share it, so both say and do the same. It fills the
	// width it gets. The caller saves and answers.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import StateButton from '#lib/ui/StateButton.svelte';
	import type { MenuItem } from '#lib/ui/Menu.svelte';
	import type { IconName as MenuItemIcon } from '#lib/ui/Icon.svelte';
	import type { RowAct } from './next-action.ts';
	import { nextKind, pillKind, stateKey, watchCode, type UpNextShow } from './watch-view.ts';

	let {
		show,
		canDownload = false,
		searching = false,
		ondownload,
		watchHref,
		onact
	}: {
		show: UpNextShow;
		canDownload?: boolean;
		searching?: boolean;
		ondownload?: (show: UpNextShow) => Promise<void> | void;
		/** The address of the show on the media server. */
		watchHref?: string;
		onact?: (show: UpNextShow, act: RowAct) => void;
	} = $props();

	// Busy while this button's own search call runs; searching means a queued search waits for the next read.
	let busy = $state(false);
	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const missing = $derived(nextKind(show.next.state) === 'missing');
	const download = $derived(missing && canDownload);
	// A missing kept episode without the right to download reads as kept.
	const word = $derived(download ? '' : missing && show.next.keep_up_to_date && !canDownload ? t('watch.state.kept') : t(stateKey(show.next.state)));
	const shown = $derived(searching ? 'searching' : show.next.state);
	const label = $derived(shown === 'stalled' ? t('watch.state.stalledShort') : t(stateKey(shown)));
	const aria = $derived(t('watch.act.menu', { name: show.name, code, state: word || label }));
	const act = (label: string, icon: MenuItemIcon, a: RowAct): MenuItem => ({ label, icon, destructive: a === 'cancel', onselect: () => onact?.(show, a) });
	// What a person with the right to download can do about a state that runs or waits. Cancelling also
	// turns off looking for this episode, or the next search would bring the same download back.
	const items = $derived.by<MenuItem[]>(() => {
		if (!canDownload) return [];
		if (shown === 'searching') return [act(t('watch.act.cancelSearch'), 'x', 'cancel')];
		if (shown === 'held' || shown === 'chosen') return [act(t('watch.act.now'), 'download', 'now'), { kind: 'separator' }, act(t('watch.act.cancelWait'), 'x', 'cancel')];
		if (shown === 'downloading') return [act(t('watch.act.pause'), 'pause', 'pause'), { kind: 'separator' }, act(t('watch.act.cancelDownload'), 'x', 'cancel')];
		if (shown === 'stalled') return [act(t('watch.act.other'), 'search', 'other'), { kind: 'separator' }, act(t('watch.act.cancelDownload'), 'x', 'cancel')];
		return [];
	});

	async function press() {
		if (busy || searching) return;
		busy = true;
		try {
			await ondownload?.(show);
		} finally {
			busy = false;
		}
	}
</script>

<div class="lead">
	{#if download && !searching}
		<Button
			size="sm"
			variant="primary"
			{busy}
			aria-label={t('watch.action.downloadAria', { name: show.name, code })}
			onclick={press}
		>
			{t('watch.action.download')}
		</Button>
	{:else}
		{@const ready = pillKind(shown) === 'in_library'}
		<StateButton
			kind={pillKind(shown)}
			label={ready ? t('watch.act.watch') : missing && show.next.keep_up_to_date && !searching ? t('watch.state.auto') : label}
			aria={ready ? t('watch.act.watchAria', { name: show.name, code }) : aria}
			title={show.name}
			sub={`${code} · ${label}`}
			watch={ready}
			{items}
			href={ready && watchHref ? watchHref : href}
			target={ready && watchHref ? '_blank' : undefined}
		/>
	{/if}
</div>

<style>
	.lead { display: grid; min-width: 0; }
	.lead :global(.ui-pop > .trigger) { width: 100%; }
</style>
