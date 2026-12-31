// The state machine every form of the date sheet shares: the answer, the picked
// day, the shown month, the year and month choice and the saving flag. Each open
// starts from the value the caller hands over. The effect reads only open and
// value, never the state it writes, so a pick stays put.
import { monthOf, todayDay } from '#lib/mediafiles/month-picker.ts';
import { dateChoiceToIso, defaultDateChoice, type DateChoice } from '#lib/mediafiles/plays.ts';

export class SheetState {
	choice = $state<DateChoice>('now');
	day = $state('');
	shown = $state(monthOf(todayDay()));
	picker = $state(false);
	busy = $state(false);

	constructor(read: () => { open: boolean; value: string | null | undefined }, afterReset?: (value: string | null | undefined) => void) {
		$effect(() => {
			const { open, value } = read();
			if (!open) return;
			this.reset(value);
			afterReset?.(value);
		});
	}

	reset(value: string | null | undefined) {
		const initial = value ? value.slice(0, 10) : '';
		this.choice = defaultDateChoice(value);
		this.day = initial;
		this.shown = monthOf(initial || todayDay());
		this.picker = false;
		this.busy = false;
	}

	choose(c: DateChoice, today: string) {
		this.choice = c;
		if (c === 'earlier' && !this.day) this.shown = monthOf(today);
	}

	pick(d: string) {
		this.day = d;
		this.choice = 'earlier';
	}

	get canSave() {
		return this.choice !== 'earlier' || !!this.day;
	}

	// The sheet closes only after the save answered. A failure keeps it open
	// with the choice, and the caller shows the failure toast.
	async save(onpick: (iso: string, choice: DateChoice) => void | Promise<void>, close: () => void, releaseDay: string, today: string) {
		if (this.busy || !this.canSave) return;
		this.busy = true;
		try {
			const iso =
				this.choice === 'release' ? dateChoiceToIso('release', releaseDay) : dateChoiceToIso(this.choice, this.day || today);
			await onpick(iso, this.choice);
			close();
		} catch {
			// The caller has shown the message.
		} finally {
			this.busy = false;
		}
	}
}
