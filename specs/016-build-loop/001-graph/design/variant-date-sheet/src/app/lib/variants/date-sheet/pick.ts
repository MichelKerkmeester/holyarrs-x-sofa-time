// The form of the date sheet the address asks for. No param means the present
// sheet, so the page keeps working without the switch.
import DateSheet from '#lib/mediafiles/DateSheet.svelte';
import A from './A.svelte';
import B from './B.svelte';
import C from './C.svelte';
import D from './D.svelte';
import E from './E.svelte';
import type { Component } from 'svelte';
import type { DateSheetProps } from './types.ts';

export function pickDateSheet(variant: string | null): Component<DateSheetProps> {
	switch (variant) {
		case 'A':
			return A;
		case 'B':
			return B;
		case 'C':
			return C;
		case 'D':
			return D;
		case 'E':
			return E;
		default:
			return DateSheet as Component<DateSheetProps>;
	}
}
