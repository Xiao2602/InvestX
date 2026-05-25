"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const auth_utils_1 = require("../utils/auth.utils");
const prisma_1 = __importDefault(require("../config/prisma"));
const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Unauthorized: No token provided' });
        }
        const token = authHeader.split(' ')[1];
        const decoded = (0, auth_utils_1.verifyAccessToken)(token);
        if (!decoded || !decoded.userId) {
            return res.status(401).json({ error: 'Unauthorized: Invalid token' });
        }
        const user = await prisma_1.default.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                email: true,
                username: true,
                cashBalance: true,
                preferredCurrency: true
            }
        });
        if (!user) {
            return res.status(401).json({ error: 'Unauthorized: User not found' });
        }
        req.user = user;
        next();
    }
    catch (error) {
        res.status(401).json({ error: 'Unauthorized: ' + error.message });
    }
};
exports.authMiddleware = authMiddleware;
