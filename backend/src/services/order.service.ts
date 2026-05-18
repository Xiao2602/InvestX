import prisma from '../config/prisma';
import { getQuote } from './market.service';
import { NotFoundError, BadRequestError, ExternalServiceError } from '../utils/errors';

/**
 * Create a LIMIT order that will be checked periodically.
 */
export const createLimitOrder = async (
  userId: string,
  ticker: string,
  side: 'BUY' | 'SELL',
  quantity: number,
  limitPrice: number
) => {
  // Validate user
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError('User not found');

  // For BUY orders, verify user has enough funds at limit price
  if (side === 'BUY') {
    const requiredFunds = limitPrice * quantity;
    if (user.cashBalance.toNumber() < requiredFunds) {
      throw new BadRequestError(
        `Insufficient funds for limit order. Required: $${requiredFunds.toFixed(2)}, Available: $${user.cashBalance.toNumber().toFixed(2)}`
      );
    }
  }

  // For SELL orders, verify user has enough holdings
  if (side === 'SELL') {
    const holding = await prisma.holding.findUnique({
      where: { userId_ticker: { userId, ticker } }
    });
    if (!holding || holding.quantity.toNumber() < quantity) {
      throw new BadRequestError(
        `Insufficient ${ticker} shares for limit sell order`
      );
    }
  }

  const order = await prisma.order.create({
    data: {
      userId,
      ticker,
      side,
      orderType: 'LIMIT',
      quantity,
      limitPrice,
      status: 'PENDING',
    }
  });

  return order;
};

/**
 * Cancel a pending order.
 */
export const cancelOrder = async (userId: string, orderId: string) => {
  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) throw new NotFoundError('Order not found');
  if (order.userId !== userId) throw new NotFoundError('Order not found');
  if (order.status !== 'PENDING') {
    throw new BadRequestError(`Cannot cancel order with status: ${order.status}`);
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status: 'CANCELLED' }
  });

  return updated;
};

/**
 * Get all orders for a user, optionally filtered by status.
 */
export const getUserOrders = async (userId: string, status?: string) => {
  const where: any = { userId };
  if (status) where.status = status;

  return await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
};

/**
 * Check and execute pending limit orders.
 * This is called periodically by a cron job.
 */
export const executePendingOrders = async () => {
  const pendingOrders = await prisma.order.findMany({
    where: { status: 'PENDING' }
  });

  let executedCount = 0;

  for (const order of pendingOrders) {
    try {
      const quote = await getQuote(order.ticker);
      const currentPrice = quote.c;
      if (!currentPrice) continue;

      let shouldExecute = false;

      if (order.side === 'BUY' && currentPrice <= order.limitPrice!.toNumber()) {
        shouldExecute = true;
      } else if (order.side === 'SELL' && currentPrice >= order.limitPrice!.toNumber()) {
        shouldExecute = true;
      }

      if (shouldExecute) {
        await executeOrder(order, currentPrice);
        executedCount++;
      }
    } catch (error) {
      console.error(`Error processing order ${order.id}:`, error);
    }
  }

  return { checked: pendingOrders.length, executed: executedCount };
};

/**
 * Execute a single limit order at the given price.
 */
const executeOrder = async (order: any, executionPrice: number) => {
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: order.userId } });
    if (!user) return;

    const quantity = order.quantity.toNumber();
    const totalAmount = executionPrice * quantity;

    if (order.side === 'BUY') {
      // Verify solvency
      if (user.cashBalance.toNumber() < totalAmount) {
        await tx.order.update({
          where: { id: order.id },
          data: { status: 'CANCELLED' }
        });
        return;
      }

      // Debit cash
      await tx.user.update({
        where: { id: order.userId },
        data: { cashBalance: { decrement: totalAmount } }
      });

      // Update holdings with PUMP
      const existingHolding = await tx.holding.findUnique({
        where: { userId_ticker: { userId: order.userId, ticker: order.ticker } }
      });

      if (existingHolding) {
        const oldCost = existingHolding.avgBuyPrice.toNumber() * existingHolding.quantity.toNumber();
        const newTotalQuantity = existingHolding.quantity.toNumber() + quantity;
        const newAvgPrice = (oldCost + totalAmount) / newTotalQuantity;

        await tx.holding.update({
          where: { id: existingHolding.id },
          data: { quantity: { increment: quantity }, avgBuyPrice: newAvgPrice }
        });
      } else {
        await tx.holding.create({
          data: {
            userId: order.userId,
            ticker: order.ticker,
            quantity,
            avgBuyPrice: executionPrice
          }
        });
      }
    } else {
      // SELL
      const holding = await tx.holding.findUnique({
        where: { userId_ticker: { userId: order.userId, ticker: order.ticker } }
      });

      if (!holding || holding.quantity.toNumber() < quantity) {
        await tx.order.update({
          where: { id: order.id },
          data: { status: 'CANCELLED' }
        });
        return;
      }

      // Credit cash
      await tx.user.update({
        where: { id: order.userId },
        data: { cashBalance: { increment: totalAmount } }
      });

      // Update holdings
      if (holding.quantity.toNumber() === quantity) {
        await tx.holding.delete({ where: { id: holding.id } });
      } else {
        await tx.holding.update({
          where: { id: holding.id },
          data: { quantity: { decrement: quantity } }
        });
      }
    }

    // Record transaction
    await tx.transaction.create({
      data: {
        userId: order.userId,
        ticker: order.ticker,
        type: order.side,
        quantity,
        pricePerUnit: executionPrice,
        totalAmount,
        currency: 'USD'
      }
    });

    // Mark order as filled
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'FILLED', filledQuantity: quantity }
    });
  });
};
