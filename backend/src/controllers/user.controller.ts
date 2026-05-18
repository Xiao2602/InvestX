import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma';
import { hashPassword, comparePassword } from '../utils/auth.utils';

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const user = await prisma.user.findUnique({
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { username, email, preferredCurrency } = req.body;

    const currentUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!currentUser) throw new Error('User not found');

    let cashBalanceData = {};

    if (preferredCurrency && preferredCurrency !== currentUser.preferredCurrency) {
      const currentCash = currentUser.cashBalance.toNumber();
      // Exchange rates relative to USD
      // Since Finnhub is in USD, we use USD as base.
      // If changing from USD to EUR: * 0.92
      // If changing from EUR to USD: / 0.92
      const USD_TO_EUR = 0.92;
      
      let newCash = currentCash;
      if (currentUser.preferredCurrency === 'USD' && preferredCurrency === 'EUR') {
        newCash = currentCash * USD_TO_EUR;
      } else if (currentUser.preferredCurrency === 'EUR' && preferredCurrency === 'USD') {
        newCash = currentCash / USD_TO_EUR;
      }
      
      cashBalanceData = { cashBalance: newCash };
    }

    const updatedUser = await prisma.user.update({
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
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { oldPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isMatch = await comparePassword(oldPassword, user.passwordHash);
    if (!isMatch) return res.status(400).json({ error: 'Incorrect old password' });

    const newPasswordHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash }
    });

    res.json({ message: 'Password changed successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateAvatar = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { avatarUrl } = req.body;

    await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl }
    });

    res.json({ message: 'Avatar updated successfully', avatarUrl });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
