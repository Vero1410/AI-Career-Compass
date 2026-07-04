/**
 * API Client Utilities
 * Handles communication with microservices
 */

const axios = require('axios');
require('dotenv').config();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Call ML service endpoint
 */
const callMLService = async (endpoint, method = 'POST', data = null) => {
  try {
    const url = `${ML_SERVICE_URL}${endpoint}`;
    const config = {
      method,
      url,
      timeout: 30000, // 30 seconds timeout
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`ML Service error on ${endpoint}:`, error.message);
    throw new Error(`ML Service error: ${error.message}`);
  }
};

module.exports = {
  callMLService,
};
