import { redirect, type Load } from '@sveltejs/kit';
import { to } from '#lib/core/paths.ts';
import { listIdFromUrl } from '#lib/requests/personal-lists.ts';

// A list address without a positive id goes back to the Lists page.
export const load: Load = ({ url }) => {
	const id = listIdFromUrl(url);
	if (id === 0) redirect(307, to('/lists'));
	return { id };
};
