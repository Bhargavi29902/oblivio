import './Auth.css'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { supabase } from '../services/supabase'

export default function SignInPage() {
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (error) {
                setError(error.message)
                return
            }

            navigate('/dashboard')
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
                    <span>YOUR DIGITAL LIFE, IN CONTROL</span>
                    <h1>Welcome back.</h1>
                    <p>Sign in to access your digital intelligence.</p>
                </div>

                <form onSubmit={handleSignIn} className="auth-form">
                    <label htmlFor="email">Email address</label>
                    <input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign in'}
                        {!loading && <ArrowRight size={17} />}
                    </button>
                </form>

                <p className="auth-switch">
                    Don't have an account? <Link to="/signup">Create one</Link>
                </p>

                <Link to="/" className="auth-back">
                    Back to Oblivio
                </Link>
            </div>
        </main>
    )
}
