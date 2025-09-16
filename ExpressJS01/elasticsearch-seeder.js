require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./src/models/product');
const Category = require('./src/models/category');
const esClient = require('./src/config/elasticsearch');

async function seedElasticsearch() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_DB_URL || 'mongodb://localhost:27017/your_db_name');
        console.log('✅ Connected to MongoDB');

        // Test Elasticsearch connection
        try {
            await esClient.ping();
            console.log('✅ Connected to Elasticsearch');
        } catch (esError) {
            console.error('❌ Cannot connect to Elasticsearch. Make sure it\'s running on http://localhost:9200');
            console.error('Error:', esError.message);
            process.exit(1);
        }

        // Delete existing index
        try {
            const indexExists = await esClient.indices.exists({ index: 'products' });
            if (indexExists) {  // ✅ Sửa: bỏ .body
                await esClient.indices.delete({ index: 'products' });
                console.log('🗑️ Deleted existing index');
            }
        } catch (err) {
            console.log('📝 No existing index to delete');
        }

        // Create index with mappings
        await esClient.indices.create({
            index: 'products',
            body: {
                mappings: {
                    properties: {
                        name: { 
                            type: 'text',
                            fields: {
                                keyword: { type: 'keyword' }
                            }
                        },
                        description: { type: 'text' },
                        brand: { type: 'keyword' },
                        categoryId: { type: 'keyword' },
                        price: { type: 'float' },
                        rating: { type: 'float' },
                        views: { type: 'integer' },
                        isOnSale: { type: 'boolean' },
                        isFeatured: { type: 'boolean' },
                        createdAt: { type: 'date' },
                        tags: { type: 'keyword' }
                    }
                }
            }
        });
        console.log('📋 Created products index');

        // Get products from MongoDB
        const products = await Product.find().populate('category').lean();
        console.log(`📦 Found ${products.length} products to index`);

        if (products.length === 0) {
            console.log('⚠️ No products found in MongoDB. Run "npm run seed" first');
            process.exit(1);
        }

        // Bulk index products
        const body = [];
        for (const product of products) {
            body.push({
                index: {
                    _index: 'products',
                    _id: product._id.toString()
                }
            });
            
            body.push({
                name: product.name,
                description: product.description || '',
                brand: product.brand || '',
                categoryId: product.category?._id?.toString() || '',
                price: product.price || 0,
                rating: product.rating || 0,
                views: product.views || 0,
                isOnSale: product.isOnSale || false,
                isFeatured: product.isFeatured || false,
                createdAt: product.createdAt,
                tags: product.tags || []
            });
        }

        if (body.length > 0) {
            console.log('📤 Indexing products to Elasticsearch...');
            
            const bulkResponse = await esClient.bulk({ 
                body,
                refresh: true
            });
            
            // ✅ Sửa: kiểm tra cấu trúc response mới
            const responseBody = bulkResponse.body || bulkResponse;
            
            if (responseBody.errors) {
                console.error('❌ Some documents failed to index');
                let errorCount = 0;
                (responseBody.items || []).forEach((action, i) => {
                    const operation = Object.keys(action)[0];
                    if (action[operation].error) {
                        console.error(`Error ${errorCount + 1}:`, action[operation].error);
                        errorCount++;
                    }
                });
                console.log(`⚠️ ${errorCount} documents failed, ${products.length - errorCount} succeeded`);
            } else {
                console.log(`✅ Successfully indexed ${products.length} products`);
            }
        }

        // Verify indexing
        const countResponse = await esClient.count({ index: 'products' });
        const count = countResponse.body?.count || countResponse.count || 0;
        console.log(`🔍 Total documents in Elasticsearch: ${count}`);

        // Test fuzzy search
        console.log('\n🧪 Testing fuzzy search...');
        const testSearch = await esClient.search({
            index: 'products',
            body: {
                query: {
                    fuzzy: {
                        name: {
                            value: 'macbook',
                            fuzziness: 'AUTO'
                        }
                    }
                },
                size: 3
            }
        });

        // ✅ Sửa: kiểm tra cấu trúc response
        const searchBody = testSearch.body || testSearch;
        const totalHits = searchBody.hits?.total?.value || searchBody.hits?.total || 0;
        
        console.log(`📝 Test search for "macbook": ${totalHits} matches`);
        (searchBody.hits?.hits || []).forEach((hit, index) => {
            console.log(`  ${index + 1}. ${hit._source.name} - $${hit._source.price}`);
        });

        console.log('\n🎯 Elasticsearch seeding completed successfully!');
        console.log('📌 You can now use fuzzy search with filters in your API');

    } catch (error) {
        console.error('❌ Error seeding Elasticsearch:', error.message);
        if (error.meta) {
            console.error('Elasticsearch error details:', error.meta.body || error.meta);
        }
        process.exit(1);
    } finally {
        if (mongoose.connection.readyState === 1) {
            await mongoose.connection.close();
            console.log('📴 MongoDB connection closed');
        }
    }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n⏹️ Received SIGINT, shutting down gracefully...');
    if (mongoose.connection.readyState === 1) {
        await mongoose.connection.close();
    }
    process.exit(0);
});

// Run the seeder
seedElasticsearch();