const reportService = require('../services/reportService');
const ApiResponse = require('../utils/apiResponse');

class ReportController {
  async getReports(req, res, next) {
    try {
      const { startDate, endDate, reportType } = req.query;
      const data = await reportService.getReportData({ startDate, endDate, reportType });
      return ApiResponse.success(res, 'Report data retrieved successfully', data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReportController();
