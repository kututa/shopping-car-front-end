import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Chat from './Chat';
import './Home.css';

// Paste direct image links here (must start with https://images. or similar, not a page URL)
const IMG = {
    watch: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?cs=tinysrgb&dpr=1&w=500',
    fitnessBand: 'https://images.pexels.com/photos/440320/pexels-photo-440320.jpeg?cs=tinysrgb&dpr=1&w=500',
    headphones: '',   // paste headphones image URL
    earbuds: '',      // paste earbuds image URL
    accessories: '',  // paste accessories image URL
};

const trustItems = [
    { icon: '🚚', title: 'Free Shipping', text: 'On orders over $50' },
    { icon: '🛡️', title: 'Secure Checkout', text: 'Your data is safe' },
    { icon: '↺', title: 'Easy Returns', text: '30-day return policy' },
    { icon: '🎧', title: '24/7 Support', text: "We're here to help" },
];

const categories = [
    { name: 'Smartwatches', icon: '⌚', image: IMG.watch, tone: 'tone-mint' },
    { name: 'Headphones', icon: '🎧', image: IMG.headphones, tone: 'tone-sage' },
    { name: 'Earbuds', icon: '🎵', image: IMG.earbuds, tone: 'tone-ice' },
    { name: 'Accessories', icon: '🔌', image: IMG.accessories, tone: 'tone-stone' },
];

const bestSellers = [
    { name: 'Smart Watch Series 10', price: 79.99, was: 99.99, rating: 4.8, reviews: '1.2k', off: 20, icon: '⌚', image: IMG.watch },
    { name: 'Wireless Headphones Pro', price: 59.99, was: 69.99, rating: 4.7, reviews: '856', off: 15, icon: '🎧', image: IMG.headphones },
    { name: 'AirPods Pro', price: 149.99, was: 199.99, rating: 4.8, reviews: '973', off: 25, icon: '🎵', image: IMG.earbuds },
    { name: 'Fitness Smart Band', price: 49.99, was: 59.99, rating: 4.6, reviews: '728', off: 18, icon: '⌚', image: IMG.fitnessBand },
];

const money = (n) => `$${n.toFixed(2)}`;

// Shows the image when a URL is set, otherwise the emoji fallback
function Visual({ src, alt, fallback, className }) {
    if (!src) {
        return <span className={`${className}-fallback`} aria-hidden="true">{fallback}</span>;
    }
    return <img src={src} alt={alt} loading="lazy" className={className} />;
}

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
            {/* Promo strip */}
            <div className="promo-strip">
                <span>🚚 Free Delivery on Orders Above $50</span>
                <span>🔒 Secure Payments</span>
                <span>🎧 24/7 Customer Support</span>
            </div>

            {/* Hero */}
            <section className="hero">
                <div className="hero-content">
                    <span className="hero-badge">Smart Tech 2026</span>
                    <h1>
                        Smarter Life <br />
                        <span className="hero-accent">in Your Hands</span>
                    </h1>
                    <p className="hero-subtitle">
                        Explore the latest smartwatches, headphones and earbuds,
                        delivered fast to your door.
                    </p>
                    <div className="hero-actions">
                        <Link to="/products" className="btn-primary">
                            Shop Now <span aria-hidden="true">→</span>
                        </Link>
                        <Link to="/products" className="btn-outline">
                            Explore Collection
                        </Link>
                    </div>
                    <ul className="hero-points">
                        <li><span aria-hidden="true">⚡</span> Long Battery Life</li>
                        <li><span aria-hidden="true">🛡️</span> Premium Quality</li>
                        <li><span aria-hidden="true">🎧</span> 24/7 Support</li>
                    </ul>
                </div>
                <div className="hero-visual" aria-hidden="true">
                    <div className="hero-plinth" />
                    <div className="hero-device hero-watch">
                        <Visual src={IMG.watch} alt="" fallback="⌚" className="hero-img" />
                    </div>
                    <div className="hero-device hero-headphones">
                        <Visual src={IMG.headphones} alt="" fallback="🎧" className="hero-img" />
                    </div>
                    <div className="hero-device hero-earbuds">
                        <Visual src={IMG.earbuds} alt="" fallback="🎵" className="hero-img" />
                    </div>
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
                <div className="section-header">
                    <h2 className="section-title">Shop by Category</h2>
                    <Link to="/products" className="view-all">View All Categories →</Link>
                </div>
                <div className="category-grid">
                    {categories.map((c) => (
                        <Link
                            to={`/products?category=${encodeURIComponent(c.name)}`}
                            className="category-card"
                            key={c.name}
                        >
                            <div className={`category-visual ${c.tone}`}>
                                <Visual src={c.image} alt={c.name} fallback={c.icon} className="category-img" />
                            </div>
                            <div className="category-footer">
                                <h3>{c.name}</h3>
                                <span className="category-arrow" aria-hidden="true">→</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Best sellers */}
            <section className="section">
                <div className="section-header">
                    <h2 className="section-title">Best Sellers</h2>
                    <Link to="/products" className="view-all">View All Products →</Link>
                </div>
                <div className="product-grid">
                    {bestSellers.map((p) => (
                        <article className="product-card" key={p.name}>
                            <div className="product-visual">
                                <span className="discount-badge">-{p.off}%</span>
                                <button type="button" className="wish-btn" aria-label={`Save ${p.name}`}>♡</button>
                                <Visual src={p.image} alt={p.name} fallback={p.icon} className="product-img" />
                            </div>
                            <div className="product-body">
                                <h3>{p.name}</h3>
                                <div className="rating">
                                    <span className="stars" aria-hidden="true">★★★★★</span>
                                    <small>{p.rating} ({p.reviews})</small>
                                </div>
                                <div className="product-price">
                                    <span className="price-now">{money(p.price)}</span>
                                    <span className="price-was">{money(p.was)}</span>
                                </div>
                                <button type="button" className="add-to-cart">
                                    <span aria-hidden="true">🛒</span> Add to Cart
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Limited time offer + countdown */}
            <section className="section">
                <div className="offer-banner">
                    <div className="offer-copy">
                        <span className="offer-tag">Limited Time Offer</span>
                        <h2>Up to <span className="offer-accent">40% OFF</span></h2>
                        <p>On Smartwatches, Headphones &amp; Earbuds</p>
                        <Link to="/products" className="btn-primary">
                            Shop the Deal →
                        </Link>
                    </div>

                    <div className="deal-card">
                        <span className="eyebrow">Deal of the Day</span>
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
            </section>

            {/* Newsletter */}
            <section className="section">
                <div className="newsletter">
                    <div className="newsletter-copy">
                        <span className="newsletter-icon" aria-hidden="true">✉️</span>
                        <div>
                            <h2>Join Our Newsletter</h2>
                            <p>Get exclusive deals and the latest updates. 10% OFF your first order!</p>
                        </div>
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