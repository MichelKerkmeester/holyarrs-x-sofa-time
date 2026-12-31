// The form of the share sheet the address asks for. No param means the present
// sheet, so the page keeps working without the switch.
import ShareSheet from '#lib/requests/ShareSheet.svelte';
import A from './A.svelte';
import B from './B.svelte';
import C from './C.svelte';
import D from './D.svelte';
import E from './E.svelte';
import type { Component } from 'svelte';
import type { ShareSheetProps } from './types.ts';

export function pickShareSheet(variant: string | null): Component<ShareSheetProps> {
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
			return ShareSheet as Component<ShareSheetProps>;
	}
}
