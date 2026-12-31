import { redirect, type Load } from '@sveltejs/kit';
import { to } from '#lib/core/paths.ts';
import { listFromQuery } from '#lib/requests/personal-lists.ts';

// A ?list=<id> address forwards to the list page itself.
export const load: Load = ({ url }) => {
	const id = listFromQuery(url);
	if (id > 0) redirect(307, to(`/lists/${id}`));
};
