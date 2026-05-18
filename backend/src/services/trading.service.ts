import prisma from '../config/prisma';
import { getQuote } from './market.service';
import {
  NotFoundError,
  InsufficientFundsError,
  InsufficientAssetsError,
  ExternalServiceError,
  BadRequestError,
} from '../utils/errors';

export const buyStock = async (userId: string, ticker: string, quantity: number) => {
  // 1. Get market price OUTSIDE transaction to prevent DB timeout
  let quote;
  try {
    quote = await getQuote(ticker);
  } catch (error) {
    throw new ExternalServiceError(`Failed to get price for ${ticker}`);
  }
  const rawPrice = quote.c;
  if (!rawPrice || rawPrice <= 0) {
    throw new ExternalServiceError(`Invalid price received for ${ticker}`);
  }

  return await prisma.$transaction(async (tx) => {
    // 2. Get user
    const user = await tx.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new NotFoundError('User not found');

    let pricePerUnit = rawPrice;

    if (user.preferredCurrency === 'EUR') {
      pricePerUnit = pricePerUnit * 0.92;
    }

    const totalAmount = pricePerUnit * quantity;

    // 3. Validate solvency
    if (user.cashBalance.toNumber() < totalAmount) {
      throw new InsufficientFundsError(
        `Insufficient funds. Required: $${totalAmount.toFixed(2)}, Available: $${user.cashBalance.toNumber().toFixed(2)}`
      );
    }

    // 4. Update user's cash
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        cashBalance: { decrement: totalAmount }
      }
    });

    // 5. Update holdings and calculate PUMP (Prix Unitaire Moyen Pondéré)
    const existingHolding = await tx.holding.findUnique({
      where: { userId_ticker: { userId, ticker } }
    });

    let updatedHolding;
    if (existingHolding) {
      const oldCost = existingHolding.avgBuyPrice.toNumber() * existingHolding.quantity.toNumber();
      const newTotalQuantity = existingHolding.quantity.toNumber() + quantity;
      const newAvgPrice = (oldCost + totalAmount) / newTotalQuantity;

      updatedHolding = await tx.holding.update({
        where: { id: existingHolding.id },
        data: {
          quantity: { increment: quantity },
          avgBuyPrice: newAvgPrice
        }
      });
    } else {
      updatedHolding = await tx.holding.create({
        data: {
          userId,
          ticker,
          quantity,
          avgBuyPrice: pricePerUnit
        }
      });
    }

    // 6. Record transaction
    const transactionRecord = await tx.transaction.create({
      data: {
        userId,
        ticker,
        type: 'BUY',
        quantity,
        pricePerUnit,
        totalAmount,
        currency: user.preferredCurrency
      }
    });

    return {
      transaction: transactionRecord,
      holding: updatedHolding,
      newCashBalance: updatedUser.cashBalance
    };
  });
};

export const sellStock = async (userId: string, ticker: string, quantity: number) => {
  // 1. Get market price OUTSIDE transaction to prevent DB timeout
  let quote;
  try {
    quote = await getQuote(ticker);
  } catch (error) {
    throw new ExternalServiceError(`Failed to get price for ${ticker}`);
  }
  const rawPrice = quote.c;
  if (!rawPrice || rawPrice <= 0) {
    throw new ExternalServiceError(`Invalid price received for ${ticker}`);
  }

  return await prisma.$transaction(async (tx) => {
    // 2. Get user
    const user = await tx.user.findUnique({
      where: { id: userId },
    });
    if (!user) throw new NotFoundError('User not found');

    // 3. Verify holding
    const holding = await tx.holding.findUnique({
      where: { userId_ticker: { userId, ticker } }
    });

    if (!holding || holding.quantity.toNumber() < quantity) {
      throw new InsufficientAssetsError(
        `Insufficient ${ticker} shares. Available: ${holding?.quantity.toNumber() ?? 0}, Requested: ${quantity}`
      );
    }

    let pricePerUnit = rawPrice;

    if (user.preferredCurrency === 'EUR') {
      pricePerUnit = pricePerUnit * 0.92;
    }

    const totalAmount = pricePerUnit * quantity;

    // 3. Update user's cash
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        cashBalance: { increment: totalAmount }
      }
    });

    // 4. Update holding
    let updatedHolding;
    if (holding.quantity.toNumber() === quantity) {
      await tx.holding.delete({ where: { id: holding.id } });
      updatedHolding = null;
    } else {
      updatedHolding = await tx.holding.update({
        where: { id: holding.id },
        data: {
          quantity: { decrement: quantity }
        }
      });
    }

    // 5. Record transaction
    const transactionRecord = await tx.transaction.create({
      data: {
        userId,
        ticker,
        type: 'SELL',
        quantity,
        pricePerUnit,
        totalAmount,
        currency: user.preferredCurrency
      }
    });

    return {
      transaction: transactionRecord,
      holding: updatedHolding,
      newCashBalance: updatedUser.cashBalance
    };
  });
};
