import { useQuery } from '@tanstack/react-query';
import api from '../axios';

export const usePurchases = () => {
  return useQuery({
    queryKey: ['purchases'],
    queryFn: async () => {
      const res = await api.get('/purchases');
      const data = res.data?.data;
      if (Array.isArray(data)) return data;
      if (data && Array.isArray(data.purchases)) return data.purchases;
      if (data && Array.isArray(data.data)) return data.data;
      return [];
    },
  });
};

export const useSuppliers = () => {
  return useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => {
      const res = await api.get('/suppliers');
      return res.data.data.suppliers || [];
    },
  });
};
