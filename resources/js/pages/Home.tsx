import { Head, Link } from '@inertiajs/react';

export default function Home({ authenticated = false }: { authenticated?: boolean }) {
    const vaultHref = authenticated ? '/dashboard' : '/login';
    const vaultLabel = authenticated ? 'Open vault' : 'Sign in';

    return (
        <>
            <Head title="Vault Desk - your passwords, right where you need them" />
            <main className="home-page">
                <nav className="home-nav" aria-label="Primary navigation">
                    <Link href="/" className="home-brand">
                        <span className="home-brand-mark" aria-hidden="true">
                            ⌘
                        </span>
                        Vault Desk
                    </Link>
                    <div className="home-nav-links">
                        <a href="#features">Features</a>
                        <a href="#security">Security</a>
                    </div>
                    <div className="home-nav-actions">
                        <Link href={vaultHref} className="home-sign-in">
                            {vaultLabel}
                        </Link>
                        {!authenticated && (
                            <Link href="/register" className="home-button home-button-small">
                                Create account
                            </Link>
                        )}
                    </div>
                </nav>

                <section className="home-hero">
                    <div className="home-hero-copy">
                        <p className="home-eyebrow">A calmer place for your logins</p>
                        <h1>Your passwords, right where you need them.</h1>
                        <p className="home-lede">
                            Save and organize your logins in one encrypted vault. Sign in from another browser to pick
                            up where you left off.
                        </p>
                        <div className="home-actions">
                            <Link href={authenticated ? '/dashboard' : '/register'} className="home-button">
                                {authenticated ? 'Open your vault' : 'Create your vault'}{' '}
                                <span aria-hidden="true">→</span>
                            </Link>
                            <a href="#workflow" className="home-secondary-button">
                                See how it works
                            </a>
                        </div>
                    </div>
                    <VaultPreview />
                </section>

                <section className="home-section home-workflow" id="workflow">
                    <div className="home-section-heading">
                        <p className="home-eyebrow">From sign-in to saved login</p>
                        <h2>Useful from the first entry.</h2>
                    </div>
                    <div className="home-step-grid">
                        <Step
                            number="01"
                            title="Create your account"
                            copy="Use one account to reach the same vault from every browser."
                        />
                        <Step
                            number="02"
                            title="Save a login"
                            copy="Add the title, credentials, notes, tags, and folder that make it findable."
                        />
                        <Step
                            number="03"
                            title="Find it again"
                            copy="Search, favourite, copy, edit, or recover entries without leaving your workspace."
                        />
                    </div>
                </section>

                <section className="home-section" id="features">
                    <div className="home-section-heading">
                        <p className="home-eyebrow">The workspace</p>
                        <h2>Small details that make a vault feel yours.</h2>
                    </div>
                    <div className="home-feature-grid">
                        <FeatureCard
                            className="feature-wide"
                            title="Search without the noise"
                            copy="Search titles, usernames, URLs, and tags while passwords stay out of results."
                        >
                            <div className="home-search-demo">
                                ⌕ Search Northstar, work, or example.com <kbd>/</kbd>
                            </div>
                            <div className="home-result-row">
                                <b>N</b>
                                <span>
                                    Northstar Mail<small>hello@example.test · work</small>
                                </span>
                                <i>★</i>
                            </div>
                            <div className="home-result-row">
                                <b>F</b>
                                <span>
                                    Fieldnote<small>notes@example.test · personal</small>
                                </span>
                                <i>☆</i>
                            </div>
                        </FeatureCard>
                        <FeatureCard
                            title="Generate a stronger password"
                            copy="Choose the length and character sets, then copy or insert the result when you need it."
                        >
                            <div className="home-generator-demo">
                                <span>r4v3n-••••-m0on</span>
                                <button type="button">Regenerate</button>
                            </div>
                        </FeatureCard>
                        <FeatureCard
                            title="Folders, tags, favourites"
                            copy="Keep your collection organized without turning the sidebar into a filing cabinet."
                        >
                            <div className="home-pills">
                                <span>Work</span>
                                <span>Personal</span>
                                <span>★ Favourites</span>
                            </div>
                        </FeatureCard>
                        <FeatureCard
                            title="A recoverable Trash"
                            copy="Deleted entries remain restorable for 30 days before permanent removal from the active vault."
                        >
                            <div className="home-trash-demo">
                                <b>Studio Workspace</b>
                                <span>Restore · 29 days left</span>
                            </div>
                        </FeatureCard>
                    </div>
                </section>

                <section className="home-security" id="security">
                    <div>
                        <p className="home-eyebrow">Plain-language security</p>
                        <h2>Your account gets you in. The server keeps the vault encrypted at rest.</h2>
                    </div>
                    <div className="home-security-copy">
                        <p>
                            Vault Desk uses your authenticated account session to access records you own. Sensitive
                            vault fields are encrypted with the application key before they are stored in the database.
                        </p>
                        <p>
                            Resetting your account password does not delete the vault. Browser storage is not the source
                            of truth, so clearing site data does not remove database-backed entries.
                        </p>
                    </div>
                </section>

                <section className="home-faq">
                    <p className="home-eyebrow">Questions, answered</p>
                    <details>
                        <summary>Can I sign in from another browser?</summary>
                        <p>Yes. Sign in with the same account and the server-backed vault loads your entries.</p>
                    </details>
                    <details>
                        <summary>What happens if I clear browser data?</summary>
                        <p>
                            Theme preferences are cleared, but your vault records remain in the database and load after
                            you sign in again.
                        </p>
                    </details>
                    <details>
                        <summary>What if I reset my account password?</summary>
                        <p>
                            The account password changes independently. It does not reset or delete your vault entries.
                        </p>
                    </details>
                    <details>
                        <summary>How long can I restore a deleted entry?</summary>
                        <p>
                            Before the 30-day deadline. At the deadline, the server rejects restoration and the record
                            can be purged.
                        </p>
                    </details>
                </section>

                <footer className="home-footer">
                    <span>Vault Desk</span>
                    <span>Database-backed password management.</span>
                    <Link href={vaultHref}>{vaultLabel} →</Link>
                </footer>
            </main>
        </>
    );
}

