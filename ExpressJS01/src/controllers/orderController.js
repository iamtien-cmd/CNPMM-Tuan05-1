const Order = require('../models/order');
const Interaction = require('../models/interaction');
const Product = require('../models/product');

const createOrder = async (req, res) => {
    try {
        const { products } = req.body; // products: [{ productId, quantity }]
        const userId = req.user._id;

        let total = 0;
        const orderProducts = [];

        for (const item of products) {
            const product = await Product.findById(item.productId);
            if (!product) {
                return res.status(404).json({ message: `Product ${item.productId} not found` });
            }
            total += product.price * item.quantity;
            orderProducts.push({
                product: item.productId,
                quantity: item.quantity
            });

            // Update interaction to mark as purchased
            let interaction = await Interaction.findOne({ userId, productId: item.productId });
            if (interaction) {
                interaction.isPurchased = true;
            } else {
                interaction = new Interaction({
                    userId,
                    productId: item.productId,
                    isPurchased: true
                });
            }
            await interaction.save();
        }

        const order = new Order({
            user: userId,
            products: orderProducts,
            total
        });

        await order.save();

        res.status(201).json({ message: 'Order created successfully', order });
    } catch (error) {
        res.status(500).json({ message: 'Error creating order', error: error.message });
    }
};

const getUserOrders = async (req, res) => {
    try {
        const userId = req.user._id;

        const orders = await Order.find({ user: userId })
            .populate('products.product', 'name price imageUrl')
            .sort({ createdAt: -1 });

        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error: error.message });
    }
};

module.exports = {
    createOrder,
    getUserOrders
};
