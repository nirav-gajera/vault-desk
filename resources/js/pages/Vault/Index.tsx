import { Form, Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { vault, type Appearance, type Entry, type Folder } from '../../services/vault';

type Section = 'explore' | 'all' | 'favourites' | 'trash' | 'generator';
type FormState = Partial<Entry> & { title: string; tagsText?: string };

const nav: { id: Section; label: string; icon: string }[] = [
    { id: 'explore', label: 'Explore', icon: '⌁' },
    { id: 'all', label: 'All Entries', icon: '▤' },
    { id: 'favourites', label: 'Favourites', icon: '☆' },
    { id: 'trash', label: 'Trash', icon: '♧' },
];

export default function Vault({ account }: { account?: { name?: string; email?: string } }) {
    const showBackupActions = false;
    const [snapshot, setSnapshot] = useState<{ entries: Entry[]; folders: Folder[] }>({ entries: [], folders: [] });
    const [section, setSection] = useState<Section>('all');
    const [search, setSearch] = useState('');
    const [appearance, setAppearance] = useState<Appearance>(() => {
        const saved = window.localStorage.getItem('vault-desk-appearance');
        return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
    });
    const [error, setError] = useState('');
    const [showSettings, setShowSettings] = useState(false);
    const [form, setForm] = useState<FormState | null>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [notice, setNotice] = useState('');
    const refresh = async () => {
        try {
            setSnapshot(await vault.snapshot());
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Unable to read the vault.');
        }
    };
    useEffect(() => {
        document.documentElement.dataset.theme = appearance;
        window.localStorage.setItem('vault-desk-appearance', appearance);
    }, [appearance]);
    useEffect(() => {
        void refresh();
    }, []);
    useEffect(() => {
        const handler = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'n') {
                event.preventDefault();
                setForm(emptyForm());
            }
            if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
                event.preventDefault();
                document.getElementById('vault-search')?.focus();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    const visible = filteredEntries(snapshot.entries, section, search);
    const selected = snapshot.entries.find((entry) => entry.id === selectedId) ?? visible[0];
    const title =
        section === 'generator' ? 'Password Generator' : (nav.find((item) => item.id === section)?.label ?? 'Explore');
    return (
        <>
            <Head title="Vault Desk" />
            <div className="vault-app">
                <aside className="vault-sidebar">
                    <div className="vault-brand">
                        <span>⌘</span>
                        <strong>
                            Vault Desk<small>Private by design</small>
                        </strong>
                    </div>
                    <button className="new-entry" onClick={() => setForm(emptyForm())}>
                        ＋ New Entry <kbd>Ctrl N</kbd>
                    </button>
                    <nav>
                        {nav.map((item) => (
                            <button
                                key={item.id}
                                className={section === item.id ? 'active' : ''}
                                onClick={() => {
                                    setSection(item.id);
                                    setSelectedId(null);
                                }}
                            >
                                <i>{item.icon}</i>
                                {item.label}
                                {item.id === 'trash' &&
                                    snapshot.entries.filter((entry) => entry.deletedAt).length > 0 && (
                                        <em>{snapshot.entries.filter((entry) => entry.deletedAt).length}</em>
                                    )}
                            </button>
                        ))}
                    </nav>
                    <div className="nav-rule" />
                    <p className="side-label">Tools</p>
                    <nav className="mt-0">
                        <button
                            className={section === 'generator' ? 'active' : ''}
                            onClick={() => setSection('generator')}
                        >
                            <i>✧</i>Password Generator
                        </button>
                    </nav>
                    <div className="side-bottom">
                        <button className="appearance-trigger" onClick={() => setShowSettings(!showSettings)}>
                            <i>◐</i>Appearance <span>⌄</span>
                        </button>
                        {showSettings && (
                            <div className="appearance-menu">
                                {(['system', 'light', 'dark'] as Appearance[]).map((item) => (
                                    <button
                                        className={appearance === item ? 'chosen' : ''}
                                        key={item}
                                        onClick={() => {
                                            setAppearance(item);
                                            setShowSettings(false);
                                        }}
                                    >
                                        {item[0].toUpperCase() + item.slice(1)} {appearance === item && '✓'}
                                    </button>
                                ))}
                            </div>
                        )}
                        {showBackupActions && (
                            <>
                                <button
                                    className="appearance-trigger"
                                    onClick={() => setNotice('Encrypted backup export is planned for a later release.')}
                                >
                                    <i>⇩</i>Export backup
                                </button>
                                <button
                                    className="appearance-trigger"
                                    onClick={() => setNotice('Encrypted backup import is planned for a later release.')}
                                >
                                    <i>⇧</i>Import backup
                                </button>
                            </>
                        )}
                        <div className="vault-profile">
                            <span>{(account?.name ?? 'V').slice(0, 1).toUpperCase()}</span>
                            <div>
                                <strong>{account?.name ?? 'Vault Desk'}</strong>
                                <small>{account?.email ?? 'Encrypted account vault'}</small>
                            </div>
                            <Form action="/logout" method="post">
                                <button type="submit" aria-label="Log out" title="Log Out">
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                        <polyline points="16 17 21 12 16 7" />
                                        <line x1="21" y1="12" x2="9" y2="12" />
                                    </svg>
                                </button>
                            </Form>
                        </div>
                    </div>
                </aside>
                <main className="vault-main">
                    <header className="vault-header">
                        <div>
                            {/* <p className="overline">Offline-ready website</p> */}
                            <h1>{title}</h1>
                        </div>
                        <div className="header-actions">
                            <button
                                className="search-button"
                                onClick={() => document.getElementById('vault-search')?.focus()}
                            >
                                ⌕ <span>Search</span>
                                <kbd>/</kbd>
                            </button>
                        </div>
                    </header>
                    {notice && <div className="notice">{notice}</div>}
                    {error && (
                        <div className="error-banner">
                            {error}
                            <button onClick={() => setError('')}>×</button>
                        </div>
                    )}
                    {section === 'generator' ? (
                        <Generator onUse={(password) => setForm({ ...emptyForm(), password })} onNotice={setNotice} />
                    ) : (
                        <>
                            <div className="vault-toolbar">
                                <div className="search-field">
                                    <span>⌕</span>
                                    <input
                                        id="vault-search"
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        placeholder="Search titles, usernames, URLs, tags"
                                    />
                                    <kbd>/</kbd>
                                </div>
                                <button
                                    className={view === 'list' ? 'view-active' : ''}
                                    onClick={() => setView('list')}
                                >
                                    ☷
                                </button>
                                <button
                                    className={view === 'grid' ? 'view-active' : ''}
                                    onClick={() => setView('grid')}
                                >
                                    ⊞
                                </button>
                            </div>
                            <div className="vault-body">
                                <section className="entry-area">
                                    {section === 'explore' && (
                                        <ExploreTree
                                            folders={snapshot.folders}
                                            entries={snapshot.entries}
                                            onCreate={async () => {
                                                const name = window.prompt('Folder name');
                                                if (name) {
                                                    await vault.saveFolder({ name });
                                                    void refresh();
                                                }
                                            }}
                                            onDelete={async (id) => {
                                                try {
                                                    await vault.deleteFolder(id);
                                                    await refresh();
                                                    setNotice('Folder removed. Entries remain in your vault.');
                                                } catch (caught) {
                                                    setError(
                                                        caught instanceof Error
                                                            ? caught.message
                                                            : 'Unable to remove folder.',
                                                    );
                                                }
                                            }}
                                        />
                                    )}
                                    {section !== 'explore' && (
                                        <div className="entry-heading">
                                            <div>
                                                <p className="overline">
                                                    {section === 'trash'
                                                        ? 'Recoverable for 30 days'
                                                        : 'Your private collection'}
                                                </p>
                                                <h2>
                                                    {section === 'trash'
                                                        ? 'Trash'
                                                        : section === 'favourites'
                                                          ? 'Favourites'
                                                          : 'All entries'}
                                                </h2>
                                            </div>
                                            <span>
                                                {visible.length} {visible.length === 1 ? 'entry' : 'entries'}
                                            </span>
                                        </div>
                                    )}
                                    {visible.length === 0 ? (
                                        <Empty section={section} onNew={() => setForm(emptyForm())} />
                                    ) : (
                                        <div className={view === 'grid' ? 'entry-list grid-view' : 'entry-list'}>
                                            {visible.map((entry) => (
                                                <EntryCard
                                                    key={entry.id}
                                                    entry={entry}
                                                    selected={selected?.id === entry.id}
                                                    onClick={() => setSelectedId(entry.id)}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </section>
                                {selected && (
                                    <Detail
                                        entry={selected}
                                        inTrash={section === 'trash'}
                                        onEdit={() =>
                                            setForm({
                                                ...selected,
                                                tags: Array.isArray(selected.tags) ? selected.tags : [],
                                                tagsText: Array.isArray(selected.tags) ? selected.tags.join(', ') : '',
                                            })
                                        }
                                        onRefresh={refresh}
                                        onNotice={setNotice}
                                        onGenerator={() => setSection('generator')}
                                    />
                                )}
                            </div>
                        </>
                    )}
                </main>
                {form && (
                    <EntryModal
                        initial={form}
                        folders={snapshot.folders}
                        onClose={() => setForm(null)}
                        onSaved={() => {
                            setForm(null);
                            void refresh();
                            setNotice('Entry saved to your encrypted account vault.');
                        }}
                    />
                )}
            </div>
        </>
    );
}

/* Legacy unlock screen retained only in source history; login now opens the dashboard.
function AuthScreen({ state, onDone }: { state: VaultState; onDone: () => Promise<void> }) {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const create = false;
    return (
        <main className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">⌘</div>
                <p className="overline">Vault Desk · encrypted account vault</p>
                <h1>{create ? 'A quiet place for your secrets.' : 'Welcome back.'}</h1>
                <p className="auth-copy">
                    {create
                        ? 'Create a master password to protect your encrypted account vault.'
                        : 'Unlock your encrypted vault to continue.'}
                </p>
                <form
                    onSubmit={async (event) => {
                        event.preventDefault();
                        setError('');
                        if (create && password !== confirm) return setError('Passwords do not match.');
                        setBusy(true);
                        try {
                            if (create) return;
                            await onDone();
                        } catch (caught) {
                            setError(caught instanceof Error ? caught.message : 'Unable to unlock the vault.');
                        } finally {
                            setBusy(false);
                        }
                    }}
                >
                    <label>
                        Master password
                        <input
                            autoFocus
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            minLength={12}
                            required
                            placeholder="At least 12 characters"
                        />
                    </label>
                    {create && (
                        <label>
                            Confirm master password
                            <input
                                type="password"
                                value={confirm}
                                onChange={(event) => setConfirm(event.target.value)}
                                minLength={12}
                                required
                                placeholder="Repeat your password"
                            />
                        </label>
                    )}
                    {error && <p className="form-error">{error}</p>}
                    <button className="primary-button" disabled={busy}>
                        {busy ? 'Working…' : create ? 'Create vault' : 'Unlock vault'}
                    </button>
                </form>
                {create && (
                    <p className="security-note">
                        Your master password cannot be recovered. It is never sent to the server. The browser encrypts
                        vault content before it is sent to the server.
                    </p>
                )}
            </div>
        </main>
    );
}

*/
function EntryCard({ entry, selected, onClick }: { entry: Entry; selected: boolean; onClick: () => void }) {
    const title = entry.title || 'Untitled entry';
    return (
        <button className={selected ? 'entry-card selected' : 'entry-card'} onClick={onClick}>
            <span className="entry-favicon">{title.slice(0, 1).toUpperCase()}</span>
            <span className="entry-card-text">
                <strong>{title}</strong>
                <small>
                    {entry.readable === false
                        ? 'Legacy record — recovery required'
                        : entry.username || entry.url || 'No username'}
                </small>
            </span>
            {entry.favourite && <span className="star">★</span>}
        </button>
    );
}
function Detail({
    entry,
    inTrash,
    onEdit,
    onRefresh,
    onNotice,
    onGenerator,
}: {
    entry: Entry;
    inTrash: boolean;
    onEdit: () => void;
    onRefresh: () => void;
    onNotice: (message: string) => void;
    onGenerator: () => void;
}) {
    const [revealed, setRevealed] = useState(false);
    const title = entry.title || 'Untitled entry';
    const copy = async (value: string, label: string) => {
        try {
            await navigator.clipboard.writeText(value);
            onNotice(`${label} copied. The browser clipboard may retain it.`);
            setTimeout(() => {
                navigator.clipboard
                    .readText()
                    .then((current) => {
                        if (current === value) return navigator.clipboard.writeText('');
                        return undefined;
                    })
                    .catch(() => {});
            }, 30_000);
        } catch {
            onNotice('Clipboard permission was denied by the browser.');
        }
    };
    if (entry.readable === false) {
        return (
            <aside className="detail-panel">
                <div className="detail-top">
                    <span className="large-favicon">?</span>
                </div>
                <h2>{title}</h2>
                <div className="error-banner">
                    <strong>Unreadable legacy entry</strong>
                    <p>{entry.error ?? 'This record uses an older encryption format and was preserved.'}</p>
                    <p>Do not delete it until the original recovery method has been completed.</p>
                </div>
            </aside>
        );
    }
    return (
        <aside className="detail-panel">
            <div className="detail-top">
                <span className="large-favicon">{title.slice(0, 1).toUpperCase()}</span>
                <button onClick={onEdit}>Edit</button>
            </div>
            <h2>{title}</h2>
            {entry.url && (
                <a href={safeUrl(entry.url)} target="_blank" rel="noreferrer">
                    {entry.url} ↗
                </a>
            )}
            <div className="detail-fields">
                <SecretField label="Username" value={entry.username} onCopy={() => copy(entry.username, 'Username')} />
                <SecretField
                    label="Password"
                    value={entry.password}
                    hidden={!revealed}
                    onCopy={() => copy(entry.password, 'Password')}
                    onToggle={() => setRevealed(!revealed)}
                />
                <button className="generator-link" onClick={onGenerator}>
                    ✧ Generate a new password
                </button>
                {entry.notes && (
                    <div className="notes">
                        <label>Notes</label>
                        <p>{entry.notes}</p>
                    </div>
                )}
            </div>
            <div className="detail-footer">
                {inTrash ? (
                    <>
                        <button
                            onClick={async () => {
                                try {
                                    await vault.restore(entry.id);
                                    onRefresh();
                                    onNotice('Entry restored.');
                                } catch (caught) {
                                    onNotice(caught instanceof Error ? caught.message : 'Unable to restore entry.');
                                }
                            }}
                        >
                            Restore
                        </button>
                        <button
                            onClick={async () => {
                                if (window.confirm(`Permanently delete “${entry.title}”? This cannot be restored.`)) {
                                    try {
                                        await vault.permanentlyDelete(entry.id);
                                        onRefresh();
                                        onNotice('Entry permanently deleted.');
                                    } catch (caught) {
                                        onNotice(caught instanceof Error ? caught.message : 'Unable to delete entry.');
                                    }
                                }
                            }}
                        >
                            Permanent Delete
                        </button>
                    </>
                ) : (
                    <button
                        onClick={async () => {
                            if (window.confirm(`Move “${entry.title}” to Trash?`)) {
                                try {
                                    await vault.moveToTrash(entry.id);
                                    onRefresh();
                                    onNotice('Entry moved to Trash.');
                                } catch (caught) {
                                    onNotice(
                                        caught instanceof Error ? caught.message : 'Unable to move entry to Trash.',
                                    );
                                }
                            }
                        }}
                    >
                        Move to Trash
                    </button>
                )}
                <button
                    onClick={async () => {
                        try {
                            await vault.saveEntry({ ...entry, favourite: !entry.favourite });
                            onRefresh();
                            onNotice(entry.favourite ? 'Removed from Favourites.' : 'Added to Favourites.');
                        } catch (caught) {
                            onNotice(caught instanceof Error ? caught.message : 'Unable to update favourite.');
                        }
                    }}
                >
                    {' '}
                    {entry.favourite ? '★ Favourited' : '☆ Favourite'}
                </button>
            </div>
        </aside>
    );
}
function SecretField({
    label,
    value,
    hidden,
    onCopy,
    onToggle,
}: {
    label: string;
    value: string;
    hidden?: boolean;
    onCopy: () => void;
    onToggle?: () => void;
}) {
    return (
        <div className="secret-field">
            <label>{label}</label>
            <div>
                <span>{hidden ? '••••••••••••' : value || '—'}</span>
                {onToggle && <button onClick={onToggle}>{hidden ? 'Show' : 'Hide'}</button>}
                <button onClick={onCopy} disabled={!value}>
                    Copy
                </button>
            </div>
        </div>
    );
}
function EntryModal({
    initial,
    folders,
    onClose,
    onSaved,
}: {
    initial: FormState;
    folders: Folder[];
    onClose: () => void;
    onSaved: () => void;
}) {
    const [form, setForm] = useState(initial);
    const [error, setError] = useState('');
    return (
        <div className="modal-backdrop">
            <form
                className="entry-modal"
                onSubmit={async (event) => {
                    event.preventDefault();
                    try {
                        await vault.saveEntry({
                            ...form,
                            tags: (form.tagsText ?? '')
                                .split(',')
                                .map((tag) => tag.trim())
                                .filter(Boolean),
                        });
                        onSaved();
                    } catch (caught) {
                        setError(caught instanceof Error ? caught.message : 'Unable to save entry.');
                    }
                }}
            >
                <div className="modal-header">
                    <div>
                        <p className="overline">Encrypted by the server</p>
                        <h2>{form.id ? 'Edit entry' : 'New entry'}</h2>
                    </div>
                    <button type="button" onClick={onClose}>
                        ×
                    </button>
                </div>
                <label>
                    Title
                    <input
                        autoFocus
                        value={form.title}
                        onChange={(event) => setForm({ ...form, title: event.target.value })}
                        required
                    />
                </label>
                <div className="form-grid">
                    <label>
                        Username
                        <input
                            value={form.username ?? ''}
                            onChange={(event) => setForm({ ...form, username: event.target.value })}
                        />
                    </label>
                    <label>
                        Password
                        <input
                            type="password"
                            value={form.password ?? ''}
                            onChange={(event) => setForm({ ...form, password: event.target.value })}
                        />
                    </label>
                </div>
                <div className="form-grid">
                    <label>
                        URL
                        <input
                            type="url"
                            value={form.url ?? ''}
                            onChange={(event) => setForm({ ...form, url: event.target.value })}
                            placeholder="https://example.com"
                        />
                    </label>
                    <label>
                        Tags
                        <input
                            value={form.tagsText ?? ''}
                            onChange={(event) => setForm({ ...form, tagsText: event.target.value })}
                            placeholder="work, finance"
                        />
                    </label>
                </div>
                <label>
                    Folder
                    <select
                        value={form.folderId ?? ''}
                        onChange={(event) => setForm({ ...form, folderId: event.target.value || null })}
                    >
                        <option value="">All Entries</option>
                        {folders.map((folder) => (
                            <option key={folder.id} value={folder.id}>
                                {folder.name}
                            </option>
                        ))}
                    </select>
                </label>
                <label>
                    Notes
                    <textarea
                        value={form.notes ?? ''}
                        onChange={(event) => setForm({ ...form, notes: event.target.value })}
                        rows={4}
                    />
                </label>
                {error && <p className="form-error">{error}</p>}
                <div className="modal-actions">
                    <button type="button" onClick={onClose}>
                        Cancel
                    </button>
                    <button className="primary-button">Save entry</button>
                </div>
            </form>
        </div>
    );
}
function Generator({ onUse, onNotice }: { onUse: (password: string) => void; onNotice: (message: string) => void }) {
    const [length, setLength] = useState(20);
    const [password, setPassword] = useState('');
    const [options, setOptions] = useState({
        upper: true,
        lower: true,
        numbers: true,
        symbols: true,
        ambiguous: false,
    });
    const generate = async () => {
        try {
            setPassword(await vault.generate(length, options));
        } catch (caught) {
            setPassword(caught instanceof Error ? caught.message : 'Unable to generate password.');
        }
    };
    useEffect(() => {
        void generate();
    }, [length, options.upper, options.lower, options.numbers, options.symbols]);
    return (
        <section className="generator-page">
            <div className="generator-intro">
                <p className="overline">Tools</p>
                <h2>Make something strong.</h2>
                <p>Cryptographically random, generated in your browser.</p>
            </div>
            <div className="generator-card">
                <div className="password-output">
                    <code>{password}</code>
                    <button
                        onClick={async () => {
                            try {
                                await navigator.clipboard.writeText(password);
                                onNotice('Generated password copied. Browser clipboard clearing is best effort.');
                            } catch {
                                onNotice('Clipboard permission was denied by the browser.');
                            }
                        }}
                        disabled={!password || password.startsWith('Unable')}
                    >
                        Copy
                    </button>
                </div>
                <label className="range-label">
                    Length <strong>{length}</strong>
                </label>
                <input
                    type="range"
                    min="8"
                    max="64"
                    value={length}
                    onChange={(event) => setLength(Number(event.target.value))}
                />
                <div className="generator-options">
                    {(
                        [
                            ['upper', 'Uppercase'],
                            ['lower', 'Lowercase'],
                            ['numbers', 'Numbers'],
                            ['symbols', 'Symbols'],
                        ] as const
                    ).map(([key, label]) => (
                        <label key={key}>
                            {label}
                            <input
                                type="checkbox"
                                checked={options[key]}
                                onChange={(event) => setOptions({ ...options, [key]: event.target.checked })}
                            />
                        </label>
                    ))}
                </div>
                <div className="generator-actions">
                    <button className="primary-button" onClick={generate}>
                        ↻ Regenerate
                    </button>
                    <button onClick={() => onUse(password)}>Use in new entry</button>
                </div>
            </div>
        </section>
    );
}
function ExploreTree({
    folders,
    entries,
    onCreate,
    onDelete,
}: {
    folders: Folder[];
    entries: Entry[];
    onCreate: () => void;
    onDelete: (id: string) => void;
}) {
    return (
        <div className="tree">
            <div className="entry-heading">
                <div>
                    <p className="overline">Organize</p>
                    <h2>Explore</h2>
                </div>
                <button onClick={onCreate}>＋ Folder</button>
            </div>
            <button className="tree-row selected">
                ⌂ All Entries <span>{entries.filter((entry) => !entry.deletedAt).length}</span>
            </button>
            {folders.map((folder) => (
                <div className="tree-row" key={folder.id}>
                    ▱ {folder.name}
                    <span>
                        {entries.filter((entry) => entry.folderId === folder.id && !entry.deletedAt).length}
                        <button onClick={() => onDelete(folder.id)} aria-label={`Delete ${folder.name}`}>
                            ×
                        </button>
                    </span>
                </div>
            ))}
        </div>
    );
}
function Empty({ section, onNew }: { section: Section; onNew: () => void }) {
    return (
        <div className="empty-state">
            <div>▤</div>
            <h3>{section === 'trash' ? 'Trash is empty' : 'Your vault is ready'}</h3>
            <p>
                {section === 'trash'
                    ? 'Deleted entries will be recoverable here for 30 days.'
                    : 'Add your first entry to start building your private collection.'}
            </p>
            {section !== 'trash' && <button onClick={onNew}>＋ New Entry</button>}
        </div>
    );
}
function filteredEntries(entries: Entry[], section: Section, search: string) {
    const query = search.toLowerCase();
    return entries
        .filter((entry) =>
            section === 'trash'
                ? Boolean(entry.deletedAt)
                : !entry.deletedAt && (section !== 'favourites' || entry.favourite),
        )
        .filter((entry) =>
            [entry.title, entry.username, entry.url, ...(Array.isArray(entry.tags) ? entry.tags : [])]
                .join(' ')
                .toLowerCase()
                .includes(query),
        );
}
function emptyForm(): FormState {
    return {
        title: '',
        username: '',
        password: '',
        url: '',
        notes: '',
        tags: [],
        tagsText: '',
        folderId: null,
        favourite: false,
    };
}
function safeUrl(url: string) {
    try {
        const parsed = new URL(url);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '#';
    } catch {
        return '#';
    }
}
