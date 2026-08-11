import { useQuery } from '@tanstack/react-query';
import api from '../axios';

export const useDashboardSummary = () => {
  return useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard/summary');
      return data.data;
    }
  });
};
