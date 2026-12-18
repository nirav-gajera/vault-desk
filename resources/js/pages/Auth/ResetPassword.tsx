import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    const [show, setShow] = useState(false);
    return (
        <>
            <Head title="Reset password - Vault Desk" />
            <main className="auth-shell">
                <section className="auth-form-pane">
                    <Link href="/" className="auth-brand">
                        <span>⌘</span> Vault Desk
                    </Link>
                    <div className="auth-form-wrap">
                        <p className="auth-kicker">Account recovery</p>
                        <h1>Choose a new password</h1>
                        <p className="auth-intro">
                            Your vault entries remain stored and encrypted while the account password changes.
                        </p>
                        <Form action="/reset-password" method="post" className="auth-form">
                            {({ errors, processing }) => (
                                <>
                                    <input type="hidden" name="token" value={token} />
                                    <label>
                                        Email address
                                        <input
                                            name="email"
                                            type="email"
                                            value={email}
                                            readOnly
                                            autoComplete="username"
                                        />
                                        {errors.email && <small className="auth-field-error">{errors.email}</small>}
                                    </label>
                                    <label>
                                        New account password
                                        <span className="auth-password-input">
                                            <input
                                                name="password"
                                                type={show ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                required
                                            />
                                            <button type="button" onClick={() => setShow(!show)}>
                                                {show ? 'Hide' : 'Show'}
                                            </button>
                                        </span>
                                        {errors.password && (
                                            <small className="auth-field-error">{errors.password}</small>
                                        )}
                                    </label>
                                    <label>
                                        Confirm new password
                                        <input
                                            name="password_confirmation"
                                            type={show ? 'text' : 'password'}
                                            autoComplete="new-password"
                                            required
                                        />
                                    </label>
                                    <button className="home-button auth-submit" disabled={processing}>
                                        {processing ? 'Saving...' : 'Reset password'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </section>
                <aside className="auth-preview" aria-hidden="true">
                    <div className="auth-preview-inner">
                        <span className="auth-preview-mark">⌘</span>
                        <p className="auth-kicker">Vault Desk</p>
                        <h2>Back to the vault, with the same entries.</h2>
                    </div>
                </aside>
            </main>
        </>
    );
}
