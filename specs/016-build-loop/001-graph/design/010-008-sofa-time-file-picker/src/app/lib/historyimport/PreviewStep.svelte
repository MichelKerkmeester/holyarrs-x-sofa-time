<script lang="ts">
	// The check step: one switch and count per part, the summary card on desktop, Bring in history.
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { plainMessage as message } from '#lib/core/settings.ts';
	import { ApiError } from '#lib/core/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import FileNotes from './FileNotes.svelte';
	import { checkRows, conflictRun, partKey, sourceNameKey, startRun, type ImportPart, type ImportPreview, type ImportRun, type ImportSource, type SofaNotes } from './historyimport.ts';

	let {
		preview,
		source,
		switchedOn = false,
		notes,
		uploadToken,
		onrun,
		onconflict,
		onrechoose
	}: {
		preview: ImportPreview;
		source: ImportSource;
		switchedOn?: boolean;
		notes?: SofaNotes;
		uploadToken?: string;
		onrun: (run: ImportRun) => void;
		onconflict: (id: number) => void;
		onrechoose?: () => void;
	} = $props();

	const name = $derived(t(sourceNameKey(source)));
	const isFile = $derived(source === 'sofa_time');
	const num = (n: number) => n.toLocaleString(appLocale());
	const icon = (part: ImportPart): IconName =>
		part === 'episodes' ? 'tv' : part === 'movies' ? 'film' : part === 'watchlist' ? 'clock' : part === 'ratings' ? 'star' : part === 'lists' ? 'list' : part === 'favourites' ? 'heart' : 'eyeOff';

	// Every available part starts on. A part the source did not share has no switch.
	let choices = $state<Record<ImportPart, boolean>>({
		movies: true,
		episodes: true,
		ratings: true,
		watchlist: true,
		lists: true,
		favourites: !!preview.parts.favourites?.available,
		dropped: !!preview.parts.dropped?.available
	});
	let busy = $state(false);
	let error = $state('');

	const rows = $derived(checkRows(preview));
	const anyOn = $derived(Object.values(choices).some(Boolean));
	// The summary card repeats the chosen parts and their counts.
	const chosen = $derived(rows.filter((r) => r.available && choices[r.part]));

	function subline(r: (typeof rows)[number]): string {
		if (!r.available) return t('historyimport.notShared', { source: name });
		if (r.part === 'watchlist') return t('historyimport.watchlistSplit', { shows: num(r.shows ?? 0), movies: num(r.movies ?? 0) });
		if (r.part === 'ratings') return t('historyimport.ratingsLine');
		if (r.part === 'lists' && r.names?.length) return t('historyimport.listNames', { names: r.names.join(', ') });
		if (r.part === 'dropped') return t('historyimport.leaveUpNext');
		return '';
	}

	async function start() {
		if (!anyOn || busy) return;
		busy = true;
		error = '';
		try {
			onrun(await startRun(source, choices, undefined, uploadToken));
		} catch (e) {
			// A file whose upload expired asks for the file again, with the sheet open.
			if (e instanceof ApiError && e.status === 410) onrechoose?.();
			else {
				const id = conflictRun(e);
				if (id) onconflict(id);
				else error = message(e);
			}
		} finally {
			busy = false;
		}
	}
</script>

