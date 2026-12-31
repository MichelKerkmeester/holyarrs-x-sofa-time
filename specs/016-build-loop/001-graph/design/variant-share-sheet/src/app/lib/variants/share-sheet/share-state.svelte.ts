// The state every form of the share sheet shares: the Private or Shared
// choice, the picked adults, the saving flag and the failed line. Each open
// starts from the list the caller hands over, so a second open never keeps a
// stale pick. A drawing never writes.
import { untrack } from 'svelte';
import { saveSharing, type ListAnswer } from '#lib/requests/personal-lists.ts';

export class ShareState {
	shared = $state(false);
	picked = $state<Set<number>>(new Set());
	busy = $state(false);
	failed = $state(false);

	constructor(readOpen: () => boolean, readList: () => ListAnswer) {
		$effect(() => {
			if (!readOpen()) return;
			// Only the open flag resets the state; a new list object while the
			// sheet stands must not wipe a pick in progress.
			untrack(() => this.reset(readList()));
		});
	}

	reset(list: ListAnswer) {
		this.shared = list.shared;
		this.picked = new Set(list.shared_with ?? []);
		this.busy = false;
		this.failed = false;
	}

	get cannotSave() {
		return this.shared && this.picked.size === 0;
	}

	choose(shared: boolean) {
		this.shared = shared;
		this.failed = false;
	}

	toggle(id: number) {
		const next = new Set(this.picked);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		this.picked = next;
		this.failed = false;
	}

	// The sheet closes only after the save answered. A failure keeps it open
	// and sets the failed line, so the pick can be saved again.
	async save(list: ListAnswer, close: () => void, onsaved?: (shared: boolean) => void, inline = false) {
		if (this.busy || this.cannotSave || inline) return;
		this.busy = true;
		this.failed = false;
		try {
			await saveSharing(list.id, this.shared ? [...this.picked] : []);
			close();
			onsaved?.(this.shared);
		} catch {
			this.failed = true;
		} finally {
			this.busy = false;
		}
	}
}
