import { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductById, getSimilarProducts, getRecentlyViewed, addRecentlyViewed, addComment, getComments, toggleFavorite, getFavoriteProducts } from '../util/api';
import { AuthContext } from '../context/auth.context';
import './products.css';

const ProductDetailPage = () => {
    const { id } = useParams();
    const { auth } = useContext(AuthContext);
    const [product, setProduct] = useState(null);
    const [similarProducts, setSimilarProducts] = useState([]);
    const [recentlyViewed, setRecentlyViewed] = useState([]);
    const [comments, setComments] = useState([]);
    const [newCommentText, setNewCommentText] = useState('');
    const [newCommentRating, setNewCommentRating] = useState(5);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [commentError, setCommentError] = useState(null);
    const [submittingComment, setSubmittingComment] = useState(false);
    const [activeTab, setActiveTab] = useState('description');
    const [isFavorite, setIsFavorite] = useState(false);
    const [favoriteLoading, setFavoriteLoading] = useState(false);

    useEffect(() => {
        const fetchProductData = async () => {
            try {
                setLoading(true);
                const productData = await getProductById(id);
                setProduct(productData.product);

                await addRecentlyViewed(id);

                const [similarData, recentlyViewedData, commentsData] = await Promise.all([
                    getSimilarProducts(id),
                    getRecentlyViewed(),
                    getComments(id)
                ]);

                setSimilarProducts(similarData);
                setRecentlyViewed(recentlyViewedData);
                setComments(commentsData);

            } catch (err) {
                setError('Failed to fetch product data.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProductData();
    }, [id]);

    useEffect(() => {
        const fetchFavoriteStatus = async () => {
            if (auth.isAuthenticated) {
                try {
                    const favorites = await getFavoriteProducts();
                    const isFav = favorites.some(fav => fav._id === id);
                    setIsFavorite(isFav);
                } catch (err) {
                    console.error('Failed to fetch favorite status:', err);
                }
            }
        };

        fetchFavoriteStatus();
    }, [id, auth.isAuthenticated]);

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!newCommentText.trim()) {
            setCommentError('Comment text cannot be empty.');
            return;
        }
        setSubmittingComment(true);
        setCommentError(null);
        try {
            await addComment(id, newCommentText, newCommentRating);
            setNewCommentText('');
            setNewCommentRating(5);
            // Refresh comments
            const updatedComments = await getComments(id);
            setComments(updatedComments);
        } catch (err) {
            setCommentError('Failed to submit comment.');
            console.error(err);
        } finally {
            setSubmittingComment(false);
        }
    };

    const handleToggleFavorite = async () => {
        if (!auth.isAuthenticated) {
            alert('Please log in to add favorites.');
            return;
        }
        setFavoriteLoading(true);
        try {
            await toggleFavorite(id);
            setIsFavorite(!isFavorite);
        } catch (err) {
            console.error('Failed to toggle favorite:', err);
            alert('Failed to update favorite status.');
        } finally {
            setFavoriteLoading(false);
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>{error}</div>;
    }

    if (!product) {
        return <div>Product not found.</div>;
    }

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (
            <span key={i} className={i < rating ? 'star filled' : 'star'}>★</span>
        ));
    };

    return (
        <div className="product-detail-page">
            {/* Breadcrumb */}
            <nav className="breadcrumb">
                <Link to="/">Home</Link> <span className="separator">{'>'}</span> <Link to="/products">Products</Link> <span className="separator">{'>'}</span> <span>{product.name}</span>
            </nav>

            {/* Main Product Section */}
            <div className="product-main">
                <div className="product-image-section">
                    <img src={product.thumbnail} alt={product.name} className="product-main-image" />
                </div>
                <div className="product-info-section">
                    <h1 className="product-title">{product.name}</h1>
                    <div className="product-rating">
                        {renderStars(Math.round(product.rating || 0))}
                        <span className="rating-text">({product.rating?.toFixed(1) || 0})</span>
                    </div>
                    <div className="product-price">
                        <span className="current-price">{product.price.toLocaleString()} ₫</span>
                        {product.originalPrice && product.originalPrice > product.price && (
                            <span className="original-price">{product.originalPrice.toLocaleString()} ₫</span>
                        )}
                    </div>
                    <div className="product-meta">
                        <span className="meta-item">👥 {product.buyersCount || 0} buyers</span>
                        <span className="meta-item">💬 {product.commentsCount || 0} comments</span>
                        <span className="meta-item">👁️ {product.views || 0} views</span>
                    </div>
                    <div className="product-actions">
                        <button className="btn btn-primary add-to-cart-btn">Add to Cart</button>
                        <button
                            className={`btn btn-secondary favorite-btn ${isFavorite ? 'favorited' : ''}`}
                            onClick={handleToggleFavorite}
                            disabled={favoriteLoading}
                        >
                            {favoriteLoading ? '...' : (isFavorite ? '❤️ Favorited' : '🤍 Add to Favorite')}
                        </button>
                    </div>
                    <div className="product-badges">
                        {product.isOnSale && <span className="badge sale">On Sale</span>}
                        {product.isFeatured && <span className="badge featured">Featured</span>}
                    </div>
                </div>
            </div>

            {/* Product Tabs */}
            <div className="product-tabs">
                <div className="tab-buttons">
                    <button
                        className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
                        onClick={() => setActiveTab('description')}
                    >
                        Description
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
                        onClick={() => setActiveTab('comments')}
                    >
                        Comments ({comments.length})
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'similar' ? 'active' : ''}`}
                        onClick={() => setActiveTab('similar')}
                    >
                        Similar Products
                    </button>
                </div>
                <div className="tab-content">
                    <div className={`tab-panel ${activeTab === 'description' ? 'active' : ''}`}>
                        <h3>Product Description</h3>
                        <p className="product-description">{product.description}</p>
                        {product.specifications && (
                            <div className="specifications">
                                <h4>Specifications</h4>
                                <ul>
                                    {Object.entries(product.specifications).map(([key, value]) => (
                                        <li key={key}><strong>{key}:</strong> {value}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                    <div className={`tab-panel ${activeTab === 'comments' ? 'active' : ''}`}>
                        <h3>Customer Reviews</h3>
                        <div className="comments-section">
                            <div className="add-comment-form">
                                <h4>Write a Review</h4>
                                <form onSubmit={handleCommentSubmit}>
                                    <div className="rating-input">
                                        <label>Your Rating:</label>
                                        <div className="star-rating">
                                            {[5,4,3,2,1].map(r => (
                                                <label key={r}>
                                                    <input
                                                        type="radio"
                                                        name="rating"
                                                        value={r}
                                                        checked={newCommentRating === r}
                                                        onChange={() => setNewCommentRating(r)}
                                                        disabled={submittingComment}
                                                    />
                                                    <span className="star">★</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                    <textarea
                                        value={newCommentText}
                                        onChange={(e) => setNewCommentText(e.target.value)}
                                        placeholder="Share your thoughts about this product..."
                                        rows={4}
                                        disabled={submittingComment}
                                        required
                                    />
                                    {commentError && <div className="error-message">{commentError}</div>}
                                    <button type="submit" disabled={submittingComment} className="btn btn-primary">
                                        {submittingComment ? 'Submitting...' : 'Submit Review'}
                                    </button>
                                </form>
                            </div>
                            <div className="comments-list">
                                {comments.length > 0 ? comments.map(comment => (
                                    <div key={comment._id} className="comment-item">
                                        <div className="comment-header">
                                            <strong className="comment-author">{comment.user?.name || 'Anonymous'}</strong>
                                            <div className="comment-rating">
                                                {renderStars(comment.rating)}
                                            </div>
                                            <span className="comment-date">{new Date(comment.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p className="comment-text">{comment.text}</p>
                                    </div>
                                )) : (
                                    <p className="no-comments">No reviews yet. Be the first to review this product!</p>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className={`tab-panel ${activeTab === 'similar' ? 'active' : ''}`}>
                        <h3>Similar Products</h3>
                        <div className="similar-products-grid">
                            {similarProducts.length > 0 ? similarProducts.map(p => (
                                <Link key={p.id} to={`/products/${p.id}`} className="similar-product-card">
                                    <img src={p.thumbnail} alt={p.name} />
                                    <h4>{p.name}</h4>
                                    <p className="price">{p.price.toLocaleString()} ₫</p>
                                </Link>
                            )) : (
                                <p className="no-similar">No similar products found.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Recently Viewed */}
            {recentlyViewed.length > 0 && (
                <div className="recently-viewed-section">
                    <h3>Recently Viewed</h3>
                    <div className="recently-viewed-grid">
                        {recentlyViewed.map(p => (
                            <Link key={p.id} to={`/products/${p.id}`} className="recent-product-card">
                                <img src={p.thumbnail} alt={p.name} />
                                <h4>{p.name}</h4>
                                <p className="price">{p.price.toLocaleString()} ₫</p>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetailPage;
