
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { supabase } from '../services/supabase'
import './Auth.css'

export default function SignUpPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSignUp(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (password.length < 8) {
            setError('Password must contain at least 8 characters.')
            return
        }

        if (password !== confirmPassword) {
            setError('Your passwords do not match.')
            return
        }

        setLoading(true)

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
            })

            if (error) {
                setError(error.message)
                return
            }

            if (data.session) {
                window.location.href = '/dashboard'
            } else {
                setSuccess(
                    'Your account has been created. Please check your email for a confirmation link.'
                )
            }
        } catch {
            setError('Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="auth-page">
            <div className="auth-card">
                <Link to="/" className="auth-brand">
                    <span className="brand-symbol">
                        <ShieldCheck size={21} />
                    </span>
                    oblivio
                </Link>

                <div className="auth-heading">
                    <span>START YOUR DIGITAL JOURNEY</span>
                    <h1>Discover Oblivio.</h1>
                    <p>Create your account and bring your digital commitments
                        into one intelligent space.</p>
                </div>

                <form onSubmit={handleSignUp} className="auth-form">
                    <label htmlFor="signup-email">Email address</label>
                    <input
                        id="signup-email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="signup-password">Password</label>
                    <input
                        id="signup-password"
                        type="password"
                        placeholder="At least 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />

                    <label htmlFor="confirm-password">Confirm password</label>
                    <input
                        id="confirm-password"
                        type="password"
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                    />

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p className="auth-success" role="status">
                            {success}
                        </p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create account'}
                        {!loading && <ArrowRight size={17} />}
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/signin">Sign in</Link>
                </p>

                <Link to="/" className="auth-back">
                    Back to Oblivio
                </Link>
            </div>
        </main>
    )
}
