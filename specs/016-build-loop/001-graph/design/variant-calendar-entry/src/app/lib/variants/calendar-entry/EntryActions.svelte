<script lang="ts">
	// The safe actions of one entry: Download, Keep up to date, or the one Add or Ask
	// link of a waiting show. The words, the rights and the requests are the present
	// ones; only the form around them changes. Shared by the five forms. It sits above
	// the full-row link, never inside another button or link.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { api, message } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { searchBody, entryHref } from '#lib/discover/calendar.ts';
	import { to } from '#lib/core/paths.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import type { CalGroup } from '#lib/discover/calendar-groups.ts';
	import { actionEntries, canManageCalendar, downloadLabel, isWaitingShow, keepEntries, waitingAction } from '#lib/discover/calendar-status.ts';

	let {
		g,
		today,
		named = false,
		allowKeep = true,
		keepFirst = true,
		layout = 'inline',
		tone = 'quiet',
		full = false,
		narrow = 'container',
		onchanged
	}: {
		g: CalGroup;
		today: string;
		/** A List row names the episode in the Download label; a tile reads Download. */
		named?: boolean;
		/** Keep up to date may show (desktop List rows, today's agenda card). */
		allowKeep?: boolean;
		/** A row reads Keep then Download; the agenda reads Download then Keep. */
		keepFirst?: boolean;
		/** Buttons side by side or stacked. */
		layout?: 'inline' | 'stack';
		/** quiet: a secondary Download; main: the one red action of the entry. */
		tone?: 'quiet' | 'main';
		/** Buttons stretch to the full width of their column. */
		full?: boolean;
		/** What counts as narrow: the entry's own width, or the window (the agenda panel is narrow on a desktop too). */
		narrow?: 'container' | 'window';
		onchanged?: () => void;
	} = $props();

	const manage = $derived(canManageCalendar());
	const actions = $derived(actionEntries(g, today));
	const keeps = $derived(keepEntries(g, today));
	// A waiting show offers one link to its show page instead of any button that would fail.
	const waiting = $derived(g.entries.some((e) => isWaitingShow(e)));
	const link = $derived(waiting ? waitingAction(manage, session.can('ask')) : null);
	const showDownload = $derived(manage && actions.length > 0);
	const showKeep = $derived(manage && allowKeep && keeps.length > 0);

	let busy = $state<'download' | 'keep' | ''>('');

	async function download() {
		if (busy) return;
		busy = 'download';
		try {
			let jobs = 0;
			for (const e of actions) jobs += (await api.post<{ job_ids?: number[]; imports_again?: number }>(`/titles/${e.title_id}/search`, searchBody(e))).job_ids?.length ?? 0;
			if (jobs) toasts.push(t('discover.calWindow.searchingFor', { name: g.lead.name }), 'info');
			else toasts.push(t('discover.calWindow.nothingToSearch'), 'ok');
		} catch (err) {
			toasts.push(t('discover.calWindow.couldntSearch'), 'fail', { body: message(err) });
		} finally {
			busy = '';
		}
	}

	async function keep() {
		if (busy) return;
		busy = 'keep';
		try {
			for (const e of keeps) {
				if (e.kind === 'episode' && e.item_id) await api.put(`/episodes/${e.item_id}`, { keep_up_to_date: true });
				else if (e.kind === 'album' && e.part_id) await api.put(`/albums/${e.part_id}`, { keep_up_to_date: true });
				else if (e.title_id) await api.put(`/titles/${e.title_id}`, { keep_up_to_date: true });
			}
			// After episode calls, turn the show on too when no version of it is kept.
			const first = keeps[0];
			if (first?.kind === 'episode' && first.title_id) {
				const title = await api.get<{ versions?: { keep_up_to_date?: boolean }[] }>(`/titles/${first.title_id}`);
				if (!title.versions?.some((v) => v.keep_up_to_date)) await api.put(`/titles/${first.title_id}`, { keep_up_to_date: true });
			}
			toasts.push(t('discover.calendarStatus.keptUpToDate', { name: g.lead.name }), 'ok');
			onchanged?.();
		} catch (err) {
			toasts.push(t('discover.calendarStatus.couldntKeep', { name: g.lead.name }), 'fail', { body: message(err) });
			onchanged?.();
		} finally {
			busy = '';
		}
	}
</script>

<span class="ea {layout}" class:full class:wnarrow={narrow === 'window'}>
	{#if showKeep && keepFirst}
		<Button variant="secondary" size="sm" busy={busy === 'keep'} disabled={!!busy} onclick={keep} data-testid="cal-keep" aria-label={t('discover.calendarStatus.keepNamed', { name: g.lead.name })}>{t('discover.calendarStatus.keepUpToDate')}</Button>
	{/if}
	{#if showDownload}
		<Button variant={tone === 'main' ? 'primary' : 'secondary'} size="sm" icon="download" busy={busy === 'download'} disabled={!!busy} onclick={download} data-testid="cal-download" aria-label={downloadLabel(g, today, true)} {full}><span class="lbl-long">{downloadLabel(g, today, named)}</span><span class="lbl-short">{t('discover.calendarStatus.download')}</span></Button>
	{/if}
	{#if showKeep && !keepFirst}
		<Button variant="secondary" size="sm" busy={busy === 'keep'} disabled={!!busy} onclick={keep} data-testid="cal-keep" aria-label={t('discover.calendarStatus.keepNamed', { name: g.lead.name })}>{t('discover.calendarStatus.keepUpToDate')}</Button>
	{/if}
	{#if link}
		<!-- The anchor of a Button drops extra attributes, so the test id sits on a wrapper that draws no box. -->
		<span class="lnk" data-testid={link === 'add' ? 'cal-add' : 'cal-ask'}>
			<Button variant="secondary" size="sm" icon={link === 'add' ? 'plus' : 'wish'} href={to(entryHref(g.lead))} aria-label={link === 'add' ? t('discover.calendarStatus.addNamed', { name: g.lead.name }) : t('discover.calendarStatus.askNamed', { name: g.lead.name })}>{link === 'add' ? t('discover.calendarStatus.add') : t('discover.calendarStatus.ask')}</Button>
		</span>
	{/if}
</span>

<style>
	.ea { flex-wrap: wrap; max-inline-size: 100%; position: relative; z-index: 2; display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; }
	.ea.stack { flex-direction: column; align-items: stretch; gap: var(--s-2); }
	.ea.full, .ea.full :global(.ui-btn) { width: 100%; }
	.ea :global(.ui-btn) { max-inline-size: 100%; white-space: normal; overflow-wrap: anywhere; }
	.lnk { display: contents; }
	/* A narrow entry reads the short Download; the accessible name keeps the whole label. */
	.lbl-short { display: none; }
	@container (max-width: 640px) {
		.ea:not(.wnarrow) .lbl-long { display: none; }
		.ea:not(.wnarrow) .lbl-short { display: inline; }
		/* Keep up to date is a quiet desktop row action: a narrow entry never shows it. */
		.ea:not(.wnarrow) :global([data-testid='cal-keep']) { display: none; }
		.ea:not(.wnarrow) :global(.ui-btn) { font: var(--t-footnote); font-weight: 600; gap: var(--s-2); padding-inline: var(--s-2); }
	}
	/* The agenda panel is as narrow on a desktop as on a phone, so its rules turn on the window's width. */
	@media (max-width: 1023px) {
		.ea.wnarrow .lbl-long { display: none; }
		.ea.wnarrow .lbl-short { display: inline; }
		.ea.wnarrow :global([data-testid='cal-keep']) { display: none; }
	}
</style>
