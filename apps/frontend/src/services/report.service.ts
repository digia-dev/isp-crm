import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/v1';

export const reportService = {
  getKpiSummary: async () => {
    const response = await axios.get(`${API_URL}/reports/kpi`);
    return response.data.data;
  },

  getSalesData: async () => {
    const response = await axios.get(`${API_URL}/reports/sales`);
    return response.data.data;
  },

  getHelpdeskData: async () => {
    const response = await axios.get(`${API_URL}/reports/helpdesk`);
    return response.data.data;
  },

  getOperationalData: async () => {
    const response = await axios.get(`${API_URL}/reports/operational`);
    return response.data.data;
  },

  exportSalesCsv: async () => {
    const response = await axios.get(`${API_URL}/reports/export/sales/csv`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sales-pipeline-report.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};
