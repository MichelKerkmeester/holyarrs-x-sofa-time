// The form the address asks for: ?variant=A to E puts that form in the real place.
// No parameter (or any other value) keeps the present component.
import { page } from '$app/state';

export type VariantKey = 'A' | 'B' | 'C' | 'D' | 'E';

export function variantKey(): VariantKey | null {
	const v = page.url.searchParams.get('variant');
	return v === 'A' || v === 'B' || v === 'C' || v === 'D' || v === 'E' ? v : null;
}
