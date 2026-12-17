import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    return (
        <>
            <Head title="Sign in - Vault Desk" />
            <main className="auth-shell">
                <section className="auth-form-pane">
                    <Link href="/" className="auth-brand">
                        <span>⌘</span> Vault Desk
                    </Link>
                    <div className="auth-form-wrap">
                        <p className="auth-kicker">Welcome back</p>
                        <h1>Sign in to Vault Desk</h1>
                        <p className="auth-intro">Access your saved logins and folders.</p>
                        <Form action="/login" method="post" className="auth-form">
                            {({ errors, processing }) => (
                                <>
                                    <label>
                                        Email address
                                        <input
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            aria-describedby={errors.email ? 'login-email-error' : undefined}
                                        />
                                        {errors.email && (
                                            <small id="login-email-error" className="auth-field-error">
                                                {errors.email}
                                            </small>
                                        )}
                                    </label>
                                    <label>
                                        <span className="auth-label-row">
                                            Password <Link href="/forgot-password">Forgot password?</Link>
                                        </span>
                                        <span className="auth-password-input">
                                            <input
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="current-password"
                                                required
                                                aria-describedby={errors.password ? 'login-password-error' : undefined}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showPassword ? 'Hide' : 'Show'}
                                            </button>
                                        </span>
                                        {errors.password && (
                                            <small id="login-password-error" className="auth-field-error">
                                                {errors.password}
                                            </small>
                                        )}
                                    </label>
                                    <button className="home-button auth-submit" disabled={processing}>
                                        {processing ? 'Signing in...' : 'Sign in'}
                                    </button>
                                    <p className="auth-switch">
                                        New to Vault Desk? <Link href="/register">Create an account</Link>
                                    </p>
                                </>
                            )}
                        </Form>
                    </div>
                </section>
                <AuthPreview
                    title="Your vault, ready when you are."
                    copy="One account opens the same database-backed vault from another browser."
                />
            </main>
        </>
    );
}

function AuthPreview({ title, copy }: { title: string; copy: string }) {
    return (
        <aside className="auth-preview" aria-hidden="true">
            <div className="auth-preview-inner">
                <span className="auth-preview-mark">⌘</span>
                <p className="auth-kicker">Vault Desk</p>
                <h2>{title}</h2>
                <p>{copy}</p>
                <div className="auth-preview-card">
                    <small>RECENT ENTRY</small>
                    <b>Northstar Mail</b>
                    <span>hello@example.test</span>
                    <i>••••••••••••••</i>
                </div>
                <div className="auth-preview-card">
                    <small>FAVOURITE</small>
                    <b>Studio Workspace</b>
                    <span>team@example.test</span>
                    <i>••••••••••••••</i>
                </div>
            </div>
        </aside>
    );
}
