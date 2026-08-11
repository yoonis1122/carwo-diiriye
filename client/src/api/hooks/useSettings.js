import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../axios';
import toast from 'react-hot-toast';

export const useSettings = () => {
  return useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const { data } = await api.get('/settings');
      return data.data;
    }
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (settingsData) => {
      // If settingsData is FormData or plain object
      const isFormData = settingsData instanceof FormData;
      const { data } = await api.put('/settings', settingsData, {
        headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {}
      });
      return data.data;
    },
    onSuccess: (data) => {
      toast.success('System settings updated successfully');
      queryClient.setQueryData(['settings'], data);
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update settings');
    }
  });
};
