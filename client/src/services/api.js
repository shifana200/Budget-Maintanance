import axios from 'axios';

const API_URL = 'https://budget-maintanance.onrender.com/api/transactions';

export const getTransactions = (params) => {
  return axios.get(API_URL, { params });
};

export const getTransaction = (id) => {
  return axios.get(`${API_URL}/${id}`);
};

export const createTransaction = (data) => {
  return axios.post(API_URL, data);
};

export const updateTransaction = (id, data) => {
  return axios.put(`${API_URL}/${id}`, data);
};

export const deleteTransaction = (id) => {
  return axios.delete(`${API_URL}/${id}`);
};

export const getOverview = () => {
  return axios.get(`${API_URL}/stats/overview`);
};

export const getRecentTransactions = () => {
  return axios.get(`${API_URL}/recent/list`);
};

export const getMonthlyStats = (params) => {
  return axios.get(`${API_URL}/stats/monthly`, { params });
};
