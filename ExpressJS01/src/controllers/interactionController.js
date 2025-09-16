const Interaction = require('../models/interaction');

const toggleFavorite = async (req, res) => {
    try {
        const { productId } = req.params;
        const userId = req.user?._id;

        console.log('toggleFavorite called:', { userId, productId, hasUser: !!req.user });

        if (!req.user || !userId) {
            console.log('No user found in request');
            return res.status(401).json({ message: 'User not authenticated' });
        }

        let interaction = await Interaction.findOne({ userId, productId });
        console.log('Existing interaction:', interaction);

        if (interaction) {
            interaction.isFavorite = !interaction.isFavorite;
            console.log('Toggling existing favorite:', { oldValue: !interaction.isFavorite, newValue: interaction.isFavorite });
        } else {
            interaction = new Interaction({
                userId,
                productId,
                isFavorite: true,
            });
            console.log('Creating new favorite interaction');
        }

        const savedInteraction = await interaction.save();
        console.log('Interaction saved successfully:', savedInteraction);

        res.status(200).json({ message: 'Favorite status updated successfully.', isFavorite: interaction.isFavorite });
    } catch (error) {
        console.error('Error in toggleFavorite:', {
            error: error.message,
            stack: error.stack,
            userId: req.user?._id,
            productId: req.params?.productId
        });
        res.status(500).json({ message: 'Error updating favorite status.', error: error.message });
    }
};

const getFavoriteProducts = async (req, res) => {
    try {
        const userId = req.user._id;
        const favorites = await Interaction.find({ userId, isFavorite: true }).populate('productId');
        const favoriteProducts = favorites.map(fav => fav.productId).filter(product => product !== null);
        res.status(200).json(favoriteProducts);
    } catch (error) {
        console.error('Error fetching favorite products:', {
            error: error.message,
            stack: error.stack,
            userId: req.user?._id
        });
        res.status(500).json({ message: 'Error fetching favorite products.', error: error.message });
    }
};

const addRecentlyViewed = async (req, res) => {
    try {
        const { productId } = req.params;
        const userId = req.user._id;

        let interaction = await Interaction.findOne({ userId, productId });

        if (interaction) {
            interaction.viewedAt = new Date();
        } else {
            interaction = new Interaction({
                userId,
                productId,
                viewedAt: new Date(),
            });
        }

        await interaction.save();
        res.status(200).json({ message: 'Product view recorded.' });
    } catch (error) {
        res.status(500).json({ message: 'Error recording product view.', error: error.message });
    }
};

const getRecentlyViewed = async (req, res) => {
    try {
        const userId = req.user._id;
        const recentViews = await Interaction.find({ userId, viewedAt: { $ne: null } })
            .sort({ viewedAt: -1 })
            .limit(10)
            .populate('productId');
        
        const recentlyViewedProducts = recentViews.map(view => view.productId);
        res.status(200).json(recentlyViewedProducts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching recently viewed products.', error: error.message });
    }
};
module.exports = {
    toggleFavorite,
    getFavoriteProducts,
    addRecentlyViewed,
    getRecentlyViewed
};