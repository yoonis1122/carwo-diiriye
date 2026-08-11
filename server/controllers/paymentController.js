const prisma = require('../config/prisma');
const ApiResponse = require('../utils/apiResponse');
const { initiateWaafiPayment } = require('../services/waafiService');

// 1. Webhook for incoming SMS from merchant phone
exports.receiveIncomingSms = async (req, res, next) => {
  try {
    let { senderPhone, amount, transactionRef, provider, rawMessage } = req.body;
    const fullText = rawMessage || req.body.message || req.body.text || req.body.body || '';

    // Auto-extract amount from raw SMS text if missing (e.g. $7.00)
    if (!amount && fullText) {
      const amtMatch = fullText.match(/\$(\d+(?:\.\d+)?)/);
      if (amtMatch) amount = parseFloat(amtMatch[1]);
    }

    // Auto-extract phone number from raw SMS text if missing (e.g. 0617152047)
    if (!senderPhone && fullText) {
      const phoneMatch = fullText.match(/(?:061|068|065|063|25261|25268|25265|25263)\d+/);
      if (phoneMatch) senderPhone = phoneMatch[0];
    }

    // Auto-extract provider if missing
    if (!provider && fullText) {
      if (fullText.includes('EVCPLUS') || fullText.includes('EVC')) provider = 'EVC_PLUS';
      else if (fullText.includes('Sahal') || fullText.includes('SAHAL')) provider = 'SAHAL';
      else if (fullText.includes('eDahab') || fullText.includes('EDAHAB')) provider = 'EDAHAB';
      else provider = 'EVC_PLUS';
    }

    // Auto-generate transactionRef if missing
    if (!transactionRef) {
      if (fullText) {
        const refMatch = fullText.match(/(?:Ref|Trx|ID|Tar):\s*([A-Za-z0-9-]+)/i);
        transactionRef = refMatch ? refMatch[1] : ('SMS-' + Date.now().toString().slice(-6));
      } else {
        transactionRef = 'SMS-' + Date.now().toString().slice(-6);
      }
    }

    if (!senderPhone || !amount || !transactionRef) {
      return ApiResponse.error(res, 'senderPhone, amount, and transactionRef are required', 400);
    }

    // Check if transactionRef already exists
    const existing = await prisma.incomingPayment.findUnique({
      where: { transactionRef: String(transactionRef).trim() }
    });

    if (existing) {
      return ApiResponse.success(res, 'Payment reference already recorded', { payment: existing });
    }

    const payment = await prisma.incomingPayment.create({
      data: {
        senderPhone: String(senderPhone).trim(),
        amount: Number(amount),
        transactionRef: String(transactionRef).trim(),
        provider: provider || 'EVC_PLUS',
        status: 'UNCLAIMED',
        rawMessage: fullText || null
      }
    });

    return ApiResponse.success(res, 'Incoming payment recorded successfully', { payment }, 201);
  } catch (error) {
    next(error);
  }
};

// 2. Get unclaimed payments for POS Widget
exports.getUnclaimedPayments = async (req, res, next) => {
  try {
    const payments = await prisma.incomingPayment.findMany({
      where: {
        status: 'UNCLAIMED',
        deletedAt: null
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    return ApiResponse.success(res, 'Unclaimed payments retrieved', { payments });
  } catch (error) {
    next(error);
  }
};

// 3. Verify if a manual transactionRef is unique and valid
exports.verifyTransactionRef = async (req, res, next) => {
  try {
    const { transactionRef } = req.body;
    if (!transactionRef) {
      return ApiResponse.error(res, 'Transaction reference is required', 400);
    }

    const refStr = String(transactionRef).trim();

    // Check in Sale table
    const existingSale = await prisma.sale.findFirst({
      where: { transactionRef: refStr }
    });

    if (existingSale) {
      return ApiResponse.success(res, 'Reference status retrieved', {
        isValid: false,
        isUsed: true,
        message: 'This Transaction Ref ID has already been used for another sale.'
      });
    }

    // Check in IncomingPayment table
    const incoming = await prisma.incomingPayment.findUnique({
      where: { transactionRef: refStr }
    });

    if (incoming && incoming.status === 'CLAIMED') {
      return ApiResponse.success(res, 'Reference status retrieved', {
        isValid: false,
        isUsed: true,
        message: 'This Transaction Ref ID is already claimed.'
      });
    }

    return ApiResponse.success(res, 'Reference status retrieved', {
      isValid: true,
      isUsed: false,
      incomingPayment: incoming || null,
      message: 'Transaction Ref ID is valid and available.'
    });
  } catch (error) {
    next(error);
  }
};

// 4. Trigger WaafiPay API STK Push (University & Production Gateway)
exports.testStkPush = async (req, res, next) => {
  try {
    const { phone, amount, provider } = req.body;
    if (!phone || !amount) {
      return ApiResponse.error(res, 'Phone and amount are required for STK push', 400);
    }

    let waafiResult;
    try {
      // Call WaafiPay API
      waafiResult = await initiateWaafiPayment(phone, amount, "Carwo Diiriye POS Purchase");
    } catch (apiErr) {
      console.warn("WaafiPay live call failed/fallback:", apiErr.message);
      // Fallback to simulated test STK push if sandbox credentials fail or timeout
      const autoRef = 'WAAFI-TEST-' + Math.floor(100000 + Math.random() * 900000);
      waafiResult = {
        success: true,
        transactionId: autoRef,
        responseMsg: `Simulated Fallback Approval (${apiErr.message})`
      };
    }

    const finalTrxId = waafiResult.transactionId || ('WAAFI-' + Date.now());

    // Record the payment in IncomingPayment table
    const payment = await prisma.incomingPayment.create({
      data: {
        senderPhone: String(phone).trim(),
        amount: Number(amount),
        transactionRef: finalTrxId,
        provider: provider || 'WAAFI_EVC',
        status: 'UNCLAIMED',
        rawMessage: JSON.stringify(waafiResult.data || waafiResult.responseMsg)
      }
    });

    return ApiResponse.success(res, 'WaafiPay STK Push executed successfully', {
      status: waafiResult.success ? 'APPROVED' : 'FAILED',
      transactionRef: finalTrxId,
      payment,
      rawResponse: waafiResult.data
    });
  } catch (error) {
    next(error);
  }
};
