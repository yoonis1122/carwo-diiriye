import { useQuery } from '@tanstack/react-query';
import api from '../axios';

export const useUnits = () => {
  return useQuery({
    queryKey: ['units'],
    queryFn: async () => {
      const { data } = await api.get('/units');
      return data.data.units || data.data;
    }
  });
};