<div class="check">
	<div class="main">
		<p class="step">{t('historyimport.step2')}</p>
		<h1 class="found" tabindex="-1" data-step-heading>{isFile ? t('historyimport.file.found') : t('historyimport.foundOn', { source: name })}</h1>
		<p class="note">{t('historyimport.switchOffLine')}</p>
		<p class="info"><Icon name="info" size={18} />{t('historyimport.notOnServer')}</p>
		{#if switchedOn}<p class="on" role="status"><Icon name="check" size={16} />{t('historyimport.switchedOn')}</p>{/if}
		{#if preview.partial}<p class="note">{t('historyimport.partial')}</p>{/if}

		<ul class="rows card">
			{#each rows as r (r.part)}
				<li class:off={!r.available} class:wl={r.part === 'watchlist'}>
					<Icon name={icon(r.part)} size={20} />
					<span class="txt">
						<span class="label">{t(partKey(r.part))}</span>
						{#if subline(r)}<span class="sub">{subline(r)}</span>{/if}
					</span>
					{#if r.available}
						<span class="count">{num(r.count)}</span>
						<label class="switch">
							<input type="checkbox" role="switch" aria-label={t(partKey(r.part))} bind:checked={choices[r.part]} />
							<span class="sw" aria-hidden="true"></span>
						</label>
					{/if}
				</li>
			{/each}
		</ul>

		{#if notes}<FileNotes {notes} />{/if}

		{#if error}<p class="fail" role="alert">{error}</p>{/if}
	</div>

	<aside class="side">
		<section class="ready card">
			<h2>{t('historyimport.readyTitle')}</h2>
			<ul>
				{#each chosen as r (r.part)}
					<li>
						<Icon name="check" size={16} />
						<span class="txt">{r.part === 'watchlist' ? t('historyimport.watchlistAsList') : t(partKey(r.part))}</span>
						<span class="count">{num(r.count)}</span>
					</li>
				{/each}
			</ul>
			<p class="shield"><Icon name="shield" size={16} />{t('historyimport.nothingDownloads')}</p>
			<Button variant="primary" size="lg" full icon="download" busy={busy} disabled={!anyOn} onclick={start}>{t('historyimport.bringIn')}</Button>
			{#if !isFile}<p class="keeps">{t('historyimport.keepsChecking', { source: name })}</p>{/if}
		</section>
	</aside>
</div>

<div class="foot">
	{#if error}<p class="fail" role="alert">{error}</p>{/if}
	<Button variant="primary" size="lg" full icon="download" busy={busy} disabled={!anyOn} onclick={start}>{t('historyimport.bringIn')}</Button>
</div>

<style>
	.check { display: grid; gap: var(--s-5); }
	.step { margin: var(--s-4) 0 var(--s-2); color: var(--accent-text); font: var(--t-caption); letter-spacing: 0.08em; text-transform: uppercase; }
	.found { margin: 0; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); }
	.found:focus { outline: none; }
	.note { margin: var(--s-2) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.info { display: flex; align-items: flex-start; gap: var(--s-2); margin: var(--s-4) 0 0; padding: var(--s-3); border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); font: var(--t-callout); }
	.on { display: flex; align-items: center; gap: var(--s-2); margin: var(--s-3) 0 0; color: var(--ok-text); font: var(--t-callout); }
	.rows { margin: var(--s-4) 0 0; padding: var(--s-2) 0; list-style: none; }
	.rows li { display: flex; align-items: center; gap: var(--s-3); min-height: 44px; padding: var(--s-2) var(--s-4); color: var(--text-muted); }
	.rows li + li { box-shadow: inset 0 1px 0 var(--line); }
	.rows li.off { opacity: var(--disabled-opacity); }
	.txt { flex: 1; min-width: 0; }
	.label { display: block; color: var(--text); font: var(--t-headline); }
	.sub { display: block; margin-top: 2px; font: var(--t-subhead); }
	.count { font: var(--t-title3); font-variant-numeric: tabular-nums; color: var(--text); }
	.fail { margin: var(--s-3) 0 0; color: var(--fail-text); font: var(--t-callout); }
	.side { display: none; }
	.foot { display: none; }

	@media (min-width: 768px) {
		.check { grid-template-columns: minmax(0, 1fr) 320px; align-items: start; }
		.side { display: block; position: sticky; top: calc(var(--topbar, 56px) + var(--s-4)); }
		.ready { padding: var(--s-4); }
		.ready h2 { margin: 0 0 var(--s-3); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
		.ready ul { margin: 0; padding: 0; list-style: none; display: grid; gap: var(--s-2); }
		.ready li { display: flex; align-items: center; gap: var(--s-2); color: var(--ok-text); font: var(--t-callout); }
		.ready li .txt { color: var(--text); }
		.ready li .count { margin-inline-start: auto; }
		.shield { display: flex; align-items: flex-start; gap: var(--s-2); margin: var(--s-4) 0; padding-top: var(--s-3); box-shadow: inset 0 1px 0 var(--line); color: var(--text-muted); font: var(--t-callout); }
		.shield :global(.icon) { flex: none; margin-top: 2px; }
		.keeps { margin: var(--s-3) 0 0; color: var(--text-muted); font: var(--t-subhead); }
	}

	@media (max-width: 767px) {
		/* The phone order drops the Watchlist row; its switch stays on. */
		.rows li.wl { display: none; }
		.foot { display: block; position: fixed; inset-inline: 0; bottom: calc(var(--tabbar, 60px) + env(safe-area-inset-bottom, 0px)); padding: var(--s-3) var(--gutter); background: var(--bg); box-shadow: 0 -1px 0 var(--line); }
		.foot .fail { margin: 0 0 var(--s-2); }
	}
</style>
