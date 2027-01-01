<script lang="ts">
	// The Watched button asks what was watched and when, in a panel under the button on a wide screen and
	// in the shared sheet on a phone. Nothing is saved before its one button is pressed. Once a movie or a
	// whole show is marked, the same button opens what can still be changed.
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Calendar from './Calendar.svelte';
	import Quiet from './Quiet.svelte';

	let { name, film = false, pending = false }: {
		/** The title, under the heading and in the message after saving. */
		name: string;
		/** A movie has no episodes, so only the question when is left. */
		film?: boolean;
		/** A mark is being saved, so the icon is filled already. */
		pending?: boolean;
	} = $props();
	const narrow = new MediaQuery('(max-width: 767px)');
	const phone = $derived(narrow.current);
	let open = $state(false);
	let step = $state<'ask' | 'day' | 'seen' | 'gone'>('ask');
	// The days it was watched, the last one at the end. With one, the button opens what can still be changed.
	let seen = $state<string[]>([]);
	let then = $state<'change' | 'again'>('change');
	const after = $derived(seen.length > 0);
	const last = $derived(seen[seen.length - 1] ?? '');

	// Sample facts: three episodes of season 2 are watched, S2 E4 is next.
	type What = 'next' | 'season' | 'show';
	const WHAT: { id: What; word: string; sub: string; many: number }[] = [
		{ id: 'next', word: 'S2 E4', sub: "Here's Looking at You", many: 1 },
		{ id: 'season', word: 'Season 2', sub: tn('watch.mark.left', 7), many: 7 },
		{ id: 'show', word: t('watch.mark.whole'), sub: tn('watch.mark.left', 42), many: 42 }
	];
	let what = $state<What>('next');
	const picked = $derived(WHAT.find((w) => w.id === what) ?? WHAT[0]);

	type When = 'now' | 'release' | 'day';
	const today = new Date().toISOString().slice(0, 10);
	const release = $derived(film ? '2025-12-25' : '2022-07-12');
	let when = $state<When>('now');
	let day = $state(today);
	const long = (iso: string) => {
		const d = new Date(`${iso}T12:00:00Z`);
		return `${d.getUTCDate()} ${new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(d)}, ${d.getUTCFullYear()}`;
	};
	// A season or a show has a day per episode, so it names none.
	const WHEN = $derived<{ id: When; word: string; end: string }[]>([
		{ id: 'now', word: t('watch.mark.now'), end: long(today) },
		{ id: 'release', word: t('watch.mark.release'), end: film || what === 'next' ? long(release) : t('watch.mark.perEpisode') },
		{ id: 'day', word: t('watch.mark.pick'), end: when === 'day' ? long(day) : '' }
	]);
	const verb = $derived(after ? t(then === 'change' ? 'watch.mark.save' : 'watch.mark.again') : film ? t('watch.mark.title') : what === 'next' ? t('watch.mark.one', { code: picked.word }) : tn('watch.mark.many', picked.many));

	function save() {
		open = false;
		const on = when === 'now' ? long(today) : when === 'day' ? long(day) : film ? long(release) : t('watch.mark.perEpisode');
		if (after) {
			const was = seen;
			seen = then === 'change' ? [...seen.slice(0, -1), on] : [...seen, on];
			toasts.push(t(then === 'change' ? 'watch.mark.changed' : 'watch.mark.doneOne', { name }), 'ok', { action: { label: t('watch.mark.undo'), run: () => (seen = was) } });
			return;
		}
		// A show with episodes left keeps asking, because the next one is there to mark.
		if (film || what === 'show') {
			seen = [on];
			toasts.push(t('watch.mark.doneOne', { name }), 'ok', { action: { label: t('watch.mark.undo'), run: () => (seen = []) } });
			return;
		}
		toasts.push(tn('watch.mark.done', picked.many), 'ok', { action: { label: t('watch.mark.undo'), run: () => {} } });
	}
	function pickWhen(id: When) {
		if (id === 'day') return void (step = 'day');
		when = id;
	}
	function pickDay() {
		when = 'day';
		step = 'ask';
	}
	function askAgain(to: 'change' | 'again') {
		then = to;
		when = 'now';
		step = 'ask';
	}
	function forget() {
		open = false;
		seen = [];
		when = 'now';
		what = 'next';
		toasts.push(t('watch.mark.gone', { name }), 'ok');
	}
	// Set on opening, so the panel keeps its words while it closes.
	$effect(() => { if (open) untrack(() => (step = after ? 'seen' : 'ask')); });
	const title = $derived(step === 'day' ? t('watch.mark.pick') : step === 'seen' ? tn('watch.mark.times', seen.length) : step === 'gone' ? t('watch.mark.forget') : !after ? t('watch.mark.title') : t(then === 'change' ? 'watch.mark.change' : 'watch.mark.again'));
	const back = $derived(step === 'day' ? () => (step = 'ask') : step === 'gone' || (step === 'ask' && after) ? () => (step = 'seen') : undefined);
