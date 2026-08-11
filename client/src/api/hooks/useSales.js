import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../axios';
import toast from 'react-hot-toast';

export const useSales = () => {
  return useQuery({
    queryKey: ['sales'],
    queryFn: async () => {
      const { data } = await api.get('/sales');
      // Adjust based on the actual backend response format
      return data.data?.data || [];
    }
  });
};

export const useSale = (id) => {
  return useQuery({
    queryKey: ['sale', id],
    queryFn: async () => {
      const { data } = await api.get(`/sales/${id}`);
      return data.data?.data || data.data;
    },
    enabled: !!id
  });
};

export const useCreateSale = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (saleData) => {
      const { data } = await api.post('/sales', saleData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Sale completed successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to complete sale');
    }
  });
};

export const useUpdateSale = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/sales/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Sale updated successfully');
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update sale');
    }
  });
};

export const useDeleteSale = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      const { data } = await api.delete(`/sales/${id}`);
      return data;
    },
    onSuccess: () => {
      toast.success('Sale deleted successfully and stock restored');
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete sale');
    }
  });
};
