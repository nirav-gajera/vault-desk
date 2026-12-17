export type Appearance = 'system' | 'light' | 'dark';

export type Entry = {
    id: string;
    title: string;
    username: string;
    password: string;
    url: string;
    notes: string;
    tags: string[];
    folderId: string | null;
    favourite: boolean;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    originalFolderId: string | null;
    recordVersion: number;
    readable?: boolean;
    error?: string | null;
};

export type Folder = {
    id: string;
    name: string;
    parentId: string | null;
    recordVersion: number;
    readable?: boolean;
    error?: string | null;
};
export type VaultSnapshot = { entries: Entry[]; folders: Folder[] };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(path, {
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-CSRF-TOKEN': document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '',
            ...(init?.headers ? Object.fromEntries(new Headers(init.headers).entries()) : {}),
        },
        ...init,
    });
    if (response.status === 401 || response.redirected) {
        window.location.assign('/login');
        throw new Error('Your account session expired.');
    }
    if (!response.ok) {
        if (response.status === 409)
            throw new Error('This entry changed in another tab or device. Reload before saving.');
        let message = `Vault request failed (${response.status}).`;
        try {
            const body = (await response.json()) as {
                message?: string;
                errors?: Record<string, string | string[]>;
            };
            if (body.message) message = body.message;
            const details = Object.values(body.errors ?? {})
                .flatMap((error) => (Array.isArray(error) ? error : [error]))
                .filter((error): error is string => typeof error === 'string');
            if (details.length) message = details.join(' ');
        } catch {
            // Keep the response generic; never expose a server payload in the UI.
        }
        throw new Error(message);
    }
    return response.json() as Promise<T>;
}

function mapEntry(item: ServerEntry): Entry {
    const title = stringValue(item.title, 'Unreadable entry');
    return {
        id: item.id,
        title,
        username: stringValue(item.username),
        password: stringValue(item.password),
        url: stringValue(item.url),
        notes: stringValue(item.notes),
        // Older server rows and unreadable legacy rows may not contain a valid
        // array. Normalize at the service boundary so UI components never
        // spread or iterate untrusted response data directly.
        tags: Array.isArray(item.tags) ? item.tags.filter((tag): tag is string => typeof tag === 'string') : [],
        folderId: typeof item.folder_id === 'string' ? item.folder_id : null,
        favourite: item.favourite,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
        deletedAt: item.deleted_at,
        originalFolderId: item.original_folder_id,
        recordVersion: item.record_version,
        readable: item.readable,
        error: item.error,
    };
}

function stringValue(value: unknown, fallback = ''): string {
    return typeof value === 'string' ? value : fallback;
}

function mapFolder(item: ServerFolder): Folder {
    return {
        id: item.id,
        name: item.name,
        parentId: item.parent_id,
        recordVersion: item.record_version,
        readable: item.readable,
        error: item.error,
    };
}

type ServerEntry = {
    id: string;
    title: string;
    username: string;
    password: string;
    url: string;
    notes: string;
    tags: string[];
    folder_id: string | null;
    favourite: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    original_folder_id: string | null;
    record_version: number;
    readable: boolean;
    error: string | null;
};

type ServerFolder = {
    id: string;
    name: string;
    parent_id: string | null;
    record_version: number;
    readable: boolean;
    error: string | null;
};

export const vault = {
    async snapshot(): Promise<VaultSnapshot> {
        const [entries, folders] = await Promise.all([
            request<ServerEntry[]>('/api/vault/entries'),
            request<ServerFolder[]>('/api/vault/folders'),
        ]);
        return { entries: entries.map(mapEntry), folders: folders.map(mapFolder) };
    },
    async saveEntry(input: Partial<Entry> & Pick<Entry, 'title'>) {
        if (!input.title.trim()) throw new Error('Title is required.');
        const body = {
            title: input.title.trim(),
            username: input.username ?? '',
            password: input.password ?? '',
            url: input.url ?? '',
            notes: input.notes ?? '',
            tags: input.tags ?? [],
            folder_id: input.folderId ?? null,
            favourite: input.favourite ?? false,
            original_folder_id: input.originalFolderId ?? input.folderId ?? null,
            ...(input.id ? { expected_version: input.recordVersion } : {}),
        };
        const item = await request<ServerEntry>(input.id ? `/api/vault/entries/${input.id}` : '/api/vault/entries', {
            method: input.id ? 'PATCH' : 'POST',
            body: JSON.stringify(body),
        });
        return mapEntry(item);
    },
    async saveFolder(input: Partial<Folder> & Pick<Folder, 'name'>) {
        if (!input.name.trim()) throw new Error('Folder name is required.');
        const item = await request<ServerFolder>('/api/vault/folders', {
            method: 'POST',
            body: JSON.stringify({ name: input.name.trim(), parent_id: input.parentId ?? null }),
        });
        return mapFolder(item);
    },
    async deleteFolder(id: string) {
        const current = await this.snapshot();
        for (const entry of current.entries.filter((item) => item.folderId === id && item.readable !== false)) {
            await this.saveEntry({ ...entry, folderId: null, originalFolderId: null });
        }
        await request(`/api/vault/folders/${id}`, { method: 'DELETE' });
    },
    async moveToTrash(id: string) {
        const entry = (await this.snapshot()).entries.find((item) => item.id === id);
        if (!entry) throw new Error('Entry not found.');
        const item = await request<ServerEntry>(`/api/vault/entries/${id}`, {
            method: 'DELETE',
            body: JSON.stringify({ expected_version: entry.recordVersion }),
        });
        return mapEntry(item);
    },
    async restore(id: string) {
        const entry = (await this.snapshot()).entries.find((item) => item.id === id);
        if (!entry || !entry.deletedAt) throw new Error('Entry is not in Trash.');
        const item = await request<ServerEntry>(`/api/vault/entries/${id}/restore`, {
            method: 'POST',
            body: JSON.stringify({ expected_version: entry.recordVersion }),
        });
        return mapEntry(item);
    },
    async permanentlyDelete(id: string) {
        const entry = (await this.snapshot()).entries.find((item) => item.id === id);
        if (!entry) throw new Error('Entry not found.');
        await request(`/api/vault/entries/${id}/permanent`, {
            method: 'DELETE',
            body: JSON.stringify({ expected_version: entry.recordVersion }),
        });
    },
    async generate(
        length: number,
        options: { upper: boolean; lower: boolean; numbers: boolean; symbols: boolean; ambiguous: boolean },
    ) {
        const groups = [
            options.upper ? (options.ambiguous ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'ABCDEFGHJKLMNPQRSTUVWXYZ') : '',
            options.lower ? (options.ambiguous ? 'abcdefghijklmnopqrstuvwxyz' : 'abcdefghijkmnopqrstuvwxyz') : '',
            options.numbers ? (options.ambiguous ? '0123456789' : '23456789') : '',
            options.symbols ? '!#$%&*+,-./:;=?@_~' : '',
        ].filter(Boolean);
        if (!groups.length) throw new Error('Select at least one character set.');
        if (groups.length > length) throw new Error('Length is too short for the selected required character sets.');
        const alphabet = groups.join('');
        const result = groups.map((group) => randomCharacter(group));
        while (result.length < length) result.push(randomCharacter(alphabet));
        return result.join('');
    },
};

function randomCharacter(alphabet: string) {
    const max = Math.floor(0x100000000 / alphabet.length) * alphabet.length;
    const values = new Uint32Array(1);
    do crypto.getRandomValues(values);
    while (values[0] >= max);
    return alphabet[values[0] % alphabet.length];
}
