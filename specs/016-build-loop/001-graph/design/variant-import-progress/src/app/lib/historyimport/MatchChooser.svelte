<script lang="ts">
	// The match chooser: every open title of one run, one radio card per candidate, one Save for all picks.
	// A title that is not picked stays open. The first failed PUT stops the save and keeps every unsaved pick.
	import { onMount } from 'svelte';
	import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { ApiError } from '#lib/core/api.ts';
	import { plainMessage as message } from '#lib/core/settings.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import SettingsCard from '#lib/ui/SettingsCard.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { getMatches, chooseMatch, type ImportMatch, type MatchCandidate } from './historyimport.ts';

	let { runId, onDone, onBack }: { runId: number; onDone: () => void; onBack: () => void } = $props();

	let matches = $state<ImportMatch[] | null>(null);
	let loadError = $state('');
	let gone = $state(false);
	let picks = $state<Record<number, string>>({});
	let saving = $state(false);
	let saveError = $state(false);

	const num = (n: number) => n.toLocaleString(appLocale());
	// A counted line with the right plural form and a formatted number.
	const counted = (base: string, n: number) => t(pluralKey(base, n), { n: num(n) });
	const picked = $derived(matches ? matches.filter((m) => picks[m.match_id]).length : 0);

	async function load() {
		loadError = '';
		gone = false;
		try {
			const l = await getMatches(runId);
			matches = l.matches;
			// A pick of a title that is not open any more is dropped.
			picks = Object.fromEntries(Object.entries(picks).filter(([k]) => l.matches.some((m) => m.match_id === Number(k))));
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) gone = true;
			else loadError = message(e);
		}
	}

	onMount(() => void load());

	// The country name of a candidate, from the region code the answer sends.
	const region = (code: string) => {
		try {
			return new Intl.DisplayNames([appLocale()], { type: 'region' }).of(code) ?? code;
		} catch {
			return code;
		}
	};
	// A show is told apart by country and year, a movie by its year alone.
	const candidateLabel = (m: ImportMatch, c: MatchCandidate) => (m.kind === 'show' && c.country ? `${region(c.country)}, ${c.year}` : `${c.year}`);
	// Candidates that share their label also show their title under it.
	const sharedLabel = (m: ImportMatch, c: MatchCandidate) => m.candidates.filter((x) => candidateLabel(m, x) === candidateLabel(m, c)).length > 1;
	const countLine = (m: ImportMatch) => (m.kind === 'show' ? counted('historyimport.match.episodes', m.episodes) : t('historyimport.match.movie'));

	// One PUT per picked title, in list order. The first failure stops the save and keeps every unsaved pick.
	async function save() {
		if (saving || !matches || !picked) return;
		saving = true;
		saveError = false;
		for (const m of matches) {
			const tmdb = picks[m.match_id];
			if (!tmdb) continue;
			try {
				await chooseMatch(m.match_id, tmdb);
				picks = Object.fromEntries(Object.entries(picks).filter(([k]) => Number(k) !== m.match_id));
			} catch (e) {
				saveError = true;
				// A title resolved elsewhere answers 409: read the list again, so it leaves and the other picks stay.
				if (e instanceof ApiError && e.status === 409) await load();
				break;
			}
		}
		saving = false;
		if (!saveError) onDone();
	}
</script>

