const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class AnalyticsService {
  async getDashboardMetrics() {
    // 1. Total Sales (Current Month)
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const salesThisMonth = await prisma.sale.aggregate({
      where: {
        date: { gte: startOfMonth },
        status: 'COMPLETED'
      },
      _sum: { grandTotal: true }
    });
    const totalSales = salesThisMonth._sum.grandTotal || 0;

    // 2. Inventory Items
    const totalProducts = await prisma.product.count({
      where: { deletedAt: null }
    });

    // 3. Low Stock Items
    // We fetch items where currentStock <= minimumStock
    const lowStockItems = await prisma.product.findMany({
      where: {
        deletedAt: null,
        currentStock: {
          lte: prisma.product.fields.minimumStock
        }
      },
      take: 5,
      orderBy: { currentStock: 'asc' }
    });
    
    // Total count of low stock
    const lowStockCount = await prisma.product.count({
      where: {
        deletedAt: null,
        currentStock: {
          lte: prisma.product.fields.minimumStock
        }
      }
    });

    // 4. Active Customers Count
    const activeCustomers = await prisma.customer.count({
      where: { deletedAt: null }
    });

    // 5. Recent Sales for Chart (Last 7 Days)
    const startOf7DaysAgo = new Date(now);
    startOf7DaysAgo.setDate(startOf7DaysAgo.getDate() - 6);
    startOf7DaysAgo.setHours(0, 0, 0, 0);

    const recentSalesData = await prisma.sale.groupBy({
      by: ['date'],
      where: {
        date: { gte: startOf7DaysAgo },
        status: 'COMPLETED'
      },
      _sum: { grandTotal: true }
    });

    // Transform into a daily array
    // Note: Prisma groupBy date returns full datetime, we need to bucket by day.
    const allSalesLast7Days = await prisma.sale.findMany({
      where: {
        date: { gte: startOf7DaysAgo },
        status: 'COMPLETED'
      },
      select: {
        date: true,
        grandTotal: true
      }
    });

    const salesByDay = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOf7DaysAgo);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      salesByDay[dateStr] = 0;
    }

    allSalesLast7Days.forEach(sale => {
      const dateStr = sale.date.toISOString().split('T')[0];
      if (salesByDay[dateStr] !== undefined) {
        salesByDay[dateStr] += Number(sale.grandTotal);
      }
    });

    const chartData = Object.keys(salesByDay).map(date => ({
      date,
      revenue: salesByDay[date]
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    // Also get the latest 5 transactions for the activity feed
    const recentTransactions = await prisma.sale.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      include: {
        customer: true
      }
    });

    return {
      totalSales,
      totalProducts,
      lowStockCount,
      activeCustomers,
      chartData,
      lowStockItems,
      recentTransactions
    };
  }
}

module.exports = new AnalyticsService();
