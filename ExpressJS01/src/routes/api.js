const express = require('express');
const productController = require('../controllers/productController');
const { addRecentlyViewed, getRecentlyViewed } = require('../controllers/interactionController');

const { createUser, handleLogin, getUser, getAccount } = require('../controllers/userController');
const {
    getProducts,
    getCategories,
    getProductById,
    getSearchSuggestions,
    getFilterOptions,
    incrementProductViews,
    getSimilarProducts
} = require('../controllers/productController');
const auth = require('../middleware/auth');
const delay = require('../middleware/delay');
const { toggleFavorite, getFavoriteProducts } = require('../controllers/interactionController');
const { addComment, getComments } = require('../controllers/commentController');
const { createOrder, getUserOrders } = require('../controllers/orderController');

const routerAPI = express.Router();

// routerAPI.all("*", auth); // Tạm comment dòng này

routerAPI.get("/", (req, res) => {
    return res.status(200).json("Hello world api");
});

// User routes
routerAPI.post("/register", createUser);
routerAPI.post("/login", handleLogin);
routerAPI.get("/user", getUser);
routerAPI.get("/account", delay, getAccount);

// Product routes

routerAPI.get("/products", getProducts);
routerAPI.get("/products/search-suggestions", getSearchSuggestions);
routerAPI.get("/products/filter-options", getFilterOptions);
routerAPI.get("/products/recently-viewed", auth, getRecentlyViewed);
routerAPI.get("/products/:id", getProductById);
routerAPI.get("/products/:id/similar", getSimilarProducts);
routerAPI.post("/products/:id/view", incrementProductViews);

// Category routes
routerAPI.get("/categories", getCategories);

// Favorite routes
routerAPI.post("/products/:productId/favorite", auth, toggleFavorite);
routerAPI.get("/favorites", auth, getFavoriteProducts);

// Recently viewed routes
routerAPI.post("/products/:productId/view", auth, addRecentlyViewed);

// Comment routes
routerAPI.post("/comments", auth, addComment);
routerAPI.get("/comments/:productId", getComments);

// Order routes
routerAPI.post("/orders", auth, createOrder);
routerAPI.get("/orders", auth, getUserOrders);

module.exports = routerAPI;
