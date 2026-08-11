const axios = require('axios');
const crypto = require('crypto');

/**
 * Initiates a payment request via WaafiPay API
 * @param {string} accountNo - The customer's mobile money account number (e.g. 25261...)
 * @param {number} amount - The amount to charge
 * @param {string} description - Description of the charge
 * @returns {Promise<Object>} - The WaafiPay API response
 */
const initiateWaafiPayment = async (accountNo, amount, description = "Carwo Diiriye Purchase") => {
    try {
        const requestId = crypto.randomUUID();
        const referenceId = crypto.randomUUID();
        const timestamp = new Date().toISOString();

        // Format phone number to 252 format if local number provided (e.g. 061xxxxxxx -> 25261xxxxxxx)
        let formattedAccount = String(accountNo).trim().replace(/\D/g, '');
        if (formattedAccount.startsWith('0')) {
            formattedAccount = '252' + formattedAccount.substring(1);
        } else if (!formattedAccount.startsWith('252')) {
            formattedAccount = '252' + formattedAccount;
        }

        // Use environment variables for live credentials, fallback to test if not set
        const merchantUid = process.env.WAAFI_MERCHANT_UID || "M0910291";
        const apiUserId = process.env.WAAFI_API_USER_ID || "1000416";
        const apiKey = process.env.WAAFI_API_KEY || "API-675418888AHX";
        
        // WaafiPay expects string amount formatted to 2 decimal places
        const stringAmount = Number(amount).toFixed(2).toString();

        const payload = {
            schemaVersion: "1.0",
            requestId: requestId,
            timestamp: timestamp,
            channelName: "WEB",
            serviceName: "API_PURCHASE",
            serviceParams: {
                merchantUid: merchantUid,
                apiUserId: apiUserId,
                apiKey: apiKey,
                paymentMethod: "MWALLET_ACCOUNT",
                payerInfo: {
                    accountNo: formattedAccount
                },
                transactionInfo: {
                    referenceId: referenceId,
                    invoiceId: referenceId.substring(0, 10), // Short invoice ID
                    amount: stringAmount,
                    currency: "USD",
                    description: description
                }
            }
        };

        const response = await axios.post('https://api.waafipay.com/asm', payload, {
            headers: {
                'Content-Type': 'application/json'
            },
            timeout: 35000 // 35 seconds timeout to allow user to enter PIN on mobile
        });

        const isSuccess = response.data?.responseCode === '2001' || response.data?.responseMsg === 'RCS_SUCCESS';
        const trxId = response.data?.params?.transactionId || response.data?.params?.issuerTransactionId || referenceId.substring(0, 12).toUpperCase();

        return {
            success: isSuccess,
            data: response.data,
            referenceId: referenceId,
            transactionId: trxId,
            responseMsg: response.data?.responseMsg || (isSuccess ? 'Payment Successful' : 'Payment Failed')
        };
    } catch (error) {
        console.error('WaafiPay Error:', error.response ? error.response.data : error.message);
        throw new Error(error.response?.data?.responseMsg || error.message || 'Payment gateway failed. Please try again.');
    }
};

module.exports = {
    initiateWaafiPayment
};