</script>

{#snippet choice(on: boolean, word: string, sub: string, end: string, go: () => void)}
	<button type="button" class="row" aria-pressed={on} onclick={go}>
		<span class="word">{word}{#if sub}<small>{sub}</small>{/if}</span>
		{#if end}<span class="end">{end}</span>{/if}
		<span class="mark" aria-hidden="true">{#if on}<Icon name="check" size={phone ? 14 : 12} />{/if}</span>
	</button>
{/snippet}
{#snippet action(icon: IconName, word: string, end: string, go: () => void)}
	<button type="button" class="row" onclick={go}>
		<Icon name={icon} size={20} />
		<span class="word">{word}</span>
		{#if end}<span class="end">{end}</span>{/if}
		<Icon name="chevronRight" size={16} />
	</button>
{/snippet}

{#snippet whenRows()}
	<div role="group" aria-label={t('watch.mark.when')}>
		{#each WHEN as w (w.id)}{@render choice(when === w.id, w.word, '', w.end, () => pickWhen(w.id))}{/each}
	</div>
{/snippet}

{#snippet ask()}
	{#if step === 'day'}
		<Calendar bind:day {today} />
	{:else if step === 'seen'}
		<div role="group" aria-label={title}>
			{@render action('calendar', t('watch.mark.change'), last, () => askAgain('change'))}
			{@render action('repeat', t('watch.mark.again'), '', () => askAgain('again'))}
			<hr />
			{@render action('eyeOff', t('watch.mark.forget'), '', () => (step = 'gone'))}
		</div>
	{:else if step === 'gone'}
		<p class="warn">{seen.length > 1 ? t('watch.mark.goneMany', { n: seen.length }) : film || last !== t('watch.mark.perEpisode') ? t('watch.mark.goneOne', { day: last }) : t('watch.mark.goneAll')}</p>
	{:else}
		{#if film || after}
			<h3>{t('watch.mark.whenFilm')}</h3>
		{:else}
			<h3 class="first">{t('watch.mark.what')}</h3>
			<div role="group" aria-label={t('watch.mark.what')}>
				{#each WHAT as w (w.id)}{@render choice(what === w.id, w.word, w.sub, '', () => (what = w.id))}{/each}
			</div>
			<hr />
			<h3>{t('watch.mark.when')}</h3>
		{/if}
		{@render whenRows()}
	{/if}
{/snippet}

{#snippet act()}
	{#if step === 'gone'}<Button variant="destructive" size={phone ? 'lg' : 'md'} full onclick={forget}>{t('watch.mark.forget')}</Button>
	{:else if step === 'day'}<Button size={phone ? 'lg' : 'md'} full onclick={pickDay}>{long(day)}</Button>
	{:else}<Button size={phone ? 'lg' : 'md'} full onclick={save}>{verb}</Button>{/if}
{/snippet}
{#snippet foot()}<div class="act">{@render act()}</div>{/snippet}

{#snippet sheet()}
	<Quiet>
		<div class="box phone" data-on="page">
			<Sheet bind:open {title} description={name} placement="bottom" onback={back} footer={step === 'seen' ? undefined : foot}>
				<div class="ask" data-mark>{@render ask()}</div>
			</Sheet>
		</div>
	</Quiet>
{/snippet}

<Popover label={t(after ? 'watch.mark.seen' : 'watch.mark.title')} on={after || pending} short={t('mediafiles.plays.short')} icon="checkCircle" width={340} room={420} portal panelClass="mark-panel" bind:open sheet={phone ? sheet : undefined}>
	<Quiet>
		<div class="box" data-mark>
			<div class="top">
				{#if back}<IconButton icon="chevronLeft" label={t('frame.top.back')} size="sm" tooltip={false} onclick={back} />{/if}
				<div><strong>{title}</strong><span>{name}</span></div>
			</div>
			<div class="ask">{@render ask()}</div>
			{#if step !== 'seen'}{@render foot()}{/if}
		</div>
	</Quiet>
</Popover>

<style>
	:global(.panel.mark-panel) { display: flex; flex-direction: column; overflow: hidden; padding: 0; max-height: min(80dvh, 38rem); }
	.box { display: flex; flex-direction: column; min-height: 0; color: var(--text); text-align: start; }
	.top { display: flex; align-items: center; gap: .5rem; padding: .875rem 1rem .75rem; border-block-end: 1px solid var(--line); }
	.top > div { min-width: 0; }
	.top strong, .top span { display: block; }
	.top strong { font: var(--t-headline); }
	.top span { color: var(--text-muted); font: var(--t-footnote); }
	.ask { min-height: 0; overflow: auto; overscroll-behavior: contain; padding: .375rem; }
	h3 { margin: 0; padding: .625rem .625rem .25rem; color: var(--text-muted); font: 600 .75rem/1.3 var(--font-ui); }
	hr { height: 1px; margin: .375rem .625rem; border: 0; background: var(--line); }
	.row { display: flex; align-items: center; gap: .625rem; width: 100%; min-height: 2.25rem; padding: .375rem .625rem; border: 0; border-radius: var(--r-btn); background: none; color: var(--text); font: 500 .875rem/1.25 var(--font-ui); text-align: start; cursor: pointer; }
	@media (hover: hover) { .row:hover { background: var(--ctl-track); } }
	.row:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--ctl-ink); }
	.row[aria-pressed='true'] { font-weight: 600; }
	.row > :global(svg) { flex: none; color: var(--ctl-ink-soft); }
	.word { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	small { display: block; color: var(--text-muted); font: 400 .8125rem/1.3 var(--font-ui); }
	.end { color: var(--text-muted); font-weight: 400; font-variant-numeric: tabular-nums; }
	.mark { order: -1; display: grid; flex: none; place-items: center; width: 1.125rem; height: 1.125rem; border: 1px solid var(--line-strong); border-radius: 50%; }
	.row[aria-pressed='true'] .mark { border-color: var(--ctl-bright); background: var(--ctl-bright); color: var(--ctl-bright-ink); }
	.warn { margin: 0; padding: .625rem; font: var(--t-body); }
	.act { display: flex; width: 100%; }
	.box:not(.phone) > .act { padding: .375rem 1rem 1rem; }

	.phone { display: contents; }
	.phone :global(.ui-sheet header) { align-items: center; padding: .75rem 1rem .75rem 2rem; text-align: start; }
	.phone :global(.ui-sheet header:has(.back)) { padding-inline-start: 1.25rem; }
	.phone :global(.ui-sheet .titles) { padding-top: 0; }
	.phone :global(.ui-sheet .titles p) { margin: .125rem 0 0; color: var(--text-muted); font: var(--t-subhead); }
	.phone :global(.ui-sheet .body) { padding: 0 1rem .5rem; }
	.phone :global(.ui-sheet .body:last-child) { padding-bottom: calc(1rem + env(safe-area-inset-bottom)); }
	.phone :global(.ui-sheet footer) { padding: 1rem 1rem calc(1rem + env(safe-area-inset-bottom)); }
	.phone .ask { overflow: visible; padding: 0; }
	.phone .row { gap: .75rem; min-height: 3.25rem; padding: .5rem 1rem; border-radius: var(--r-card); font: var(--t-body); font-weight: 500; }
	.phone .row[aria-pressed='true'] { font-weight: 600; }
	.phone .end { font-weight: 400; }
	.phone small { font: var(--t-footnote); }
	.phone .mark { order: 1; width: 1.375rem; height: 1.375rem; border-width: 2px; }
	.phone h3 { padding: .75rem 1rem .25rem; font: var(--t-footnote); font-weight: 600; }
	.phone .warn { padding: .25rem 1rem .5rem; }
	.phone .first { padding-block-start: 0; }
	.phone hr { margin: .5rem 1rem; }
</style>
