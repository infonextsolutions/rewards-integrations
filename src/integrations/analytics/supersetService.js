const axios = require('axios');
const logger = require('../../utils/logger');

class SupersetService {
  constructor() {
    this.baseURL = process.env.SUPERSET_BASE_URL || 'http://localhost:8088';
    this.username = process.env.SUPERSET_USERNAME;
    this.password = process.env.SUPERSET_PASSWORD;
    this.accessToken = null;
    this.refreshToken = null;
  }

  async authenticate() {
    try {
      const response = await axios.post(`${this.baseURL}/api/v1/security/login`, {
        username: this.username,
        password: this.password,
        provider: 'db',
        refresh: true
      });

      this.accessToken = response.data.access_token;
      this.refreshToken = response.data.refresh_token;

      logger.info('Superset authentication successful');
      return response.data;
    } catch (error) {
      logger.error('Superset authentication failed', { error: error.message });
      throw error;
    }
  }

  async getAuthHeaders() {
    if (!this.accessToken) {
      await this.authenticate();
    }

    return {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json'
    };
  }

  async getDashboards() {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${this.baseURL}/api/v1/dashboard/`, { headers });

      logger.info('Superset dashboards retrieved successfully', { 
        dashboardCount: response.data.count || 0
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.getDashboards();
      }
      logger.error('Superset dashboards retrieval failed', { error: error.message });
      throw error;
    }
  }

  async getDashboard(dashboardId) {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${this.baseURL}/api/v1/dashboard/${dashboardId}`, { headers });

      logger.info('Superset dashboard retrieved successfully', { dashboardId });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.getDashboard(dashboardId);
      }
      logger.error('Superset dashboard retrieval failed', { error: error.message, dashboardId });
      throw error;
    }
  }

  async createDashboard(dashboardData) {
    try {
      const headers = await this.getAuthHeaders();
      const payload = {
        dashboard_title: dashboardData.title,
        slug: dashboardData.slug,
        owners: dashboardData.owners || [],
        position_json: dashboardData.positionJson || '{}',
        css: dashboardData.css || '',
        json_metadata: dashboardData.jsonMetadata || '{}',
        published: dashboardData.published !== false
      };

      const response = await axios.post(`${this.baseURL}/api/v1/dashboard/`, payload, { headers });

      logger.info('Superset dashboard created successfully', { 
        dashboardId: response.data.id,
        title: dashboardData.title
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.createDashboard(dashboardData);
      }
      logger.error('Superset dashboard creation failed', { 
        error: error.message,
        title: dashboardData.title
      });
      throw error;
    }
  }

  async getCharts() {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${this.baseURL}/api/v1/chart/`, { headers });

      logger.info('Superset charts retrieved successfully', { 
        chartCount: response.data.count || 0
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.getCharts();
      }
      logger.error('Superset charts retrieval failed', { error: error.message });
      throw error;
    }
  }

  async getChart(chartId) {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${this.baseURL}/api/v1/chart/${chartId}`, { headers });

      logger.info('Superset chart retrieved successfully', { chartId });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.getChart(chartId);
      }
      logger.error('Superset chart retrieval failed', { error: error.message, chartId });
      throw error;
    }
  }

  async createChart(chartData) {
    try {
      const headers = await this.getAuthHeaders();
      const payload = {
        slice_name: chartData.name,
        viz_type: chartData.vizType || 'table',
        datasource_id: chartData.datasourceId,
        datasource_type: chartData.datasourceType || 'table',
        params: JSON.stringify(chartData.params || {}),
        cache_timeout: chartData.cacheTimeout || 0,
        owners: chartData.owners || []
      };

      const response = await axios.post(`${this.baseURL}/api/v1/chart/`, payload, { headers });

      logger.info('Superset chart created successfully', { 
        chartId: response.data.id,
        name: chartData.name
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.createChart(chartData);
      }
      logger.error('Superset chart creation failed', { 
        error: error.message,
        name: chartData.name
      });
      throw error;
    }
  }

  async executeQuery(queryData) {
    try {
      const headers = await this.getAuthHeaders();
      const payload = {
        database_id: queryData.databaseId,
        sql: queryData.sql,
        schema: queryData.schema,
        limit: queryData.limit || 1000,
        select_as_cta: queryData.selectAsCta || false
      };

      const response = await axios.post(`${this.baseURL}/api/v1/sqllab/execute/`, payload, { headers });

      logger.info('Superset query executed successfully', { 
        queryId: response.data.query?.id
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.executeQuery(queryData);
      }
      logger.error('Superset query execution failed', { 
        error: error.message,
        sql: queryData.sql
      });
      throw error;
    }
  }

  async getDatabases() {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${this.baseURL}/api/v1/database/`, { headers });

      logger.info('Superset databases retrieved successfully', { 
        databaseCount: response.data.count || 0
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.getDatabases();
      }
      logger.error('Superset databases retrieval failed', { error: error.message });
      throw error;
    }
  }

  async createDatabase(databaseData) {
    try {
      const headers = await this.getAuthHeaders();
      const payload = {
        database_name: databaseData.name,
        sqlalchemy_uri: databaseData.sqlalchemyUri,
        expose_in_sqllab: databaseData.exposeInSqllab !== false,
        allow_ctas: databaseData.allowCtas !== false,
        allow_cvas: databaseData.allowCvas !== false,
        allow_dml: databaseData.allowDml !== false,
        force_ctas_schema: databaseData.forceCtasSchema,
        extra: JSON.stringify(databaseData.extra || {})
      };

      const response = await axios.post(`${this.baseURL}/api/v1/database/`, payload, { headers });

      logger.info('Superset database created successfully', { 
        databaseId: response.data.id,
        name: databaseData.name
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.createDatabase(databaseData);
      }
      logger.error('Superset database creation failed', { 
        error: error.message,
        name: databaseData.name
      });
      throw error;
    }
  }

  async getDatasets() {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${this.baseURL}/api/v1/dataset/`, { headers });

      logger.info('Superset datasets retrieved successfully', { 
        datasetCount: response.data.count || 0
      });

      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.getDatasets();
      }
      logger.error('Superset datasets retrieval failed', { error: error.message });
      throw error;
    }
  }

  async refreshDataset(datasetId) {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.put(`${this.baseURL}/api/v1/dataset/${datasetId}/refresh`, {}, { headers });

      logger.info('Superset dataset refreshed successfully', { datasetId });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.refreshDataset(datasetId);
      }
      logger.error('Superset dataset refresh failed', { error: error.message, datasetId });
      throw error;
    }
  }

  async exportChart(chartId, format = 'json') {
    try {
      const headers = await this.getAuthHeaders();
      const response = await axios.get(`${this.baseURL}/api/v1/chart/export/?q=!(ids:!(${chartId}))`, { headers });

      logger.info('Superset chart exported successfully', { chartId, format });
      return response.data;
    } catch (error) {
      if (error.response?.status === 401) {
        this.accessToken = null;
        return this.exportChart(chartId, format);
      }
      logger.error('Superset chart export failed', { error: error.message, chartId });
      throw error;
    }
  }
}

module.exports = SupersetService;