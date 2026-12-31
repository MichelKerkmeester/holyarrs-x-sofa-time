// The undo question and the call, shared by every variant so all five ask the
// same words and remove the same rows.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { api } from '#lib/core/api.ts';
import { ask } from '#lib/ui/ask.svelte.ts';
import { undoPath, type ImportRun } from '#lib/historyimport/historyimport.ts';

// The yes or no question, in the present words. Resolves true on a yes.
export function askUndo(): Promise<boolean> {
	return ask(`${t('historyimport.undoQuestion')}\n${t('historyimport.undoNote')}`, { yes: t('historyimport.undoImport'), danger: true });
}

// Removes what this import added and resolves the run the server answers.
export const postUndo = (run: ImportRun) => api.post<ImportRun>(undoPath(run.id), {});
