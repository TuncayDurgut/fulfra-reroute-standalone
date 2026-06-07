/**
 * Return Service - API calls for returns module
 */
import api from './api';
import { supabase } from './supabase';

const returnService = {
  // ─── USER ENDPOINTS ───
  async createReturn(data) {
    const res = await api.post('/api/returns', data);
    return res.data;
  },

  async listMyReturns(params = {}) {
    const res = await api.get('/api/returns', { params });
    return res.data;
  },

  async getReturn(returnId) {
    const res = await api.get(`/api/returns/${returnId}`);
    return res.data;
  },

  async cancelReturn(returnId) {
    const res = await api.post(`/api/returns/${returnId}/cancel`);
    return res.data;
  },

  // ─── ADMIN ENDPOINTS ───
  async adminListReturns(params = {}) {
    const res = await api.get('/api/admin/returns', { params });
    return res.data;
  },

  async adminGetReturn(returnId) {
    const res = await api.get(`/api/admin/returns/${returnId}`);
    return res.data;
  },

  async adminUpdateReturn(returnId, data) {
    const res = await api.patch(`/api/admin/returns/${returnId}`, data);
    return res.data;
  },

  async adminGetStats() {
    const res = await api.get('/api/admin/returns/stats');
    return res.data;
  },

  // ─── FILE UPLOAD (Supabase Storage) ───
  async uploadReturnPhoto(file, returnId) {
    const fileExt = file.name.split('.').pop();
    const fileName = `${returnId}/${Date.now()}.${fileExt}`;
    const { data, error } = await supabase.storage
      .from('return-photos')
      .upload(fileName, file, { cacheControl: '3600', upsert: false });
    if (error) throw error;
    const { data: urlData } = supabase.storage
      .from('return-photos')
      .getPublicUrl(fileName);
    return { path: data.path, url: urlData.publicUrl };
  },
};

export default returnService;
