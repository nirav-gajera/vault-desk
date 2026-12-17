import { Form } from '@inertiajs/react';

export default function VerifyEmail({ email }: { email?: string }) {
    return (
        <main className="auth-page">
            <section className="auth-card">
                <p className="eyebrow">One last step</p>
                <h1>Verify your email</h1>
                <p className="muted">We sent a verification link to {email ?? 'your email address'}.</p>
                <Form action="/verify-email" method="post">
                    <button className="primary-button">Send another link</button>
                </Form>
            </section>
        </main>
    );
}
