import { useEffect, useState } from 'react';
import { getRecentlyViewed } from '../util/api';
import './products.css';

const ViewedPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchViewed = async () => {
            try {
                const viewedProducts = await getRecentlyViewed();
                setProducts(viewedProducts);
            } catch (err) {
                setError('Failed to fetch recently viewed products.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchViewed();
    }, []);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>{error}</div>;
    }

    return (
        <div className="products-container">
            <h1>Recently Viewed Products</h1>
            <div className="product-grid">
                {products.length > 0 ? (
                    products.map(product => (
                        <div key={product.id} className="product-card">
                            <img src={product.thumbnail} alt={product.name} />
                            <h2>{product.name}</h2>
                            <p>{product.price.toLocaleString()} ₫</p>
                        </div>
                    ))
                ) : (
                    <p>You have no recently viewed products.</p>
                )}
            </div>
        </div>
    );
};

export default ViewedPage;
