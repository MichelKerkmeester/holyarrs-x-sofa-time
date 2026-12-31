<script lang="ts">
	// The visible status of a calendar row or tile: the icon, the words and the safe buttons.
	// Discover-local: only the Calendar module uses it. It sits above the full-row link,
	// never inside another button or link.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { api, message } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { searchBody, entryHref } from './calendar.ts';
	import type { CalGroup } from './calendar-groups.ts';
	import { calendarProgress } from './calendar-progress.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { actionEntries, canManageCalendar, downloadLabel, gateWord, isWaitingShow, keepEntries, statusIcon, statusKey, statusLine, statusWord, waitingAction } from './calendar-status.ts';

	let {
		g,
		today,
		variant = 'row',
		named = false,
		allowKeep = true,
		onchanged
	}: {
		g: CalGroup;
		today: string;
		/** row: beside the words on a List row; card: under them on a tile; agenda: Download first, then Keep. */
		variant?: 'row' | 'card' | 'agenda';
		/** A List row names the episode in the Download label; a tile and a phone card read Download. */
		named?: boolean;
		/** The month agenda offers Keep only on today's card. */
		allowKeep?: boolean;
		onchanged?: () => void;
	} = $props();

	const key = $derived(statusKey(g, today));
	const manage = $derived(canManageCalendar());
	const actions = $derived(actionEntries(g, today));
	const keeps = $derived(keepEntries(g, today));
	// A getting date reads the percentage of its running download when one is listed.
	const words = $derived(statusLine(g, today, calendarProgress.rows));
	// A phone tile keeps the short Will download for an upcoming date; the container query below picks the line.
	const shortWords = $derived(statusWord(key, g, true));
	const icon = $derived(statusIcon(key));
	const showKeep = $derived(manage && allowKeep && keeps.length > 0 && (variant === 'row' || variant === 'agenda'));
	const showDownload = $derived(manage && actions.length > 0);
	// A phone row that shows the gate sentence next to a Download stacks the words above the button.
	const gated = $derived(key === 'upcoming' && showDownload && !!gateWord(g.lead));
	// A waiting show offers one link to its show page instead of any button that would fail.
	const waiting = $derived(g.entries.some((e) => isWaitingShow(e)));
	const link = $derived(waiting ? waitingAction(manage, session.can('ask')) : null);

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

