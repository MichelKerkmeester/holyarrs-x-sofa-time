// The state and the saves every form of the order editor shares: the titles in
// their working order, the drag, the save at once, the removal with its Undo
// and the notice a refused save leaves. The drawn props stand on the part page
// only; the real page never passes them.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { date } from '#lib/core/format.ts';
import { itemLine, removeItem, saveOrder, type ListItem } from '#lib/requests/personal-lists.ts';
import type { OrderEditorProps } from './types.ts';

export class OrderState {
	private props: OrderEditorProps;

	items = $state<ListItem[]>([]);
	dragId = $state<number | null>(null);
	saving = $state(false);
	notice = $state<'changed' | 'removeFailed' | null>(null);
	removed = $state<{ item: ListItem; at: number } | null>(null);

	// The pointer drag starts here, so a move swaps only after a real drag.
	private startY = 0;

	constructor(props: OrderEditorProps) {
		this.props = props;
		this.items = props.list.items.map((i) => ({ ...i }));
		if (props.busy) this.saving = true;
		if (props.failed) this.notice = 'changed';
		if (props.removedId != null) {
			const at = this.items.findIndex((i) => i.id === props.removedId);
			if (at >= 0) {
				this.removed = { item: this.items[at], at };
				this.items = this.items.filter((i) => i.id !== props.removedId);
			}
		}
	}

	get canEdit() {
		return this.props.canEdit ?? true;
	}
	get inline() {
		return this.props.inline ?? false;
	}
	get busy() {
		return this.saving || (this.props.busy ?? false);
	}
	get listName() {
		return this.props.list.name;
	}
	get listId() {
		return this.props.list.id;
	}
	get noticeWord() {
		if (this.notice === 'changed') return t('requests.personalLists.listChanged');
		if (this.notice === 'removeFailed') return t('requests.personalLists.removeFailed');
		return '';
	}

	// The second line of a row: the watched date when there is one, else the
	// film year or the show count, as the list rows read it.
	line(item: ListItem) {
		return item.watched && item.last_watched_at
			? t('requests.personalLists.watchedDate', { date: date(item.last_watched_at) })
			: itemLine(item, t);
	}

	index(id: number) {
		return this.items.findIndex((x) => x.id === id);
	}

	// Every drop and every removal saves whole at once; there is no Save button.
	async save() {
		if (this.saving || !this.canEdit) return;
		this.saving = true;
		this.notice = null;
		try {
			await saveOrder(this.props.list.id, this.items.map((i) => i.id));
		} catch {
			// The list changed elsewhere: say so and let the page reload it.
			this.notice = 'changed';
			this.props.onreload?.();
		} finally {
			this.saving = false;
		}
	}

	move(id: number, to: number) {
		const from = this.index(id);
		if (from < 0 || to < 0 || to >= this.items.length || from === to) return;
		const next = [...this.items];
		const [it] = next.splice(from, 1);
		next.splice(to, 0, it);
		this.items = next;
	}

	step(id: number, dir: 1 | -1) {
		if (!this.canEdit) return;
		this.move(id, this.index(id) + dir);
		void this.save();
	}

	// A removed title keeps its watched mark; Undo puts it back in its place.
	async remove(item: ListItem) {
		if (!this.canEdit || this.saving) return;
		const at = this.index(item.id);
		if (at < 0) return;
		try {
			await removeItem(this.props.list.id, item.id);
		} catch {
			this.notice = 'removeFailed';
			return;
		}
		this.removed = { item: this.items[at], at };
		this.items = this.items.filter((x) => x.id !== item.id);
		void this.save();
	}

	undo() {
		if (!this.removed || !this.canEdit) return;
		const next = [...this.items];
		next.splice(Math.min(this.removed.at, next.length), 0, this.removed.item);
		this.items = next;
		this.removed = null;
		void this.save();
	}

	dismiss() {
		this.removed = null;
	}

	// Pointer drag for the row forms: the handle captures the pointer, and a
	// move past a short distance swaps the title with its neighbour.
	down(e: PointerEvent, item: ListItem) {
		if (!this.canEdit) return;
		this.dragId = item.id;
		this.startY = e.clientY;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}
	over(e: PointerEvent, item: ListItem) {
		if (this.dragId !== item.id) return;
		const dy = e.clientY - this.startY;
		if (Math.abs(dy) < 64) return;
		this.move(item.id, this.index(item.id) + (dy > 0 ? 1 : -1));
		this.startY = e.clientY;
	}
	up() {
		if (this.dragId === null) return;
		this.dragId = null;
		void this.save();
	}

	// Arrow keys move the focused title, so the keyboard never needs the pointer.
	keyed(e: KeyboardEvent, item: ListItem) {
		if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
		e.preventDefault();
		this.step(item.id, e.key === 'ArrowDown' ? 1 : -1);
	}
}
