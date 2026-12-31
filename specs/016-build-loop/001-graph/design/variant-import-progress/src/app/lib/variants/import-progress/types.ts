// The one props type every import-progress variant takes, so any variant can replace any
// other without a page change. Same shape as the present RunProgress props.
import type { ImportRun } from '#lib/historyimport/historyimport.ts';

export interface ImportProgressProps {
	run: ImportRun;
	lost?: boolean;
	stopping?: boolean;
	onstop?: () => void;
}