<span class="cs v-{variant}" class:busy={!!busy} class:gated data-testid="cal-status" data-status={key}>
	<span class="words">
		{#if icon === 'ring'}
			<span class="ring" aria-hidden="true"></span>
		{:else if icon}
			<Icon name={icon} size={15} />
		{/if}
		<span class="txt long">{words}</span>
		<span class="txt short">{shortWords}</span>
	</span>
	<span class="btns">
		{#if variant === 'agenda' && showDownload}
			<Button variant="primary" size="sm" icon="download" busy={busy === 'download'} disabled={!!busy} onclick={download} data-testid="cal-download" aria-label={downloadLabel(g, today, true)}><span class="lbl-long">{downloadLabel(g, today, named)}</span><span class="lbl-short">{t('discover.calendarStatus.download')}</span></Button>
		{/if}
		{#if showKeep}
			<Button variant="secondary" size="sm" busy={busy === 'keep'} disabled={!!busy} onclick={keep} data-testid="cal-keep" aria-label={t('discover.calendarStatus.keepNamed', { name: g.lead.name })}>{t('discover.calendarStatus.keepUpToDate')}</Button>
		{/if}
		{#if variant !== 'agenda' && showDownload}
			<Button variant="primary" size="sm" icon="download" busy={busy === 'download'} disabled={!!busy} onclick={download} data-testid="cal-download" aria-label={downloadLabel(g, today, true)}><span class="lbl-long">{downloadLabel(g, today, named)}</span><span class="lbl-short">{t('discover.calendarStatus.download')}</span></Button>
		{/if}
		{#if link}
			<!-- The anchor of a Button drops extra attributes, so the test id sits on a wrapper that draws no box. -->
			<span class="lnk" data-testid={link === 'add' ? 'cal-add' : 'cal-ask'}>
				<Button variant="secondary" size="sm" icon={link === 'add' ? 'plus' : 'wish'} href={to(entryHref(g.lead))} aria-label={link === 'add' ? t('discover.calendarStatus.addNamed', { name: g.lead.name }) : t('discover.calendarStatus.askNamed', { name: g.lead.name })}>{link === 'add' ? t('discover.calendarStatus.add') : t('discover.calendarStatus.ask')}</Button>
			</span>
		{/if}
	</span>
</span>

<style>
	.cs { position: relative; z-index: 2; display: flex; align-items: center; gap: 10px; min-width: 0; }
	.words { display: inline-flex; align-items: center; gap: 6px; min-width: 0; color: var(--text-muted); font: var(--t-footnote); line-height: 18px; }
	.words :global(svg) { flex: none; color: var(--text-faint); }
	.txt { min-width: 0; }
	.short { display: none; }
	/* The circling arrow of a date that downloads by itself reads as the accent, as the concept pictures show. */
	.cs[data-status='upcoming'] .words :global(svg) { color: var(--accent-text); }
	.ring { flex: none; width: 13px; height: 13px; border: 1.5px solid var(--text-faint); border-radius: 50%; }
	.btns { display: inline-flex; align-items: center; gap: 8px; flex: none; }
	.lnk { display: contents; }
	/* A phone card reads the short Download; the accessible name keeps the whole label. */
	.lbl-short { display: none; }
	/* A tile stacks the words over a full-width Download; the status area keeps two lines so tiles line up. */
	.v-card { flex-direction: column; align-items: stretch; gap: 6px; min-height: 56px; }
	.v-card .words { align-items: flex-start; }
	.v-card .btns { flex-direction: column; align-items: stretch; }
	.v-card .btns :global(.ui-btn) { width: 100%; }
	/* The agenda card offers Download first, then Keep, under the words. The side panel is
	   narrow, so the two buttons stack instead of standing side by side. */
	.v-agenda { flex-direction: column; align-items: flex-start; gap: 8px; }
	.v-agenda .btns { flex-direction: column; align-items: flex-start; gap: 6px; }
	/* Keep up to date is a quiet desktop row action: phones and tiles never show it. */
	@container (max-width: 640px) {
		/* On a phone the words take the room they need and the Download button stays beside them. */
		.v-row { flex-wrap: nowrap; }
		.v-row .words { flex: 1 1 auto; min-width: 0; }
		.v-row .btns { flex: none; }
		.v-row .btns :global([data-testid='cal-keep']) { display: none; }
		.v-row .lbl-long { display: none; }
		.v-row .lbl-short { display: inline; }
		/* The gate sentence is long: a phone row puts it above the Download button, over the full width. */
		.v-row.gated { flex-direction: column; align-items: stretch; }
		.v-row.gated .btns { align-self: flex-start; }
		/* A narrow row or tile gives the button the footnote size, so its word is never cut. */
		.v-row .btns :global(.ui-btn), .v-card .btns :global(.ui-btn) { font: var(--t-footnote); font-weight: 600; gap: 6px; padding-inline: 8px; }
		.v-card .long { display: none; }
		.v-card .short { display: inline; }
		/* A phone tile that is not kept shows the words without the circle. */
		.v-card .ring { display: none; }
	}
	/* The agenda beside the month grid keeps Keep and the named Download on wide screens. On a phone it reads like the phone List card: Download beside the words, no Keep. The side panel is as narrow as a phone, so this turns on the window's width, not the container's. */
	@media (max-width: 1023px) {
		.v-agenda { flex-direction: row; align-items: center; flex-wrap: nowrap; }
		.v-agenda .words { flex: 1 1 auto; min-width: 0; }
		.v-agenda .btns { flex: none; }
		.v-agenda .btns :global([data-testid='cal-keep']) { display: none; }
		.v-agenda .lbl-long { display: none; }
		.v-agenda .lbl-short { display: inline; }
	}
</style>
