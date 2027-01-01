import { lastLibraryKind, offPartName, partOff, partsNow, shelfKinds } from '#lib/mediafiles/index.ts';
import { redirect, type Load } from '@sveltejs/kit';
import { to } from '#lib/core/paths.ts';
import { session } from '#lib/core/session.svelte.ts';

// Keep filtered links on the last shelf. A plain phone visit starts on Watch.
export const load: Load = ({ url }) => {
	const k = url.searchParams.get('kind');
	if (k === 'movie' || k === 'show' || k === 'artist') return;
	const plain = [...url.searchParams.keys()].every(key => ['library', 'nav', 'profile', 'variant'].includes(key));
	if (plain && typeof window !== 'undefined' && window.innerWidth < 768 && !offPartName(partsNow.answer, '/watch')) {
		redirect(307, to('/watch') + url.search + url.hash);
	}
	const next = new URL(url.href);
	next.searchParams.set('kind', lastLibraryKind(shelfKinds((part) => !partOff(part), !!session.kid)));
	redirect(307, next.pathname + next.search + next.hash);
};
