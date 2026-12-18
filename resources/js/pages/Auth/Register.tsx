import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);
    return (
        <>
            <Head title="Create account - Vault Desk" />
            <main className="auth-shell">
                <section className="auth-form-pane">
                    <Link href="/" className="auth-brand">
                        <span>⌘</span> Vault Desk
                    </Link>
                    <div className="auth-form-wrap">
                        <p className="auth-kicker">Start with one account</p>
                        <h1>Create your Vault Desk account</h1>
                        <p className="auth-intro">Save your first login once your account is ready.</p>
                        <Form action="/register" method="post" className="auth-form">
                            {({ errors, processing }) => (
                                <>
                                    <label>
                                        Name
                                        <input name="name" autoComplete="name" required />
                                        {errors.name && <small className="auth-field-error">{errors.name}</small>}
                                    </label>
                                    <label>
                                        Email address
                                        <input name="email" type="email" autoComplete="email" required />
                                        {errors.email && <small className="auth-field-error">{errors.email}</small>}
                                    </label>
                                    <label>
                                        Account password
                                        <span className="auth-password-input">
                                            <input
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                required
                                            />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)}>
                                                {showPassword ? 'Hide' : 'Show'}
                                            </button>
                                        </span>
                                        {errors.password && (
                                            <small className="auth-field-error">{errors.password}</small>
                                        )}
                                    </label>
                                    <label>
                                        Confirm account password
                                        <span className="auth-password-input">
                                            <input
                                                name="password_confirmation"
                                                type={showConfirmation ? 'text' : 'password'}
                                                autoComplete="new-password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmation(!showConfirmation)}
                                            >
                                                {showConfirmation ? 'Hide' : 'Show'}
                                            </button>
                                        </span>
                                        <small className="field-hint">
                                            Your account password is separate from the server encryption key.
                                        </small>
                                    </label>
                                    <button className="home-button auth-submit" disabled={processing}>
                                        {processing ? 'Creating account...' : 'Create account'}
                                    </button>
                                    <p className="auth-switch">
                                        Already have an account? <Link href="/login">Sign in</Link>
                                    </p>
                                </>
                            )}
                        </Form>
                    </div>
                </section>
                <aside className="auth-preview" aria-hidden="true">
                    <div className="auth-preview-inner">
                        <span className="auth-preview-mark">⌘</span>
                        <p className="auth-kicker">Your first entry</p>
                        <h2>Organized before it gets overwhelming.</h2>
                        <p>Folders, tags, favourites, and a generator designed for everyday use.</p>
                        <div className="auth-preview-card">
                            <small>NEW ENTRY</small>
                            <b>Studio Workspace</b>
                            <span>team@example.test</span>
                            <i>••••••••••••••</i>
                        </div>
                    </div>
                </aside>
            </main>
        </>
    );
}
