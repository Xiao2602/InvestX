"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshToken = exports.login = exports.register = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const auth_utils_1 = require("../utils/auth.utils");
const register = async (req, res) => {
    try {
        const { email, username, password } = req.body;
        // Check if user already exists
        const existingUser = await prisma_1.default.user.findFirst({
            where: {
                OR: [{ email }, { username }]
            }
        });
        if (existingUser) {
            const field = existingUser.email === email ? 'email' : 'username';
            return res.status(409).json({
                error: `A user with this ${field} already exists`,
                code: 'CONFLICT',
            });
        }
        // Hash password
        const passwordHash = await (0, auth_utils_1.hashPassword)(password);
        // Create user with initial capital
        const user = await prisma_1.default.user.create({
            data: {
                email,
                username,
                passwordHash,
                cashBalance: 100000.00,
            }
        });
        // Generate tokens
        const accessToken = (0, auth_utils_1.generateAccessToken)(user.id);
        const refreshToken = (0, auth_utils_1.generateRefreshToken)(user.id);
        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                cashBalance: user.cashBalance
            },
            accessToken,
            refreshToken
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.register = register;
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Find user
        const user = await prisma_1.default.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password', code: 'INVALID_CREDENTIALS' });
        }
        // Check password
        const isPasswordValid = await (0, auth_utils_1.comparePassword)(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid email or password', code: 'INVALID_CREDENTIALS' });
        }
        // Generate tokens
        const accessToken = (0, auth_utils_1.generateAccessToken)(user.id);
        const refreshToken = (0, auth_utils_1.generateRefreshToken)(user.id);
        res.status(200).json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                cashBalance: user.cashBalance
            },
            accessToken,
            refreshToken
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message, code: 'INTERNAL_ERROR' });
    }
};
exports.login = login;
const refreshToken = async (req, res) => {
    try {
        const { refreshToken: token } = req.body;
        // Verify refresh token
        const decoded = (0, auth_utils_1.verifyRefreshToken)(token);
        if (!decoded || !decoded.userId) {
            return res.status(401).json({ error: 'Invalid refresh token', code: 'INVALID_TOKEN' });
        }
        // Verify user still exists
        const user = await prisma_1.default.user.findUnique({ where: { id: decoded.userId } });
        if (!user) {
            return res.status(401).json({ error: 'User not found', code: 'USER_NOT_FOUND' });
        }
        // Generate new token pair (token rotation)
        const newAccessToken = (0, auth_utils_1.generateAccessToken)(user.id);
        const newRefreshToken = (0, auth_utils_1.generateRefreshToken)(user.id);
        res.status(200).json({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        });
    }
    catch (error) {
        res.status(401).json({ error: 'Invalid or expired refresh token', code: 'INVALID_TOKEN' });
    }
};
exports.refreshToken = refreshToken;
