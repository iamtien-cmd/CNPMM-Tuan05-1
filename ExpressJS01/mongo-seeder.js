require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/product');
const Category = require('./models/category');

const categories = [
    { name: 'Electronics' },
    { name: 'Books' },
    { name: 'Clothing' },
    { name: 'Home & Garden' },
    { name: 'Sports' },
    { name: 'Beauty' }
];

const brands = ['Apple', 'Samsung', 'Nike', 'Adidas', 'Sony', 'Dell', 'HP', 'Zara', 'H&M', 'IKEA', 'Philips', 'Dyson', 'Canon', 'Nikon', 'LG', 'Xiaomi', 'OnePlus', 'Huawei', 'Microsoft', 'Amazon', 'Google', 'Bose', 'JBL', 'Logitech'];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_DB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        await Category.deleteMany({});
        await Product.deleteMany({});
        console.log('Cleared existing data');

        const createdCategories = await Category.insertMany(categories);
        console.log('Categories seeded');

        const products = [
            // Electronics - Laptops & Computers (20 products)
            { 
                name: 'MacBook Pro 16"', 
                description: 'Apple MacBook Pro with M3 chip, 16GB RAM, 512GB SSD', 
                price: 2499, 
                originalPrice: 2799,
                brand: 'Apple',
                rating: 4.8,
                views: 1250,
                isOnSale: true,
                isFeatured: true,
                stock: 15,
                tags: ['laptop', 'apple', 'macbook', 'computer'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500' 
            },
            { 
                name: 'MacBook Air M3', 
                description: 'Lightweight laptop with M3 chip, perfect for students', 
                price: 1299, 
                brand: 'Apple',
                rating: 4.7,
                views: 980,
                isFeatured: true,
                stock: 25,
                tags: ['laptop', 'apple', 'macbook', 'lightweight'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500' 
            },
            { 
                name: 'Dell XPS 13', 
                description: 'Ultrabook with Intel Core i7, 16GB RAM', 
                price: 1299, 
                brand: 'Dell',
                rating: 4.5,
                views: 950,
                stock: 18,
                tags: ['laptop', 'dell', 'ultrabook', 'computer'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500' 
            },
            { 
                name: 'Dell XPS 15', 
                description: 'High-performance laptop for professionals', 
                price: 1899, 
                brand: 'Dell',
                rating: 4.6,
                views: 1150,
                stock: 12,
                tags: ['laptop', 'dell', 'performance', 'professional'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?w=500' 
            },
            { 
                name: 'HP Spectre x360', 
                description: '2-in-1 convertible laptop with touchscreen', 
                price: 1399, 
                brand: 'HP',
                rating: 4.4,
                views: 780,
                stock: 20,
                tags: ['laptop', 'hp', 'convertible', 'touchscreen'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500' 
            },
            { 
                name: 'Microsoft Surface Laptop 5', 
                description: 'Elegant laptop running Windows 11', 
                price: 1199, 
                brand: 'Microsoft',
                rating: 4.3,
                views: 650,
                stock: 22,
                tags: ['laptop', 'microsoft', 'surface', 'windows'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500' 
            },

            // Electronics - Smartphones (15 products)
            { 
                name: 'iPhone 15 Pro', 
                description: 'Latest iPhone with advanced camera system', 
                price: 999, 
                brand: 'Apple',
                rating: 4.7,
                views: 2100,
                isFeatured: true,
                stock: 30,
                tags: ['smartphone', 'apple', 'iphone', 'phone'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500' 
            },
            { 
                name: 'iPhone 15', 
                description: 'Standard iPhone 15 with great features', 
                price: 799, 
                brand: 'Apple',
                rating: 4.6,
                views: 1850,
                stock: 35,
                tags: ['smartphone', 'apple', 'iphone', 'phone'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500' 
            },
            { 
                name: 'Samsung Galaxy S24 Ultra', 
                description: 'Premium Android flagship with S Pen', 
                price: 1199, 
                originalPrice: 1299,
                brand: 'Samsung',
                rating: 4.8,
                views: 1950,
                isOnSale: true,
                isFeatured: true,
                stock: 25,
                tags: ['smartphone', 'samsung', 'galaxy', 'android'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500' 
            },
            { 
                name: 'Samsung Galaxy S24', 
                description: 'Android flagship with AI features', 
                price: 899, 
                originalPrice: 999,
                brand: 'Samsung',
                rating: 4.6,
                views: 1800,
                isOnSale: true,
                stock: 40,
                tags: ['smartphone', 'samsung', 'galaxy', 'android'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500' 
            },
            { 
                name: 'Google Pixel 8 Pro', 
                description: 'AI-powered photography and pure Android', 
                price: 999, 
                brand: 'Google',
                rating: 4.5,
                views: 1200,
                stock: 20,
                tags: ['smartphone', 'google', 'pixel', 'android'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500' 
            },
            { 
                name: 'OnePlus 12', 
                description: 'Fast charging flagship phone', 
                price: 799, 
                brand: 'OnePlus',
                rating: 4.4,
                views: 980,
                stock: 18,
                tags: ['smartphone', 'oneplus', 'fast-charging', 'android'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500' 
            },
            { 
                name: 'Xiaomi 14 Pro', 
                description: 'Premium phone with Leica cameras', 
                price: 699, 
                brand: 'Xiaomi',
                rating: 4.3,
                views: 850,
                stock: 25,
                tags: ['smartphone', 'xiaomi', 'leica', 'camera'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500' 
            },

            // Electronics - Tablets & Accessories (10 products)
            { 
                name: 'iPad Pro 12.9"', 
                description: 'Professional tablet with M2 chip', 
                price: 1099, 
                brand: 'Apple',
                rating: 4.7,
                views: 1300,
                isFeatured: true,
                stock: 15,
                tags: ['tablet', 'apple', 'ipad', 'professional'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500' 
            },
            { 
                name: 'iPad Air', 
                description: 'Powerful tablet for creativity and productivity', 
                price: 599, 
                brand: 'Apple',
                rating: 4.4,
                views: 1100,
                stock: 28,
                tags: ['tablet', 'apple', 'ipad', 'creativity'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500' 
            },
            { 
                name: 'Samsung Galaxy Tab S9', 
                description: 'Premium Android tablet with S Pen', 
                price: 799, 
                brand: 'Samsung',
                rating: 4.3,
                views: 750,
                stock: 20,
                tags: ['tablet', 'samsung', 'galaxy', 'android'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500' 
            },
            { 
                name: 'Sony WH-1000XM5', 
                description: 'Wireless noise-canceling headphones', 
                price: 399, 
                originalPrice: 449,
                brand: 'Sony',
                rating: 4.9,
                views: 1600,
                isOnSale: true,
                isFeatured: true,
                stock: 45,
                tags: ['headphones', 'sony', 'wireless', 'noise-canceling'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' 
            },
            { 
                name: 'Bose QuietComfort 45', 
                description: 'Premium noise-canceling headphones', 
                price: 329, 
                brand: 'Bose',
                rating: 4.6,
                views: 1100,
                stock: 30,
                tags: ['headphones', 'bose', 'quietcomfort', 'noise-canceling'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' 
            },
            { 
                name: 'JBL Flip 6', 
                description: 'Portable waterproof Bluetooth speaker', 
                price: 129, 
                brand: 'JBL',
                rating: 4.4,
                views: 980,
                stock: 50,
                tags: ['speaker', 'jbl', 'waterproof', 'bluetooth'],
                category: createdCategories[0]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500' 
            },

            // Books (15 products)
            { 
                name: 'The Great Gatsby', 
                description: 'F. Scott Fitzgerald classic novel', 
                price: 15, 
                rating: 4.3,
                views: 850,
                stock: 100,
                tags: ['novel', 'classic', 'literature', 'fiction'],
                category: createdCategories[1]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500' 
            },
            { 
                name: 'JavaScript: The Good Parts', 
                description: 'Douglas Crockford programming guide', 
                price: 25, 
                rating: 4.2,
                views: 1200,
                isFeatured: true,
                stock: 75,
                tags: ['programming', 'javascript', 'coding', 'technical'],
                category: createdCategories[1]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500' 
            },
            { 
                name: 'Clean Code', 
                description: 'Robert C. Martin guide to writing clean code', 
                price: 35, 
                rating: 4.6,
                views: 1450,
                isFeatured: true,
                stock: 60,
                tags: ['programming', 'clean-code', 'software', 'development'],
                category: createdCategories[1]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500' 
            },
            { 
                name: 'Design Patterns', 
                description: 'Gang of Four design patterns book', 
                price: 45, 
                rating: 4.5,
                views: 980,
                stock: 45,
                tags: ['programming', 'design-patterns', 'software', 'architecture'],
                category: createdCategories[1]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500' 
            },
            { 
                name: 'You Don\'t Know JS', 
                description: 'Kyle Simpson JavaScript series', 
                price: 89, 
                rating: 4.7,
                views: 1250,
                stock: 50,
                tags: ['programming', 'javascript', 'advanced', 'series'],
                category: createdCategories[1]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500' 
            },
            { 
                name: 'Atomic Habits', 
                description: 'James Clear self-improvement book', 
                price: 18, 
                rating: 4.8,
                views: 2200,
                isFeatured: true,
                stock: 120,
                tags: ['self-improvement', 'habits', 'productivity', 'bestseller'],
                category: createdCategories[1]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500' 
            },
            { 
                name: 'The Psychology of Money', 
                description: 'Morgan Housel financial wisdom', 
                price: 22, 
                rating: 4.6,
                views: 1650,
                stock: 85,
                tags: ['finance', 'psychology', 'money', 'investment'],
                category: createdCategories[1]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500' 
            },

            // Clothing (20 products)
            { 
                name: 'Nike Air Force 1', 
                description: 'Iconic white sneakers', 
                price: 90, 
                originalPrice: 110,
                brand: 'Nike',
                rating: 4.5,
                views: 2200,
                isOnSale: true,
                isFeatured: true,
                stock: 80,
                tags: ['sneakers', 'nike', 'shoes', 'white'],
                category: createdCategories[2]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500' 
            },
            { 
                name: 'Nike Air Max 270', 
                description: 'Comfortable lifestyle sneakers', 
                price: 150, 
                brand: 'Nike',
                rating: 4.4,
                views: 1800,
                stock: 65,
                tags: ['sneakers', 'nike', 'airmax', 'comfortable'],
                category: createdCategories[2]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500' 
            },
            { 
                name: 'Adidas Ultraboost 22', 
                description: 'Premium running shoes with Boost technology', 
                price: 180, 
                brand: 'Adidas',
                rating: 4.6,
                views: 1450,
                stock: 55,
                tags: ['sneakers', 'adidas', 'ultraboost', 'running'],
                category: createdCategories[2]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500' 
            },
            { 
                name: 'Adidas Hoodie', 
                description: 'Comfortable cotton blend hoodie', 
                price: 65, 
                brand: 'Adidas',
                rating: 4.1,
                views: 800,
                stock: 90,
                tags: ['hoodie', 'adidas', 'comfortable', 'cotton'],
                category: createdCategories[2]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500' 
            },
            { 
                name: 'Nike Tech Fleece Hoodie', 
                description: 'Modern athletic hoodie', 
                price: 100, 
                brand: 'Nike',
                rating: 4.3,
                views: 1100,
                stock: 70,
                tags: ['hoodie', 'nike', 'tech-fleece', 'athletic'],
                category: createdCategories[2]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500' 
            },
            { 
                name: 'Zara Denim Jacket', 
                description: 'Classic denim jacket for all seasons', 
                price: 75, 
                brand: 'Zara',
                rating: 4.2,
                views: 950,
                stock: 60,
                tags: ['jacket', 'zara', 'denim', 'classic'],
                category: createdCategories[2]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500' 
            },
            { 
                name: 'H&M Basic T-Shirt Pack', 
                description: 'Pack of 3 basic cotton t-shirts', 
                price: 25, 
                brand: 'H&M',
                rating: 3.9,
                views: 1200,
                stock: 150,
                tags: ['t-shirt', 'h&m', 'basic', 'cotton'],
                category: createdCategories[2]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500' 
            },

            // Home & Garden (15 products)
            { 
                name: 'IKEA Office Chair', 
                description: 'Ergonomic office chair with lumbar support', 
                price: 150, 
                brand: 'IKEA',
                rating: 4.0,
                views: 650,
                stock: 35,
                tags: ['chair', 'office', 'ikea', 'ergonomic'],
                category: createdCategories[3]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500' 
            },
            { 
                name: 'Philips Air Fryer', 
                description: 'Healthy cooking with hot air technology', 
                price: 89, 
                originalPrice: 120,
                brand: 'Philips',
                rating: 4.6,
                views: 1350,
                isOnSale: true,
                stock: 45,
                tags: ['airfryer', 'philips', 'cooking', 'healthy'],
                category: createdCategories[3]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=500' 
            },
            { 
                name: 'Dyson V15 Detect', 
                description: 'Powerful cordless vacuum cleaner', 
                price: 599, 
                brand: 'Dyson',
                rating: 4.7,
                views: 980,
                isFeatured: true,
                stock: 25,
                tags: ['vacuum', 'dyson', 'cordless', 'powerful'],
                category: createdCategories[3]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500' 
            },
            { 
                name: 'IKEA Standing Desk', 
                description: 'Adjustable height standing desk', 
                price: 299, 
                brand: 'IKEA',
                rating: 4.2,
                views: 750,
                stock: 20,
                tags: ['desk', 'ikea', 'standing', 'adjustable'],
                category: createdCategories[3]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500' 
            },
            { 
                name: 'Amazon Echo Dot', 
                description: 'Smart speaker with Alexa', 
                price: 49, 
                brand: 'Amazon',
                rating: 4.3,
                views: 1800,
                stock: 100,
                tags: ['smart-speaker', 'amazon', 'alexa', 'voice'],
                category: createdCategories[3]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1543512214-318c7553f230?w=500' 
            },
            { 
                name: 'Philips Hue Smart Bulbs', 
                description: 'Color-changing smart LED bulbs', 
                price: 199, 
                brand: 'Philips',
                rating: 4.5,
                views: 650,
                stock: 80,
                tags: ['smart-bulbs', 'philips', 'hue', 'led'],
                category: createdCategories[3]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=500' 
            },

            // Sports (12 products)
            { 
                name: 'Nike Running Shoes', 
                description: 'Lightweight running shoes with cushioning', 
                price: 130, 
                brand: 'Nike',
                rating: 4.4,
                views: 1850,
                isFeatured: true,
                stock: 75,
                tags: ['running', 'nike', 'shoes', 'lightweight'],
                category: createdCategories[4]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500' 
            },
            { 
                name: 'Yoga Mat Premium', 
                description: 'Non-slip exercise mat with carrying strap', 
                price: 45, 
                rating: 4.2,
                views: 750,
                stock: 120,
                tags: ['yoga', 'mat', 'exercise', 'non-slip'],
                category: createdCategories[4]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500' 
            },
            { 
                name: 'Adjustable Dumbbells', 
                description: 'Space-saving adjustable weight set', 
                price: 299, 
                rating: 4.5,
                views: 680,
                stock: 30,
                tags: ['dumbbells', 'adjustable', 'weights', 'fitness'],
                category: createdCategories[4]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500' 
            },
            { 
                name: 'Resistance Bands Set', 
                description: 'Complete resistance training kit', 
                price: 35, 
                rating: 4.1,
                views: 920,
                stock: 90,
                tags: ['resistance-bands', 'training', 'portable', 'fitness'],
                category: createdCategories[4]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500' 
            },
            { 
                name: 'Basketball', 
                description: 'Official size basketball for indoor/outdoor', 
                price: 29, 
                rating: 4.0,
                views: 850,
                stock: 60,
                tags: ['basketball', 'sports', 'official', 'indoor-outdoor'],
                category: createdCategories[4]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500' 
            },

            // Beauty (8 products)
            { 
                name: 'Skincare Set Complete', 
                description: 'Complete daily skincare routine with cleanser, toner, moisturizer', 
                price: 75, 
                originalPrice: 95,
                rating: 4.3,
                views: 920,
                isOnSale: true,
                stock: 55,
                tags: ['skincare', 'beauty', 'routine', 'daily'],
                category: createdCategories[5]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500' 
            },
            { 
                name: 'Professional Hair Dryer', 
                description: 'Professional ionic hair dryer with multiple attachments', 
                price: 85, 
                rating: 4.1,
                views: 680,
                stock: 40,
                tags: ['hairdryer', 'professional', 'ionic', 'beauty'],
                category: createdCategories[5]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=500' 
            },
            { 
                name: 'Makeup Brush Set', 
                description: 'Professional 12-piece makeup brush collection', 
                price: 55, 
                rating: 4.4,
                views: 780,
                stock: 70,
                tags: ['makeup', 'brushes', 'professional', 'collection'],
                category: createdCategories[5]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500' 
            },
            { 
                name: 'Perfume Collection', 
                description: 'Set of 5 travel-size premium perfumes', 
                price: 120, 
                rating: 4.2,
                views: 650,
                stock: 35,
                tags: ['perfume', 'collection', 'travel-size', 'premium'],
                category: createdCategories[5]._id, 
                imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=500' 
            }
        ];

        // Add more products programmatically to reach 100+ products
        const additionalProducts = [];
        
        // Generate more Electronics products
        for (let i = 1; i <= 10; i++) {
            additionalProducts.push({
                name: `Gaming Mouse ${i}`,
                description: `High-precision gaming mouse with RGB lighting`,
                price: 59 + (i * 5),
                brand: ['Logitech', 'Razer', 'SteelSeries'][i % 3],
                rating: 4.0 + (Math.random() * 0.8),
                views: Math.floor(Math.random() * 1000) + 500,
                stock: Math.floor(Math.random() * 50) + 20,
                tags: ['gaming', 'mouse', 'rgb', 'precision'],
                category: createdCategories[0]._id,
                imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500'
            });
        }

        // Generate more Clothing products
        for (let i = 1; i <= 8; i++) {
            additionalProducts.push({
                name: `Summer T-Shirt ${i}`,
                description: `Comfortable summer t-shirt in various colors`,
                price: 19 + (i * 3),
                brand: ['Zara', 'H&M', 'Uniqlo'][i % 3],
                rating: 3.8 + (Math.random() * 0.6),
                views: Math.floor(Math.random() * 800) + 300,
                stock: Math.floor(Math.random() * 100) + 50,
                tags: ['t-shirt', 'summer', 'casual', 'comfortable'],
                category: createdCategories[2]._id,
                imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'
            });
        }

        // Generate more Books
        for (let i = 1; i <= 7; i++) {
            additionalProducts.push({
                name: `Programming Book ${i}`,
                description: `Essential programming concepts and best practices`,
                price: 29 + (i * 4),
                rating: 4.0 + (Math.random() * 0.7),
                views: Math.floor(Math.random() * 600) + 200,
                stock: Math.floor(Math.random() * 80) + 30,
                tags: ['programming', 'coding', 'software', 'development'],
                category: createdCategories[1]._id,
                imageUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500'
            });
        }

        // Generate more Home & Garden products
        for (let i = 1; i <= 6; i++) {
            additionalProducts.push({
                name: `Kitchen Appliance ${i}`,
                description: `Modern kitchen appliance for everyday cooking`,
                price: 79 + (i * 15),
                brand: ['Philips', 'Bosch', 'KitchenAid'][i % 3],
                rating: 4.1 + (Math.random() * 0.6),
                views: Math.floor(Math.random() * 700) + 400,
                stock: Math.floor(Math.random() * 40) + 15,
                tags: ['kitchen', 'appliance', 'cooking', 'modern'],
                category: createdCategories[3]._id,
                imageUrl: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=500'
            });
        }

        // Combine all products
        const allProducts = [...products, ...additionalProducts];

        await Product.insertMany(allProducts);
        console.log('Products seeded');

        console.log(`✅ Database seeded successfully!`);
        console.log(`📊 Created ${categories.length} categories and ${allProducts.length} products`);

    } catch (error) {
        console.error('❌ Error seeding database:', error);
    } finally {
        await mongoose.connection.close();
    }
};

seedDatabase();