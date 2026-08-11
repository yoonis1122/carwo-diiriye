const prisma = require('../config/prisma');

class ReportService {
  async getReportData({ startDate, endDate, reportType = 'all' }) {
    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(new Date(endDate).setHours(23, 59, 59, 999)) : new Date();

    // 1. Sales Report Data
    const sales = await prisma.sale.findMany({
      where: {
        date: { gte: start, lte: end },
        deletedAt: null
      },
      include: {
        customer: { select: { name: true, phone: true } },
        user: { select: { firstName: true, lastName: true } },
        items: {
          include: {
            product: { select: { name: true, purchasePrice: true, sellingPrice: true } }
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    let totalSalesRevenue = 0;
    let totalTax = 0;
    let totalDiscount = 0;
    let totalCogs = 0;
    const paymentMethodBreakdown = { CASH: 0, EVC_PLUS: 0, SAHAL: 0, EDAHAB: 0, WAAFI: 0, OTHER: 0 };

    sales.forEach(sale => {
      totalSalesRevenue += Number(sale.grandTotal);
      totalTax += Number(sale.taxAmount || 0);
      totalDiscount += Number(sale.discount || 0);

      const method = sale.paymentMethod || 'CASH';
      if (paymentMethodBreakdown[method] !== undefined) {
        paymentMethodBreakdown[method] += Number(sale.grandTotal);
      } else {
        paymentMethodBreakdown.OTHER += Number(sale.grandTotal);
      }

      sale.items.forEach(item => {
        const cost = Number(item.product?.purchasePrice || 0);
        totalCogs += cost * item.quantity;
      });
    });

    const totalOrdersCount = sales.length;
    const averageOrderValue = totalOrdersCount > 0 ? (totalSalesRevenue / totalOrdersCount) : 0;
    const grossProfit = totalSalesRevenue - totalCogs;

    // 2. Expenses Report Data
    const expenses = await prisma.expense.findMany({
      where: {
        date: { gte: start, lte: end },
        deletedAt: null
      },
      include: {
        category: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } }
      },
      orderBy: { date: 'desc' }
    });

    let totalExpensesAmount = 0;
    const expenseCategoryBreakdown = {};

    expenses.forEach(exp => {
      const amt = Number(exp.amount);
      totalExpensesAmount += amt;
      const catName = exp.category?.name || 'General';
      expenseCategoryBreakdown[catName] = (expenseCategoryBreakdown[catName] || 0) + amt;
    });

    const netProfit = grossProfit - totalExpensesAmount;
    const profitMargin = totalSalesRevenue > 0 ? ((netProfit / totalSalesRevenue) * 100) : 0;

    // 3. Purchases Report Data
    const purchases = await prisma.purchase.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        deletedAt: null
      },
      include: {
        supplier: { select: { companyName: true, name: true } },
        user: { select: { firstName: true, lastName: true } },
        items: {
          include: {
            product: { select: { name: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    let totalPurchasesAmount = 0;
    let totalPurchasesPaid = 0;
    let totalPurchasesDue = 0;

    purchases.forEach(p => {
      totalPurchasesAmount += Number(p.grandTotal);
      totalPurchasesPaid += Number(p.paidAmount || 0);
      totalPurchasesDue += Number(p.dueAmount || 0);
    });

    // 4. Inventory Valuation & Stock Summary
    const products = await prisma.product.findMany({
      where: { deletedAt: null },
      include: {
        category: { select: { name: true } }
      }
    });

    let totalStockValueCost = 0;
    let totalStockValueRetail = 0;
    let totalStockCount = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    products.forEach(p => {
      const stock = p.currentStock || 0;
      const cost = Number(p.purchasePrice || 0);
      const retail = Number(p.sellingPrice || 0);

      totalStockCount += stock;
      totalStockValueCost += cost * stock;
      totalStockValueRetail += retail * stock;

      if (stock <= 0) outOfStockCount++;
      else if (stock <= (p.minimumStock || 10)) lowStockCount++;
    });

    const expectedStockProfit = totalStockValueRetail - totalStockValueCost;

    return {
      dateRange: { start, end },
      salesSummary: {
        totalOrdersCount,
        totalSalesRevenue,
        totalTax,
        totalDiscount,
        averageOrderValue,
        paymentMethodBreakdown
      },
      pnlSummary: {
        totalSalesRevenue,
        totalCogs,
        grossProfit,
        totalExpensesAmount,
        netProfit,
        profitMargin
      },
      purchasesSummary: {
        totalPurchasesCount: purchases.length,
        totalPurchasesAmount,
        totalPurchasesPaid,
        totalPurchasesDue
      },
      inventorySummary: {
        totalProductsCount: products.length,
        totalStockCount,
        totalStockValueCost,
        totalStockValueRetail,
        expectedStockProfit,
        lowStockCount,
        outOfStockCount
      },
      salesList: sales,
      purchasesList: purchases,
      expensesList: expenses,
      productsList: products
    };
  }
}

module.exports = new ReportService();
