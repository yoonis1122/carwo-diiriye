const settingService = require('../services/settingService');
const ApiResponse = require('../utils/apiResponse');

exports.getSettings = async (req, res, next) => {
  try {
    const settings = await settingService.getSettings();
    return ApiResponse.success(res, 'Settings retrieved successfully', settings);
  } catch (error) {
    next(error);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const updatedSettings = await settingService.updateSettings(req.body, req.file);
    return ApiResponse.success(res, 'Settings updated successfully', updatedSettings);
  } catch (error) {
    next(error);
  }
};
