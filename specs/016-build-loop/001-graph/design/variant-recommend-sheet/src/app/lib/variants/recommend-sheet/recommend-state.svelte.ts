// The state every form of the recommend sheet shares: the title facts, the
// people who follow back, the picked handles, the sending flag and the
// changed-list line. On the real page it loads the facts each time the sheet
// opens and sends once, like the present sheet. On the part page the facts
// arrive as props and a drawing never writes.
import { untrack } from 'svelte';
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { api, ApiError } from '#lib/core/api.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { sized } from '#lib/core/tmdb-image.ts';
import type { RecommendPerson, RecommendSheetProps } from './types.ts';

type PersonAnswer = { handle: string; display_name: string; avatar_url: string; status: string };

export type Phase = 'loading' | 'error' | 'nobody' | 'ready' | 'sending';

export class RecommendState {
	loading = $state(false);
	loadError = $state(false);
	people = $state<RecommendPerson[]>([]);
	picked = $state<Set<string>>(new Set());
	sending = $state(false);
	changed = $state(false);
	titleName = $state('');
	poster = $state<string | null>(null);

	constructor(private read: () => RecommendSheetProps) {
		$effect(() => {
			const p = this.read();
			if (!p.open && !p.inline) return;
			// Only the open flag resets the state; a re-render while the sheet
			// stands must not wipe a pick in progress.
			untrack(() => this.reset(p));
		});
	}

	private reset(p: RecommendSheetProps) {
		this.picked = new Set(p.picked ?? []);
		this.changed = p.changed ?? false;
		this.sending = false;
		if (p.facts) {
			// The part page hands the facts over, so no request is made.
			this.loading = p.phase === 'loading';
			this.loadError = p.phase === 'error';
			this.titleName = p.facts.titleName;
			this.poster = p.facts.poster;
			this.people = p.facts.people;
			return;
		}
		this.loading = true;
		this.loadError = false;
		this.changed = false;
		this.titleName = '';
		this.poster = null;
		this.people = [];
		void this.load(p.kind, p.tmdb);
	}

	private async load(kind: string, tmdb: string) {
		try {
			const meta = await api.get<{ name?: string; title?: string; artwork?: string[]; poster?: string }>(`/metadata/${kind}/${tmdb}`);
			this.titleName = meta.name || meta.title || '';
			this.poster = sized(meta.artwork?.[0] ?? meta.poster ?? null, 'poster', 92);
			await this.loadPeople(kind, tmdb);
		} catch {
			this.loadError = true;
		} finally {
			this.loading = false;
		}
	}

	private async loadPeople(kind: string, tmdb: string) {
		const r = await api.get<{ people: PersonAnswer[] }>(`/my/recommend-people?kind=${kind}&tmdb_id=${tmdb}`);
		this.people = r.people.map((p) => ({ handle: p.handle, name: p.display_name || p.handle, avatarUrl: p.avatar_url || null, status: p.status }));
		// A person who left the list loses the tick.
		this.picked = new Set([...this.picked].filter((h) => this.people.some((p) => p.handle === h)));
	}

	get count() {
		return this.picked.size;
	}

	// The phase the form draws. A forced phase on the part page wins.
	get phase(): Phase {
		const forced = this.read().phase;
		if (forced) return forced;
		if (this.sending) return 'sending';
		if (this.loading) return 'loading';
		if (this.loadError) return 'error';
		return this.people.length === 0 ? 'nobody' : 'ready';
	}

	// The footer holds buttons except when there is nothing to send to or the
	// load failed, like the present sheet.
	get showFooter() {
		const phase = this.phase;
		return phase !== 'error' && phase !== 'nobody';
	}

	// The status words differ for a movie and a show.
	statusWords(p: RecommendPerson) {
		const kind = this.read().kind;
		if (p.status === 'watching') return kind === 'movie' ? t('profiles.recommend.statusWatchingMovie') : t('profiles.recommend.statusWatchingShow');
		if (p.status === 'watchlist') return t('profiles.recommend.statusWatchlist');
		if (p.status === 'not_started') return kind === 'movie' ? t('profiles.recommend.statusNotStartedMovie') : t('profiles.recommend.statusNotStartedShow');
		return '';
	}

	toggle(handle: string, on: boolean) {
		if (this.sending) return;
		const next = new Set(this.picked);
		if (on) next.add(handle);
		else next.delete(handle);
		this.picked = next;
	}

	retry() {
		const p = this.read();
		if (p.facts) return;
		this.loading = true;
		this.loadError = false;
		void this.load(p.kind, p.tmdb);
	}

	// The sheet closes only after the send answered. A 404 means somebody
	// stopped following: the list is loaded again and the ticks stay, because
	// the send is one transaction and nothing was sent.
	async send(close: () => void) {
		const p = this.read();
		if (p.inline || this.sending || this.count === 0) return;
		this.sending = true;
		this.changed = false;
		try {
			const r = await api.post<{ sent: number; skipped: number }>('/profiles/recommend', { kind: p.kind, tmdb_id: p.tmdb, ref: '', to: [...this.picked] });
			close();
			const word = t('profiles.recommend.sentToast', { n: r.sent });
			toasts.push(r.skipped > 0 ? `${word} ${t('profiles.recommend.skippedToast', { n: r.skipped })}` : word, 'ok');
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) {
				try {
					await this.loadPeople(p.kind, p.tmdb);
					this.changed = true;
				} catch {
					this.loadError = true;
				}
			} else {
				toasts.push(t('profiles.errors.couldntSave'), 'fail');
			}
		} finally {
			this.sending = false;
		}
	}
}
