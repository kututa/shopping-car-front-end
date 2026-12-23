function Footer() {
    return (
        <footer className="footer">
            <div className="footer-container">
                <p>
                    &copy; {new Date().getFullYear()} ShopCart.
                    All rights reserved.
                </p>
                <p>Your trusted online shopping destination.</p>
            </div>
        </footer>
    );
}

export default Footer;