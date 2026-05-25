"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const news_controller_1 = require("../controllers/news.controller");
const router = (0, express_1.Router)();
router.get('/sentiment/:ticker', news_controller_1.getSentiment);
exports.default = router;
