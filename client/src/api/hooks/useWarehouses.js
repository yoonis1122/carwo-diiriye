import { useQuery } from '@tanstack/react-query';
import api from '../axios';

export const useWarehouses = () => {
  return useQuery({
    queryKey: ['warehouses'],
    queryFn: async () => {
      const { data } = await api.get('/warehouses');
      return data.data.warehouses || data.data;
    }
  });
};
