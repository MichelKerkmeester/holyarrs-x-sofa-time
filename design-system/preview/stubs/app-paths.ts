// Stand-in for $app/paths in the part preview. The preview serves at the
// root, so the base path is empty and a resolved path is the path itself.

export const base = '';
export const assets = '';

export function resolve(path: string, ..._params: unknown[]): string {
	return path;
}

export function asset(file: string): string {
	return file;
}
