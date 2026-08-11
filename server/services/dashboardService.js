const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class DashboardService {
  async getSummary() {
    const now = new Date();
    
    // Date boundaries
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Start of week (Sunday as first day)
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay());
    
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Helper to calculate revenue, cogs, and expenses for a date range
    const getFinancialsForPeriod = async (startDate) => {
      // 1. Sales
      const sales = await prisma.sale.findMany({
        where: { 
          date: { gte: startDate }, 
          status: 'COMPLETED' 
        },
        include: { 
          items: { 
            include: { product: true } 
          } 
        }
      });

      let revenue = 0;
      let cogs = 0; // Cost of Goods Sold

      sales.forEach(sale => {
        revenue += Number(sale.grandTotal);
        sale.items.forEach(item => {
          cogs += Number(item.product?.purchasePrice || 0) * item.quantity;
        });
      });

      // 2. Expenses
      const expenses = await prisma.expense.findMany({
        where: { date: { gte: startDate } }
      });
      
      const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
      
      const grossProfit = revenue - cogs;
      const netProfit = grossProfit - totalExpenses;

      return { revenue, netProfit, grossProfit, totalExpenses };
    };

    // Calculate for periods
    const daily = await getFinancialsForPeriod(startOfToday);
    const weekly = await getFinancialsForPeriod(startOfWeek);
    const yearly = await getFinancialsForPeriod(startOfYear);

    // Other metrics
    const totalCustomers = await prisma.customer.count({ where: { deletedAt: null } });
    const activeInventory = await prisma.product.count({ where: { status: true, deletedAt: null } });
    
    // Accounts Receivable (AR - Customer Debt)
    const customerDebtAgg = await prisma.customer.aggregate({
      where: { deletedAt: null },
      _sum: { outstandingBalance: true }
    });
    const accountsReceivable = Number(customerDebtAgg._sum.outstandingBalance || 0);

    // Accounts Payable (AP - Supplier Debt)
    const supplierDebtAgg = await prisma.supplier.aggregate({
      where: { deletedAt: null },
      _sum: { outstandingBalance: true }
    });
    const accountsPayable = Number(supplierDebtAgg._sum.outstandingBalance || 0);

    // Top Debtor Customers
    const topDebtorCustomers = await prisma.customer.findMany({
      where: { deletedAt: null, outstandingBalance: { gt: 0 } },
      select: { id: true, name: true, phone: true, outstandingBalance: true },
      take: 5,
      orderBy: { outstandingBalance: 'desc' }
    });

    // Top Creditor Suppliers
    const topCreditorSuppliers = await prisma.supplier.findMany({
      where: { deletedAt: null, outstandingBalance: { gt: 0 } },
      select: { id: true, name: true, companyName: true, phone: true, outstandingBalance: true },
      take: 5,
      orderBy: { outstandingBalance: 'desc' }
    });

    // Low stock items
    const lowStockItems = await prisma.product.findMany({
      where: {
        status: true,
        deletedAt: null,
        currentStock: { lte: 10 }
      },
      take: 5,
      orderBy: { currentStock: 'asc' }
    });

    // Calculate charts
    // 1. Sales Trend (Last 7 Days)
    const salesTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);

      const daySales = await prisma.sale.findMany({
        where: {
          date: { gte: startOfDay, lt: endOfDay },
          status: 'COMPLETED'
        }
      });

      const total = daySales.reduce((sum, sale) => sum + Number(sale.grandTotal), 0);
      salesTrend.push({
        name: startOfDay.toLocaleDateString('en-US', { weekday: 'short' }),
        sales: total
      });
    }

    // 2. Finance Chart (Last 6 Months)
    const financeChart = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const startOfMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1);

      const monthSales = await prisma.sale.findMany({
        where: {
          date: { gte: startOfMonth, lt: endOfMonth },
          status: 'COMPLETED'
        },
        include: { items: { include: { product: true } } }
      });

      const monthExpensesList = await prisma.expense.findMany({
        where: { date: { gte: startOfMonth, lt: endOfMonth } }
      });

      let revenue = 0;
      let cogs = 0;
      monthSales.forEach(sale => {
        revenue += Number(sale.grandTotal);
        sale.items.forEach(item => {
          cogs += Number(item.product?.purchasePrice || 0) * item.quantity;
        });
      });

      const expenses = monthExpensesList.reduce((sum, exp) => sum + Number(exp.amount), 0);
      const profit = revenue - cogs - expenses;

      financeChart.push({
        name: startOfMonth.toLocaleDateString('en-US', { month: 'short' }),
        revenue: revenue,
        expenses: expenses,
        profit: profit
      });
    }

    return {
      daily,
      weekly,
      yearly,
      totalCustomers,
      activeInventory,
      accountsReceivable,
      accountsPayable,
      netCreditPosition: accountsReceivable - accountsPayable,
      topDebtorCustomers,
      topCreditorSuppliers,
      lowStockItems,
      salesTrend,
      financeChart
    };
  }
}

module.exports = new DashboardService();
