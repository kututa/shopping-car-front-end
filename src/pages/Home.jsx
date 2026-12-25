import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Chat from './Chat';
import './Home.css';

const trustItems = [
    { icon: '🚚', title: 'Free Shipping', text: 'On qualifying orders' },
    { icon: '↺', title: 'Easy Returns', text: 'Simple return process' },
    { icon: '🏅', title: 'Quality Products', text: 'Carefully selected items' },
    { icon: '🎧', title: '24/7 Support', text: "We're here to help" },
];

const categories = [
    { name: 'Women', icon: '👗', tone: 'tone-rose' },
    { name: 'Men', icon: '👔', tone: 'tone-sage' },
    { name: 'Home & Living', icon: '🛋️', tone: 'tone-sand' },
    { name: 'Beauty', icon: '🧴', tone: 'tone-blush' },
    { name: 'Electronics', icon: '🎧', tone: 'tone-slate' },
];

const newArrivals = [
    { name: 'Essential Hoodie', price: '$39.99', icon: '🧥' },
    { name: 'Leather Handbag', price: '$59.99', icon: '👜' },
    { name: 'Classic Sneakers', price: '$49.99', icon: '👟' },
    { name: 'Eau de Parfum', price: '$29.99', icon: '🧴' },
];

function useCountdown(hours = 8) {
    const [end] = useState(() => Date.now() + hours * 3600 * 1000);
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    const left = Math.max(0, end - now);
    const pad = (n) => String(n).padStart(2, '0');
    return {
        hrs: pad(Math.floor(left / 3600000)),
        mins: pad(Math.floor((left % 3600000) / 60000)),
        secs: pad(Math.floor((left % 60000) / 1000)),
    };
}

function Home() {
    const time = useCountdown(8);
    const [email, setEmail] = useState('');

    const handleSubscribe = (e) => {
        e.preventDefault();
        // hook up your newsletter endpoint here
        setEmail('');
    };

    return (
        <>
        <div className="home-page">
            {/* Hero */}
            <section className="hero-section">
                <div className="hero-content">
                    <span className="hero-badge">New Season Collection</span>
                    <h1>
                        Welcome to <span className="hero-accent">ShopCart</span>
                    </h1>
                    <p className="hero-subtitle">
                        Discover quality products at fair prices and enjoy a fast,
                        simple online shopping experience delivered right to your door.
                    </p>
                    <div className="hero-actions">
                        <Link to="/products" className="btn-primary">
                            Shop Now <span aria-hidden="true">→</span>
                        </Link>
                        <Link to="/register" className="btn-secondary">
                            Create Account
                        </Link>
                    </div>
                    <ul className="hero-points">
                        <li>Best Prices</li>
                        <li>Secure Payments</li>
                        <li>Fast Delivery</li>
                    </ul>
                </div>
            </section>

            {/* Trust bar */}
            <section className="trust-bar">
                {trustItems.map((item) => (
                    <div className="trust-item" key={item.title}>
                        <span className="trust-icon" aria-hidden="true">{item.icon}</span>
                        <div>
                            <strong>{item.title}</strong>
                            <span>{item.text}</span>
                        </div>
                    </div>
                ))}
            </section>

            {/* Categories */}
            <section className="section">
                <h2 className="section-title">Shop By Category</h2>
                <div className="category-grid">
                    {categories.map((c) => (
                        <Link
                            to={`/products?category=${encodeURIComponent(c.name)}`}
                            className="category-card"
                            key={c.name}
                        >
                            <div className={`category-visual ${c.tone}`} aria-hidden="true">
                                {c.icon}
                            </div>
                            <h3>{c.name}</h3>
                            <span className="category-link">Shop Now →</span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Deal of the day */}
            <section className="section">
                <div className="deal-card">
                    <div className="deal-copy">
                        <span className="eyebrow">Deal of the Day</span>
                        <h2>Grab It Before It’s Gone!</h2>
                        <p>Hurry! Limited stock available.</p>
                        <Link to="/products" className="btn-primary">
                            Shop the Deal →
                        </Link>
                    </div>
                    <div className="deal-product">
                        <div className="deal-image" aria-hidden="true">⌚</div>
                        <div className="deal-info">
                            <h3>Smart Watch Pro</h3>
                            <p className="deal-sub">Fitness &amp; Health Tracking</p>
                            <div className="deal-price">
                                <span className="price-now">$59.99</span>
                                <span className="price-was">$119.99</span>
                            </div>
                            <div className="stock-label">Only 23 items left!</div>
                            <div className="stock-bar"><span style={{ width: '18%' }} /></div>
                            <div className="countdown">
                                <div><strong>{time.hrs}</strong><small>HRS</small></div>
                                <div><strong>{time.mins}</strong><small>MINS</small></div>
                                <div><strong>{time.secs}</strong><small>SECS</small></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* New arrivals */}
            <section className="section">
                <div className="section-header">
                    <h2 className="section-title left">New Arrivals</h2>
                    <Link to="/products" className="view-all">View All →</Link>
                </div>
                <div className="product-grid">
                    {newArrivals.map((p) => (
                        <article className="product-card" key={p.name}>
                            <div className="product-visual">
                                <span className="product-badge">NEW</span>
                                <span className="product-icon" aria-hidden="true">{p.icon}</span>
                            </div>
                            <div className="product-body">
                                <h3>{p.name}</h3>
                                <div className="product-row">
                                    <span className="product-price">{p.price}</span>
                                    <button type="button" className="add-btn" aria-label={`Add ${p.name} to cart`}>
                                        +
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Newsletter */}
            <section className="section">
                <div className="newsletter">
                    <div>
                        <h2>Get Exclusive Offers &amp; Updates</h2>
                        <p>Sign up now and get 10% OFF on your first order!</p>
                    </div>
                    <form className="newsletter-form" onSubmit={handleSubscribe}>
                        <input
                            type="email"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            aria-label="Email address"
                            required
                        />
                        <button type="submit" className="btn-primary">Subscribe</button>
                    </form>
                </div>
            </section>
        </div>
        <Chat />
        </>
    );
}

export default Home;