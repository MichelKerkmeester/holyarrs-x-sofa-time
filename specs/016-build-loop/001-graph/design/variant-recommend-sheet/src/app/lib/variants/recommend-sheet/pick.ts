// The form of the recommend sheet the address asks for. No param means the
// present sheet, so the page keeps working without the switch.
import RecommendSheet from '#lib/profiles/RecommendSheet.svelte';
import A from './A.svelte';
import B from './B.svelte';
import C from './C.svelte';
import D from './D.svelte';
import E from './E.svelte';
import type { Component } from 'svelte';
import type { RecommendSheetProps } from './types.ts';

export function pickRecommendSheet(variant: string | null): Component<RecommendSheetProps> {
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
			return RecommendSheet as unknown as Component<RecommendSheetProps>;
	}
}
