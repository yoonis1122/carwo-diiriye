import { useQuery } from '@tanstack/react-query';
import api from '../axios';

export const useReports = ({ startDate, endDate, reportType }) => {
  return useQuery({
    queryKey: ['reports', { startDate, endDate, reportType }],
    queryFn: async () => {
      const response = await api.get('/reports', {
        params: { startDate, endDate, reportType }
      });
      return response.data.data;
    }
  });
};
