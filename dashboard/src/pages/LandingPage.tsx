import './LandingPage.css'
import { motion } from 'motion/react'
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import DigitalCore from '../components/landing/DigitalCore'

export default function LandingPage() {
    const navigate = useNavigate()

    return (
        <main className="landing-page">
            <nav className="landing-nav">
                <a className="landing-brand" href="/">
                    <span className="brand-symbol">
                        <ShieldCheck size={21} />
                    </span>
                    <span>oblivio</span>
                </a>

                <div className="landing-nav-links">
                    <a href="#features">Features</a>
                    <a href="#how-it-works">How it works</a>
                    <a href="#about">About</a>
                </div>

                <div className="landing-nav-actions">
                    <button
                        className="nav-signin"
                        onClick={() => navigate('/signin')}
                    >
                        Sign in
                    </button>

                    <button
                        className="nav-get-started"
                        onClick={() => navigate('/signup')}
                    >
                        Get started <ArrowRight size={16} />
                    </button>
                </div>
            </nav>

            <section className="landing-hero">
                <motion.div
                    className="hero-content"
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="hero-eyebrow">
                        <Sparkles size={15} />
                        <span>YOUR PERSONAL DIGITAL INTELLIGENCE</span>
                    </div>

                    <h1>
                        Your digital life.
                        <br />
                        <span>Nothing overlooked.</span>
                    </h1>

                    <p className="hero-description">
                        The internet is full of commitments you never meant to forget.
                        Oblivio helps you uncover, understand and keep track of them —
                        all in one intelligent space.
                    </p>

                    <div className="hero-actions">
                        <button
                            className="hero-primary"
                            onClick={() => navigate('/signup')}
                        >
                            Discover Oblivio <ArrowRight size={18} />
                        </button>

                        <button
                            className="hero-secondary"
                            onClick={() => {
                                document
                                    .getElementById('features')
                                    ?.scrollIntoView({ behavior: 'smooth' })
                            }}
                        >
                            Explore features
                        </button>
                    </div>

                    <div className="hero-trust">
                        <ShieldCheck size={16} />
                        <span>Your digital commitments, organised in one place.</span>
                    </div>
                </motion.div>

                <motion.div
                    className="hero-visual"
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.1, delay: 0.2 }}
                >
                    <DigitalCore />

                    <div className="core-label core-label-top">
                        <span className="core-label-dot" />
                        INTELLIGENCE ACTIVE
                    </div>

                    <div className="core-label core-label-bottom">
                        <span>OBLIVIO</span>
                        <span>01 / DIGITAL AWARENESS</span>
                    </div>
                </motion.div>
            </section>

            <section className="landing-intro" id="about">
                <p>THE INTERNET NEVER STOPS.</p>
                <h2>
                    Your awareness
                    <br />
                    shouldn't stop either.
                </h2>
                <span>
                    From subscriptions to cancellation terms, important details can
                    hide in the pages you read and the services you use.
                </span>
            </section>

            <section className="landing-features" id="features">
                <div className="section-heading">
                    <span>THE OBLIVIO ECOSYSTEM</span>
                    <h2>One space. More clarity.</h2>
                    <p>
                        A connected system designed to help you understand your
                        digital commitments.
                    </p>
                </div>

                <div className="feature-grid">
                    <article className="feature-card">
                        <span className="feature-number">01</span>
                        <h3>Digital Vault</h3>
                        <p>
                            Keep discovered subscriptions, policies and important
                            commitments organised in one place.
                        </p>
                    </article>

                    <article className="feature-card">
                        <span className="feature-number">02</span>
                        <h3>Intelligence</h3>
                        <p>
                            Analyse webpage information to identify important terms
                            and supporting evidence.
                        </p>
                    </article>

                    <article className="feature-card">
                        <span className="feature-number">03</span>
                        <h3>AI Assistant</h3>
                        <p>
                            Ask questions about discovered commitments and get
                            clearer explanations.
                        </p>
                    </article>

                    <article className="feature-card">
                        <span className="feature-number">04</span>
                        <h3>Monitoring</h3>
                        <p>
                            Work towards keeping track of changes that may affect
                            your digital commitments.
                        </p>
                    </article>

                    <article className="feature-card">
                        <span className="feature-number">05</span>
                        <h3>Reminders</h3>
                        <p>
                            Keep important dates and upcoming deadlines visible.
                        </p>
                    </article>
                </div>
            </section>

            <section className="landing-cta" id="how-it-works">
                <span>TAKE CONTROL OF WHAT YOU AGREE TO</span>
                <h2>Awareness changes everything.</h2>
                <button onClick={() => navigate('/signup')}>
                    Get started with Oblivio <ArrowRight size={18} />
                </button>
            </section>

            <footer className="landing-footer">
                <span>© 2026 OBLIVIO</span>
                <span>YOUR DIGITAL LIFE. NOTHING OVERLOOKED.</span>
            </footer>
        </main>
    )
}
