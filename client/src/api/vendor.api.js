import api from './axios';

export const createVendorProfile = (data) => api.post('/vendors', data);
export const getMyVendorProfile = () => api.get('/vendors/me');
export const getVendorMembers = () => api.get('/vendors/members');
export const addVendorMember = (data) => api.post('/vendors/members', data);
export const removeVendorMember = (memberId) => api.delete(`/vendors/members/${memberId}`);
export const getOnboardingLink = () => api.get('/vendors/onboarding-link');
export const checkOnboardingStatus = () => api.get('/vendors/onboarding-status');

export const listVendors = () => api.get('/vendors');
export const listPublicVendors = () => api.get('/vendors/stores');
export const updateVendorStatus = (vendorId, status) => api.patch(`/vendors/${vendorId}/status`, { status });

export const getVendorBySlug = (slug) => api.get(`/vendors/store/${slug}`);
export const getVendorBySlugForAdmin = (slug) => api.get(`/vendors/admin/store/${slug}`);