{#if gone}
	<SettingsCard id="hi-matches-gone" title={t('historyimport.match.runGone')}>
		<Button variant="secondary" onclick={onBack}>{t('historyimport.match.back')}</Button>
	</SettingsCard>
{:else if loadError}
	<LoadError hasData={false} message={loadError} onretry={load} />
{:else if !matches}
	<div class="loading" aria-busy="true">
		<Skeleton shape="line" lines={2} />
		<Skeleton shape="block" height="180px" />
	</div>
{:else}
	<div class="mtop">
		<button class="mback" aria-label={t('historyimport.match.back')} onclick={onBack}><Icon name="chevronLeft" size={20} /></button>
		<span class="mtitle">{t('historyimport.chooseMatches')}</span>
	</div>
	<div class="head">
		<div>
			<h1 data-step-heading tabindex="-1">{t('historyimport.match.title')}</h1>
			<p class="hint">{t('historyimport.match.hint')}</p>
			{#if saveError}<p class="err wide" role="alert">{t('historyimport.match.error')}</p>{/if}
		</div>
		{#if matches.length}
			<div class="save">
				<Button variant="primary" size="lg" busy={saving} disabled={!picked} onclick={save}>{counted('historyimport.match.save', picked)}</Button>
			</div>
		{/if}
	</div>
	{#if !matches.length}
		<p class="empty"><Icon name="info" size={18} />{t('historyimport.match.empty')}</p>
	{/if}
	{#each matches as m (m.match_id)}
		<fieldset class="match" class:locked={saving} disabled={saving}>
			<legend>
				<span class="name">{m.source_title}</span>
				<span class="count">{countLine(m)}</span>
			</legend>
			<div class="cands">
				{#each m.candidates as c (c.tmdb_id)}
					<label class="cand" class:on={picks[m.match_id] === c.tmdb_id}>
						<input
							type="radio"
							name="hi-match-{m.match_id}"
							value={c.tmdb_id}
							checked={picks[m.match_id] === c.tmdb_id}
							onchange={() => (picks = { ...picks, [m.match_id]: c.tmdb_id })}
						/>
						<span class="dot" aria-hidden="true"></span>
						<span class="lbl">{candidateLabel(m, c)}{#if sharedLabel(m, c)}<span class="sub">{c.title}</span>{/if}</span>
					</label>
				{/each}
			</div>
		</fieldset>
	{/each}
	{#if matches.length}
		<div class="foot">
			{#if saveError}<p class="err short" role="alert">{t('historyimport.match.error')}</p>{/if}
			<Button variant="primary" size="lg" full busy={saving} disabled={!picked} onclick={save}>{counted('historyimport.match.save', picked)}</Button>
		</div>
	{/if}
{/if}

<style>
	.loading { display: grid; gap: var(--s-3); padding: var(--s-4) 0; }
	.mtop { display: none; }
	.head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--s-4); margin: var(--s-4) 0; }
	.head h1 { margin: 0; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); }
	.head h1:focus { outline: none; }
	.hint { margin: var(--s-2) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.save { flex: none; }
	.err { margin: var(--s-3) 0 0; color: var(--fail-text); font: var(--t-callout); }
	.err.short { display: none; }
	.empty { display: flex; align-items: flex-start; gap: var(--s-2); margin: 0 0 var(--s-3); padding: var(--s-3); border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); font: var(--t-callout); }
	.match { min-width: 0; margin: 0 0 var(--s-3); padding: var(--s-4); border: 1px solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); }
	.match.locked { opacity: var(--disabled-opacity); }
	.match legend { float: left; width: 100%; padding: 0; margin: 0 0 var(--s-3); }
	.name { display: block; font: var(--t-headline); }
	.count { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-callout); }
	.cands { clear: both; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-3); }
	.cand { position: relative; display: flex; align-items: center; gap: var(--s-3); min-height: 44px; padding: var(--s-3) var(--s-4); border: 1px solid var(--line); border-radius: var(--r-btn); background: var(--surface-2); cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out); }
	.cand:hover { border-color: var(--line-strong); }
	.cand.on { border-color: var(--accent); background: var(--accent-soft); }
	.cand input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
	.cand:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.dot { flex: none; width: 20px; height: 20px; border: 2px solid var(--text-muted); border-radius: 50%; box-sizing: border-box; }
	.cand.on .dot { border-color: var(--accent); background: radial-gradient(circle, var(--accent) 0 45%, transparent 50%); }
	.lbl { font: var(--t-body); }
	.sub { display: block; color: var(--text-muted); font: var(--t-caption); }
	.foot { display: none; }
	@media (max-width: 767px) {
		.mtop { display: grid; grid-template-columns: 44px 1fr 44px; align-items: center; margin: 0 0 var(--s-2); }
		.mback { width: 44px; height: 44px; display: grid; place-items: center; padding: 0; border: 1px solid var(--line); border-radius: 50%; background: var(--surface-1); color: var(--text); cursor: pointer; }
		.mback:hover { background: var(--surface-2); }
		.mback:focus-visible { outline: none; box-shadow: var(--focus-ring); }
		.mtitle { text-align: center; font: var(--t-headline); }
		.save { display: none; }
		.err.wide { display: none; }
		.err.short { display: block; margin: 0 0 var(--s-2); }
		/* The button stays fixed at the bottom on a phone, above the tab bar, like the other steps of this page. */
		.foot { display: block; position: fixed; inset-inline: 0; bottom: calc(var(--tabbar, 60px) + env(safe-area-inset-bottom, 0px)); z-index: 20; margin: 0; padding: var(--s-2) var(--gutter); background: var(--bg); border-top: 1px solid var(--line); }
	}
</style>
