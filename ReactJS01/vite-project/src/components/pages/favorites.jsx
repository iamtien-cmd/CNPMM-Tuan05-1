import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFavoriteProducts, toggleFavorite } from '../util/api';
import './products.css';

const FavoritesPage = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchFavorites = async () => {
        setLoading(true);
        try {
            const response = await getFavoriteProducts();
            setProducts(response || []);
        } catch (err) {
            setError('Failed to fetch favorite products.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, []);

    const handleProductClick = (product) => {
        navigate(`/products/${product._id}`);
    };

    const handleToggleFavorite = async (productId) => {
        try {
            await toggleFavorite(productId);
            // Refresh the list
            fetchFavorites();
        } catch (error) {
            console.error('Error toggling favorite:', error);
        }
    };

    if (loading) {
        return (
            <div className="products-page">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Đang tải sản phẩm yêu thích...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="products-page">
                <div>{error}</div>
            </div>
        );
    }

    return (
        <div className="products-page">
            <div className="products-header">
                <h1>Sản phẩm yêu thích của tôi</h1>
                <div className="products-info">
                    Tổng: {products.length} sản phẩm
                </div>
            </div>

            <div className="product-list">
                {products.length > 0 ? (
                    products.map((product, index) => (
                        <div key={`product-${product._id}-${index}`} className="product-card" onClick={() => handleProductClick(product)}>
                            <div className="product-image">
                                <img
                                    src={product.imageUrl || 'https://via.placeholder.com/250x200?text=No+Image'}
                                    alt={product.name}
                                    onError={(e) => {
                                        e.target.src = 'https://via.placeholder.com/250x200?text=No+Image';
                                    }}
                                />
                                {product.isOnSale && <span className="sale-badge">SALE</span>}
                                {product.isFeatured && <span className="featured-badge">HOT</span>}
                            </div>
                            <div className="product-info">
                                <div className="product-title">{product.name}</div>
                                <div className="product-description">{product.description}</div>
                                <div className="product-details">
                                    <div className="product-price">
                                        <span className="current-price">${product.price}</span>
                                        {product.originalPrice && product.originalPrice > product.price && (
                                            <p className="original-price">${product.originalPrice}</p>
                                        )}
                                    </div>
                                    {product.category && (
                                        <span className="product-category">{product.category.name}</span>
                                    )}
                                </div>
                                <div className="product-stats">
                                   <span>Buyers: {product.buyersCount || 0}</span>
                                   <span>Comments: {product.commentsCount || 0}</span>
                               </div>
                               <button onClick={(e) => { e.stopPropagation(); handleToggleFavorite(product._id); }}>
                                   Remove Favorite
                               </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="no-products">
                        <p>Bạn chưa có sản phẩm yêu thích nào.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FavoritesPage;
