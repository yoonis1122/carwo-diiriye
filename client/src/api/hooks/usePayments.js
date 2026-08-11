import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../axios';

export const useUnclaimedPayments = () => {
  return useQuery({
    queryKey: ['unclaimedPayments'],
    queryFn: async () => {
      const response = await api.get('/payments/unclaimed');
      return response.data.data.payments;
    },
    refetchInterval: 15000, // Poll every 15 seconds for incoming SMS notifications
  });
};

export const useVerifyTransactionRef = () => {
  return useMutation({
    mutationFn: async (transactionRef) => {
      const response = await api.post('/payments/verify-ref', { transactionRef });
      return response.data.data;
    },
  });
};

export const useTestStkPush = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ phone, amount, provider }) => {
      const response = await api.post('/payments/test-stk-push', { phone, amount, provider });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['unclaimedPayments']);
    },
  });
};
