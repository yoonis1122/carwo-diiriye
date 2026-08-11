import { useQuery } from '@tanstack/react-query';
import api from '../axios';

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data.data.categories || data.data; // Depending on API response structure
    }
  });
};
