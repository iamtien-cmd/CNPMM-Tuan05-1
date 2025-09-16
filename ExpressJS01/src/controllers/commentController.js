const mongoose = require('mongoose');
const Comment = require('../models/comment');
const Interaction = require('../models/interaction');

const addComment = async (req, res) => {
    try {
        const { productId, text, rating } = req.body;
        const userId = req.user?._id;

        console.log('addComment called:', { userId, productId, text: text?.substring(0, 50), rating, hasUser: !!req.user });

        if (!req.user || !userId) {
            console.log('No user found in request');
            return res.status(401).json({ message: 'User not authenticated' });
        }

        // Validate request body
        if (!productId || !text || rating === undefined) {
            console.log('Validation failed: Missing required fields');
            return res.status(400).json({
                message: 'Missing required fields: productId, text, and rating are required'
            });
        }

        if (typeof rating !== 'number' || rating < 1 || rating > 5) {
            console.log('Validation failed: Invalid rating', { rating });
            return res.status(400).json({
                message: 'Rating must be a number between 1 and 5'
            });
        }

        if (typeof text !== 'string' || text.trim().length === 0) {
            console.log('Validation failed: Empty comment text');
            return res.status(400).json({
                message: 'Comment text cannot be empty'
            });
        }

        // Create comment
        const comment = new Comment({
            user: userId,
            product: productId,
            text: text.trim(),
            rating
        });

        console.log('Saving comment...');
        const savedComment = await comment.save();
        console.log('Comment saved successfully:', savedComment._id);

        // Update interaction to mark as commented
        console.log('Updating interaction for comment...');
        let interaction = await Interaction.findOne({ userId, productId });
        if (interaction) {
            interaction.commented = true;
            console.log('Updated existing interaction to commented');
        } else {
            interaction = new Interaction({
                userId,
                productId,
                commented: true
            });
            console.log('Created new interaction with commented flag');
        }
        const savedInteraction = await interaction.save();
        console.log('Interaction saved successfully:', savedInteraction._id);

        res.status(201).json({ message: 'Comment added successfully', comment: savedComment });
    } catch (error) {
        console.error('Error adding comment:', {
            error: error.message,
            stack: error.stack,
            userId: req.user?._id,
            productId: req.body?.productId,
            requestBody: req.body
        });
        res.status(500).json({ message: 'Error adding comment', error: error.message });
    }
};

const getComments = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!productId) {
            return res.status(400).json({
                message: 'Product ID is required'
            });
        }

        // Validate productId is a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                message: 'Invalid product ID format'
            });
        }

        const comments = await Comment.find({ product: productId })
            .populate('user', 'name')
            .sort({ _id: -1 });

        res.status(200).json(comments);
    } catch (error) {
        console.error('Error fetching comments:', {
            error: error.message,
            stack: error.stack,
            productId: req.params?.productId
        });
        res.status(500).json({ message: 'Error fetching comments', error: error.message });
    }
};

module.exports = {
    addComment,
    getComments
};
