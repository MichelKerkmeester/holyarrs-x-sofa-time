// One counter for the heading ids of a panel instance. The variant-part page
// draws many panels at once, and equal ids would point every label at the
// first heading.
let n = 0;

export function nextPanelId(prefix: string): string {
	n += 1;
	return `${prefix}-${n}`;
}
