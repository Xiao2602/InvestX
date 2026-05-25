"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPassword = exports.updateAvatar = exports.changePassword = exports.updateProfile = exports.getProfile = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const auth_utils_1 = require("../utils/auth.utils");
const currency_1 = require("../utils/currency");
const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await prisma_1.default.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                username: true,
                avatarUrl: true,
                cashBalance: true,
                preferredCurrency: true,
                createdAt: true
            }
        });
        res.json(user);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { username, email, preferredCurrency } = req.body;
        const currentUser = await prisma_1.default.user.findUnique({ where: { id: userId } });
        if (!currentUser)
            throw new Error('User not found');
        let cashBalanceData = {};
        if (preferredCurrency && preferredCurrency !== currentUser.preferredCurrency) {
            const currentCash = currentUser.cashBalance.toNumber();
            const newCash = (0, currency_1.convertBetweenCurrencies)(currentCash, currentUser.preferredCurrency, preferredCurrency);
            cashBalanceData = { cashBalance: newCash };
        }
        const updatedUser = await prisma_1.default.user.update({
            where: { id: userId },
            data: {
                username: username || undefined,
                email: email || undefined,
                preferredCurrency: preferredCurrency || undefined,
                ...cashBalanceData
            },
            select: {
                id: true,
                email: true,
                username: true,
                preferredCurrency: true,
                cashBalance: true
            }
        });
        res.json({ message: 'Profile updated successfully', user: updatedUser });
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.updateProfile = updateProfile;
const changePassword = async (req, res) => {
    try {
        const userId = req.user.id;
        const { oldPassword, newPassword } = req.body;
        const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        const isMatch = await (0, auth_utils_1.comparePassword)(oldPassword, user.passwordHash);
        if (!isMatch)
            return res.status(400).json({ error: 'Incorrect old password' });
        const newPasswordHash = await (0, auth_utils_1.hashPassword)(newPassword);
        await prisma_1.default.user.update({
            where: { id: userId },
            data: { passwordHash: newPasswordHash }
        });
        res.json({ message: 'Password changed successfully' });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.changePassword = changePassword;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const updateAvatar = async (req, res) => {
    try {
        const userId = req.user.id;
        const { avatarData } = req.body;
        let finalAvatarUrl = '';
        if (avatarData && avatarData.startsWith('data:image')) {
            const matches = avatarData.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
            if (matches && matches.length === 3) {
                const ext = matches[1];
                const base64Data = matches[2];
                const buffer = Buffer.from(base64Data, 'base64');
                const fileName = `avatar-${userId}-${Date.now()}.${ext}`;
                const uploadDir = path_1.default.join(__dirname, '../../public/uploads');
                const uploadPath = path_1.default.join(uploadDir, fileName);
                // Ensure directory exists
                await promises_1.default.mkdir(uploadDir, { recursive: true });
                await promises_1.default.writeFile(uploadPath, buffer);
                finalAvatarUrl = `${req.protocol}://${req.get('host')}/uploads/${fileName}`;
            }
            else {
                return res.status(400).json({ error: 'Invalid image format' });
            }
        }
        else {
            return res.status(400).json({ error: 'Missing avatar data' });
        }
        await prisma_1.default.user.update({
            where: { id: userId },
            data: { avatarUrl: finalAvatarUrl }
        });
        res.json({ message: 'Avatar updated successfully', avatarUrl: finalAvatarUrl });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.updateAvatar = updateAvatar;
const verifyPassword = async (req, res) => {
    try {
        const userId = req.user.id;
        const { password } = req.body;
        const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        const isMatch = await (0, auth_utils_1.comparePassword)(password, user.passwordHash);
        if (!isMatch)
            return res.status(400).json({ error: 'Incorrect password' });
        res.json({ message: 'Password verified' });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.verifyPassword = verifyPassword;