function VaultPreview() {
    return (
        <div className="home-showcase" aria-label="Vault Desk product preview">
            <div className="home-showcase-window">
                <div className="home-window-bar">
                    <span />
                    <span />
                    <span />
                    <small>Vault Desk preview</small>
                </div>
                <div className="home-window-body">
                    <aside className="home-preview-sidebar">
                        <b>Vault Desk</b>
                        <span className="active">All Entries</span>
                        <span>Favourites</span>
                        <span>Trash</span>
                        <span>Tools</span>
                    </aside>
                    <div className="home-preview-content">
                        <p>
                            ALL ENTRIES <em>3 entries</em>
                        </p>
                        <h3>Your essentials</h3>
                        <PreviewEntry mark="N" title="Northstar Mail" detail="hello@example.test" favourite />
                        <PreviewEntry mark="F" title="Fieldnote" detail="notes@example.test" />
                        <PreviewEntry mark="S" title="Studio Workspace" detail="team@example.test" favourite />
                        <div className="home-preview-detail">
                            <small>SELECTED ENTRY</small>
                            <b>Northstar Mail</b>
                            <span>
                                •••••••••••••••• <button type="button">Copy</button>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function PreviewEntry({
    mark,
    title,
    detail,
    favourite = false,
}: {
    mark: string;
    title: string;
    detail: string;
    favourite?: boolean;
}) {
    return (
        <div className="home-preview-entry">
            <b>{mark}</b>
            <span>
                {title}
                <small>{detail}</small>
            </span>
            <i>{favourite ? '★' : '☆'}</i>
        </div>
    );
}

function Step({ number, title, copy }: { number: string; title: string; copy: string }) {
    return (
        <article className="home-step">
            <span>{number}</span>
            <h3>{title}</h3>
            <p>{copy}</p>
        </article>
    );
}

function FeatureCard({
    title,
    copy,
    children,
    className = '',
}: {
    title: string;
    copy: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <article className={`home-feature-card ${className}`}>
            <div>
                <h3>{title}</h3>
                <p>{copy}</p>
            </div>
            <div className="home-feature-preview">{children}</div>
        </article>
    );
}
