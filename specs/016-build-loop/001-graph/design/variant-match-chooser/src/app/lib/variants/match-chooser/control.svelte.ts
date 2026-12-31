// The present read, pick and save logic of the match chooser, held outside the
// drawing so any variant can render it. One PUT per picked title, in list order;
// the first failure stops the save and keeps every unsaved pick.
import { ApiError } from '#lib/core/api.ts';
import { plainMessage as message } from '#lib/core/settings.ts';
import { getMatches, chooseMatch, type ImportMatch } from '#lib/historyimport/historyimport.ts';

export class MatchControl {
	matches = $state<ImportMatch[] | null>(null);
	loadError = $state('');
	gone = $state(false);
	picks = $state<Record<number, string>>({});
	saving = $state(false);
	saveError = $state(false);

	constructor(
		readonly runId: number,
		private readonly onDone: () => void
	) {
		void this.load();
	}

	async load() {
		this.loadError = '';
		this.gone = false;
		try {
			const l = await getMatches(this.runId);
			this.matches = l.matches;
			// A pick of a title that is not open any more is dropped.
			this.picks = Object.fromEntries(Object.entries(this.picks).filter(([k]) => l.matches.some((m) => m.match_id === Number(k))));
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) this.gone = true;
			else this.loadError = message(e);
		}
	}

	pick(matchId: number, tmdbId: string) {
		this.picks = { ...this.picks, [matchId]: tmdbId };
	}

	async save() {
		if (this.saving || !this.matches) return;
		const picked = this.matches.filter((m) => this.picks[m.match_id]);
		if (!picked.length) return;
		this.saving = true;
		this.saveError = false;
		for (const m of this.matches) {
			const tmdb = this.picks[m.match_id];
			if (!tmdb) continue;
			try {
				await chooseMatch(m.match_id, tmdb);
				this.picks = Object.fromEntries(Object.entries(this.picks).filter(([k]) => Number(k) !== m.match_id));
			} catch (e) {
				this.saveError = true;
				// A title resolved elsewhere answers 409: read the list again, so it leaves and the other picks stay.
				if (e instanceof ApiError && e.status === 409) await this.load();
				break;
			}
		}
		this.saving = false;
		if (!this.saveError) this.onDone();
	}
}
