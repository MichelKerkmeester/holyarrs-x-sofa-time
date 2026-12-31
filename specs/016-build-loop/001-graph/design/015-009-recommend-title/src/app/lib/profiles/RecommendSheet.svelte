<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { api, ApiError } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';

	let { open = $bindable(false), kind, tmdb }: { open?: boolean; kind: string; tmdb: string } = $props();

	type Person = { handle: string; display_name: string; avatar_url: string; status: string };

	let loading = $state(false);
	let loadError = $state(false);
	let people = $state<Person[]>([]);
	let picked = $state<string[]>([]);
	let sending = $state(false);
	let changed = $state(false);
	let titleName = $state('');
	let poster = $state('');

	const count = $derived(picked.length);
	// The footer band shows only when it holds buttons.
	const showFooter = $derived(!loadError && (loading || people.length > 0));

	// The sheet loads the title facts and the people each time it opens.
	$effect(() => {
		if (open) void load();
	});

	async function load() {
		loading = true;
		loadError = false;
		changed = false;
		picked = [];
		try {
			const meta = await api.get<{ name?: string; title?: string; artwork?: string[]; poster?: string }>(`/metadata/${kind}/${tmdb}`);
			titleName = meta.name || meta.title || '';
			poster = sized(meta.artwork?.[0] ?? meta.poster ?? null, 'poster', 92);
			await loadPeople();
		} catch {
			loadError = true;
		} finally {
			loading = false;
		}
	}

	async function loadPeople() {
		const r = await api.get<{ people: Person[] }>(`/my/recommend-people?kind=${kind}&tmdb_id=${tmdb}`);
		people = r.people;
		// A person who left the list loses the tick.
		picked = picked.filter((h) => r.people.some((p) => p.handle === h));
	}

	function name(p: Person) {
		return p.display_name || p.handle;
	}

	// The status words differ for a movie and a show.
	function statusWords(p: Person) {
		if (p.status === 'watching') return kind === 'movie' ? t('profiles.recommend.statusWatchingMovie') : t('profiles.recommend.statusWatchingShow');
		if (p.status === 'watchlist') return t('profiles.recommend.statusWatchlist');
		if (p.status === 'not_started') return kind === 'movie' ? t('profiles.recommend.statusNotStartedMovie') : t('profiles.recommend.statusNotStartedShow');
		return '';
	}

	function toggle(handle: string, on: boolean) {
		if (sending) return;
		picked = on ? [...picked, handle] : picked.filter((h) => h !== handle);
	}

	async function send() {
		if (sending || count === 0) return;
		sending = true;
		changed = false;
		try {
			const r = await api.post<{ sent: number; skipped: number }>('/profiles/recommend', { kind, tmdb_id: tmdb, ref: '', to: picked });
			open = false;
			const word = t('profiles.recommend.sentToast', { n: r.sent });
			toasts.push(r.skipped > 0 ? `${word} ${t('profiles.recommend.skippedToast', { n: r.skipped })}` : word, 'ok');
		} catch (e) {
			// A 404 means somebody stopped following: the list is loaded again, the ticks stay.
			if (e instanceof ApiError && e.status === 404) {
				try {
					await loadPeople();
					changed = true;
				} catch {
					loadError = true;
				}
			} else {
				toasts.push(t('profiles.errors.couldntSave'), 'fail');
			}
		} finally {
			sending = false;
		}
	}
</script>

{#snippet footer()}
	<Button variant="secondary" onclick={() => (open = false)} disabled={sending}>{t('profiles.recommend.cancel')}</Button>
	<Button variant="primary" busy={sending} disabled={loading || count === 0} onclick={() => void send()}>{count === 0 ? t('profiles.recommend.button') : t('profiles.recommend.send', { n: count })}</Button>
{/snippet}

<Sheet bind:open title={t('profiles.recommend.title', { name: titleName })} size="sm" onclose={() => (changed = false)} footer={showFooter ? footer : undefined}>
	<div class="rc-head">
		{#if poster}<img class="rc-poster" src={poster} alt="" />{/if}
		<div class="rc-headtext">
			<p>{t('profiles.recommend.toWho')}</p>
		</div>
	</div>

	{#if loading}
		<div class="rc-rows">
			<Skeleton width="100%" height="56px" />
			<Skeleton width="100%" height="56px" />
			<Skeleton width="100%" height="56px" />
		</div>
	{:else if loadError}
		<LoadError hasData={false} onretry={load} />
	{:else if people.length === 0}
		<EmptyState compact icon="people" title={t('profiles.recommend.nobody')} />
	{:else}
		{#if changed}<p class="rc-changed">{t('profiles.recommend.changed')}</p>{/if}
		<div class="rc-rows">
			{#each people as p (p.handle)}
				<label class="rc-row">
					<input
						type="checkbox"
						checked={picked.includes(p.handle)}
						disabled={sending}
						aria-label={`${name(p)} ${statusWords(p)}`.trim()}
						onchange={(e) => toggle(p.handle, e.currentTarget.checked)}
					/>
					<Avatar name={name(p)} src={p.avatar_url || null} size={36} label={name(p)} />
					<span class="rc-who">
						<b>{name(p)}</b>
						{#if statusWords(p)}<span class="rc-status">{statusWords(p)}</span>{/if}
					</span>
					<span class="rc-tick" class:on={picked.includes(p.handle)} aria-hidden="true">
						{#if picked.includes(p.handle)}<Icon name="check" size={14} />{/if}
					</span>
				</label>
			{/each}
		</div>
		<p class="rc-note">{t('profiles.recommend.note')}</p>
	{/if}
</Sheet>

<style>
	.rc-head { display: flex; align-items: center; gap: 14px; padding: 4px 0 14px; }
	.rc-poster { width: 48px; height: 72px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
	.rc-headtext h2 { font: var(--t-title3); }
	.rc-headtext p { color: var(--text-muted); font: var(--t-footnote); margin-top: 2px; }
	.rc-rows { display: grid; gap: 6px; }
	.rc-row { position: relative; display: flex; align-items: center; gap: 12px; min-height: var(--tap); padding: 8px 12px; border-radius: var(--r-btn); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); cursor: pointer; }
	.rc-row input { position: absolute; inset: 0; opacity: 0; cursor: pointer; margin: 0; }
	.rc-who { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
	.rc-who b { font: var(--t-callout); font-weight: 600; }
	.rc-status { color: var(--text-muted); font: var(--t-footnote); }
	.rc-tick { flex: none; width: 24px; height: 24px; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--line-strong); display: grid; place-items: center; color: var(--on-accent); }
	.rc-tick.on { background: var(--accent); box-shadow: none; }
	.rc-note { color: var(--text-muted); font: var(--t-footnote); padding: 12px 2px 0; }
	.rc-changed { color: var(--fail); font: var(--t-footnote); padding-bottom: 8px; }
</style>
