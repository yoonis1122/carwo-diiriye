import { useQuery } from '@tanstack/react-query';
import api from '../axios';

export const useExpenseCategories = () => {
  return useQuery({
    queryKey: ['expenseCategories'],
    queryFn: async () => {
      const { data } = await api.get('/expense-categories');
      return data.data?.data || [];
    }
  });
};
