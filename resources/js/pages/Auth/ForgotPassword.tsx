import { Form, Head, Link } from '@inertiajs/react';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Forgot password - Vault Desk" />
            <main className="auth-shell">
                <section className="auth-form-pane">
                    <Link href="/" className="auth-brand">
                        <span>⌘</span> Vault Desk
                    </Link>
                    <div className="auth-form-wrap">
                        <p className="auth-kicker">Account recovery</p>
                        <h1>Reset your account password</h1>
                        <p className="auth-intro">We will send a time-limited reset link if the account exists.</p>
                        <Form action="/forgot-password" method="post" className="auth-form">
                            {({ errors, processing }) => (
                                <>
                                    <label>
                                        Email address
                                        <input name="email" type="email" autoComplete="email" required />
                                        {errors.email && <small className="auth-field-error">{errors.email}</small>}
                                    </label>
                                    {status && <p className="auth-status">{status}</p>}
                                    <button className="home-button auth-submit" disabled={processing}>
                                        {processing ? 'Sending...' : 'Email reset link'}
                                    </button>
                                    <p className="auth-switch">
                                        <Link href="/login">Back to sign in</Link>
                                    </p>
                                </>
                            )}
                        </Form>
                    </div>
                </section>
                <aside className="auth-preview" aria-hidden="true">
                    <div className="auth-preview-inner">
                        <span className="auth-preview-mark">⌘</span>
                        <p className="auth-kicker">A clear boundary</p>
                        <h2>Your account password is not your vault data.</h2>
                        <p>Resetting the account password does not delete database-backed vault entries.</p>
                    </div>
                </aside>
            </main>
        </>
    );
}
