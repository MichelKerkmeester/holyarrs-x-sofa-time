import type { ImportRun } from '#lib/historyimport/historyimport.ts';

// One props type for all five variants, so any variant replaces any other
// without a change in the page. The words and the actions are the present
// component's own; only the form changes.
export interface ImportDoneProps {
	run: ImportRun;
	openMatches?: number;
	canManage: boolean;
	onchoose?: () => void;
	onretry?: () => void;
	onundone: (run: ImportRun) => void;
}
