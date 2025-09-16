const Product = require('../models/product');
const Category = require('../models/category');
const Interaction = require('../models/interaction');
const esClient = require('../config/elasticsearch');

const getProducts = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 12, 
            search = '',
            categoryId, 
            minPrice,
            maxPrice,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            brand,
            minRating,
            isOnSale,
            isFeatured,
            minViews
        } = req.query;
        
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Sử dụng Elasticsearch khi có search term
        if (search && search.trim() !== '') {
            const filter = [];

            // Tìm kiếm RẤT LỎNG LẺO
            const searchQuery = {
                bool: {
                    should: [
                        {
                            fuzzy: {
                                name: {
                                    value: search.trim(),
                                    fuzziness: 2,
                                    prefix_length: 0,
                                    max_expansions: 100,
                                    boost: 3
                                }
                            }
                        },
                        {
                            fuzzy: {
                                description: {
                                    value: search.trim(),
                                    fuzziness: 2,
                                    prefix_length: 0,
                                    max_expansions: 100,
                                    boost: 1
                                }
                            }
                        },
                        {
                            wildcard: {
                                name: {
                                    value: `*${search.trim().toLowerCase()}*`,
                                    boost: 2
                                }
                            }
                        },
                        {
                            wildcard: {
                                description: {
                                    value: `*${search.trim().toLowerCase()}*`,
                                    boost: 1
                                }
                            }
                        },
                        {
                            match: {
                                name: {
                                    query: search.trim(),
                                    operator: "or",
                                    minimum_should_match: "30%",
                                    boost: 1.5
                                }
                            }
                        },
                        {
                            regexp: {
                                name: {
                                    value: `.*${search.trim().split('').join('.*')}.*`,
                                    flags: "ALL",
                                    boost: 0.5
                                }
                            }
                        }
                    ],
                    minimum_should_match: 1
                }
            };

            // Thêm các filter
            if (categoryId && categoryId !== '') {
                filter.push({ term: { categoryId: categoryId } });
            }

            if (brand && brand !== '') {
                filter.push({ term: { brand: brand } });
            }

            if (minPrice || maxPrice) {
                const priceRange = {};
                if (minPrice) priceRange.gte = parseFloat(minPrice);
                if (maxPrice) priceRange.lte = parseFloat(maxPrice);
                filter.push({ range: { price: priceRange } });
            }

            if (minRating && minRating !== '') {
                filter.push({ range: { rating: { gte: parseFloat(minRating) } } });
            }

            if (isOnSale !== '') {
                filter.push({ term: { isOnSale: isOnSale === 'true' } });
            }

            if (isFeatured !== '') {
                filter.push({ term: { isFeatured: isFeatured === 'true' } });
            }

            if (minViews && minViews !== '') {
                filter.push({ range: { views: { gte: parseInt(minViews) } } });
            }

            const sortMapping = {
                'price': 'price',
                'rating': 'rating', 
                'views': 'views',
                'name': 'name.keyword',
                'createdAt': 'createdAt'
            };

            const sort = {};
            sort[sortMapping[sortBy] || '_score'] = { order: sortOrder };

            try {
                const esResponse = await esClient.search({
                    index: 'products',
                    body: {
                        query: {
                            bool: {
                                must: [searchQuery],
                                filter: filter
                            }
                        },
                        sort: [sort],
                        from: skip,
                        size: parseInt(limit),
                        min_score: 0.1
                    }
                });

                // ✅ FIX: Xử lý response structure mới của Elasticsearch
                const responseBody = esResponse.body || esResponse;
                const hits = responseBody.hits?.hits || [];
                
                // ✅ FIX: Handle different total formats
                let totalHits = 0;
                if (responseBody.hits?.total) {
                    if (typeof responseBody.hits.total === 'object') {
                        // New format: {value: number, relation: string}
                        totalHits = responseBody.hits.total.value || 0;
                    } else {
                        // Old format: number
                        totalHits = responseBody.hits.total || 0;
                    }
                }

                const productIds = hits.map(hit => hit._id);
                
                // Lấy dữ liệu đầy đủ từ MongoDB
                const products = await Product.find({ _id: { $in: productIds } })
                    .populate('category', 'name')
                    .lean();

                // Giữ thứ tự từ Elasticsearch
                const orderedProducts = productIds.map(id => 
                    products.find(p => p._id.toString() === id)
                ).filter(Boolean);

                const totalPages = Math.ceil(totalHits / parseInt(limit));
                const hasMore = parseInt(page) < totalPages;

                return res.status(200).json({
                    success: true,
                    totalItems: totalHits,  // ✅ FIX: Ensure this is always a number
                    totalPages,
                    currentPage: parseInt(page),
                    limit: parseInt(limit),
                    hasMore,
                    searchTerm: search,
                    searchEngine: 'Elasticsearch-SuperFuzzy',
                    products: await Promise.all(orderedProducts.map(async (product) => {
                        const buyersCount = await Interaction.countDocuments({ productId: product._id, isPurchased: true });
                        const commentsCount = await Interaction.countDocuments({ productId: product._id, commented: true });
                        return {
                            ...product,
                            id: product._id,
                            buyersCount,
                            commentsCount
                        };
                    }))
                });

            } catch (esError) {
                console.error('Elasticsearch error, falling back to MongoDB:', esError);
                return fallbackToMongoDB(req, res);
            }
        } else {
            return fallbackToMongoDB(req, res);
        }

    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error fetching products', 
            error: error.message 
        });
    }
};

