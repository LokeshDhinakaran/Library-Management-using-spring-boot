import { apiClient } from './client';
import type { PageResponse, PublisherRequestDto, PublisherResponseDto } from '../types/api';

export const publishersApi = {
  getAll: async (): Promise<PublisherResponseDto[]> => {
    const { data } = await apiClient.get<PublisherResponseDto[]>('/publishers');
    return data;
  },
  getPage: async (page = 0, size = 10): Promise<PageResponse<PublisherResponseDto>> => {
    const { data } = await apiClient.get<PageResponse<PublisherResponseDto>>('/publishers/page', {
      params: { page, size },
    });
    return data;
  },
  getById: async (id: number | string): Promise<PublisherResponseDto> => {
    const { data } = await apiClient.get<PublisherResponseDto>(`/publishers/${id}`);
    return data;
  },
  create: async (payload: PublisherRequestDto): Promise<PublisherResponseDto> => {
    const { data } = await apiClient.post<PublisherResponseDto>('/publishers', payload);
    return data;
  },
  update: async (
    id: number | string,
    payload: PublisherRequestDto
  ): Promise<PublisherResponseDto> => {
    const { data } = await apiClient.put<PublisherResponseDto>(`/publishers/${id}`, payload);
    return data;
  },
  remove: async (id: number | string): Promise<void> => {
    await apiClient.delete(`/publishers/${id}`);
  },
};
