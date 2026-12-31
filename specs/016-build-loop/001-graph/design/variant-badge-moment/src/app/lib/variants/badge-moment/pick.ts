// The form of the badge moment the address asks for. No param means the present
// message, so the page keeps working without the switch.
import type { Component } from 'svelte';
import Now from './Now.svelte';
import A from './A.svelte';
import B from './B.svelte';
import C from './C.svelte';
import D from './D.svelte';
import E from './E.svelte';
import type { BadgeMomentProps } from './types.ts';

export function pickBadgeMoment(variant: string | null): Component<BadgeMomentProps> {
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
			return Now;
	}
}