const fallbackToMongoDB = async (req, res) => {
    const { 
        page = 1, 
        limit = 12, 
        search = '',
        categoryId, 
        minPrice,
        maxPrice,
        sortBy = 'createdAt',
        sortOrder = 'desc',
        brand,
        minRating,
        isOnSale,
        isFeatured,
        minViews
    } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = {};
    
    if (categoryId && categoryId !== '') {
        query.category = categoryId;
    }
    
    if (brand && brand !== '') {
        query.brand = brand;
    }
    
    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = parseFloat(minPrice);
        if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    
    if (minRating && minRating !== '') {
        query.rating = { $gte: parseFloat(minRating) };
    }
    
    if (isOnSale !== '') {
        query.isOnSale = isOnSale === 'true';
    }
    
    if (isFeatured !== '') {
        query.isFeatured = isFeatured === 'true';
    }
    
    if (minViews && minViews !== '') {
        query.views = { $gte: parseInt(minViews) };
    }

    if (search && search.trim() !== '') {
        query.$text = { $search: search };
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const products = await Product.find(query)
        .populate('category', 'name')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

    const totalItems = await Product.countDocuments(query);
    const totalPages = Math.ceil(totalItems / parseInt(limit));
    const hasMore = parseInt(page) < totalPages;

    return res.status(200).json({
        success: true,
        totalItems,  // ✅ This is already a number from MongoDB
        totalPages,
        currentPage: parseInt(page),
        limit: parseInt(limit),
        hasMore,
        searchTerm: search,
        searchEngine: 'MongoDB',
        products: await Promise.all(products.map(async (product) => {
            const buyersCount = await Interaction.countDocuments({ productId: product._id, isPurchased: true });
            const commentsCount = await Interaction.countDocuments({ productId: product._id, commented: true });
            return {
                ...product,
                id: product._id,
                buyersCount,
                commentsCount,
            };
        }))
    });
};

const incrementProductViews = async (req, res) => {
    try {
        const { id } = req.params;
        
        await Product.findByIdAndUpdate(
            id,
            { $inc: { views: 1 } },
            { new: true }
        );

        res.status(200).json({
            success: true,
            message: 'Views incremented'
        });
    } catch (error) {
        console.error('Error incrementing views:', error);
        res.status(500).json({
            success: false,
            message: 'Error incrementing views',
            error: error.message
        });
    }
};

const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 }).lean();
        
        res.status(200).json(
            categories.map(category => ({
                ...category,
                id: category._id
            }))
        );
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error fetching categories', 
            error: error.message 
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const product = await Product.findById(id)
            .populate('category', 'name')
            .lean();
            
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const buyersCount = await Interaction.countDocuments({ productId: id, isPurchased: true });
        const commentsCount = await Interaction.countDocuments({ productId: id, commented: true });

        res.status(200).json({
            success: true,
            product: {
                ...product,
                id: product._id,
                buyersCount,
                commentsCount
            }
        });
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error fetching product', 
            error: error.message 
        });
    }
};

const getSearchSuggestions = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.trim() === '') {
            return res.status(200).json({ suggestions: [] });
        }

        try {
            const esResponse = await esClient.search({
                index: 'products',
                body: {
                    query: {
                        bool: {
                            should: [
                                {
                                    fuzzy: {
                                        name: {
                                            value: q.trim(),
                                            fuzziness: 2,
                                            prefix_length: 0
                                        }
                                    }
                                },
                                {
                                    wildcard: {
                                        name: `*${q.trim().toLowerCase()}*`
                                    }
                                }
                            ]
                        }
                    },
                    size: 10,
                    _source: ['name']
                }
            });

            const responseBody = esResponse.body || esResponse;
            const suggestions = (responseBody.hits?.hits || []).map(hit => hit._source.name);
            res.status(200).json({ suggestions });
        } catch (esError) {
            const products = await Product.find({ $text: { $search: q } })
                .select('name')
                .limit(10)
                .lean();
            const suggestions = products.map(p => p.name);
            res.status(200).json({ suggestions });
        }
    } catch (error) {
        console.error('Error fetching search suggestions:', error);
        res.status(500).json({ success: false, message: 'Error fetching suggestions', error: error.message });
    }
};

const getFilterOptions = async (req, res) => {
    try {
        const brands = await Product.distinct('brand').sort();
        const categories = await Category.find().select('name _id').sort({ name: 1 });
        const priceStats = await Product.aggregate([
            { $group: { _id: null, minPrice: { $min: '$price' }, maxPrice: { $max: '$price' } } }
        ]);

        const minPrice = priceStats[0]?.minPrice || 0;
        const maxPrice = priceStats[0]?.maxPrice || 0;

        res.status(200).json({
            brands: brands.filter(b => b),
            categories: categories.map(c => ({ id: c._id, name: c.name })),
            priceRange: { min: minPrice, max: maxPrice }
        });
    } catch (error) {
        console.error('Error fetching filter options:', error);
        res.status(500).json({ success: false, message: 'Error fetching filter options', error: error.message });
    }
};

const getSimilarProducts = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const similarProducts = await Product.find({
            category: product.category,
            _id: { $ne: id }
        })
        .limit(5)
        .populate('category', 'name')
        .lean();

        res.status(200).json(similarProducts.map(p => ({ ...p, id: p._id })));
    } catch (error) {
        res.status(500).json({ message: 'Error fetching similar products', error: error.message });
    }
};

module.exports = {
    getProducts,
    getCategories,
    getProductById,
    incrementProductViews,
    getSearchSuggestions,
    getFilterOptions,
    getSimilarProducts
};