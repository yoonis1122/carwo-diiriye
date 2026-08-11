const settingRepository = require('../repositories/settingRepository');
const uploadService = require('./uploadService');
const AppError = require('../utils/appError');

class SettingService {
  async getSettings() {
    return await settingRepository.getSettings();
  }

  async updateSettings(data, file) {
    if (data.companyName !== undefined && !data.companyName.trim()) {
      throw new AppError('Company Name cannot be empty (Magaca shirkadda ma noqon karo faan-fano)', 400);
    }
    if (data.email !== undefined && !data.email.trim()) {
      throw new AppError('Business Email cannot be empty (Email-ka dukaanka ma noqon karo faan-fano)', 400);
    }
    if (data.phone !== undefined && !data.phone.trim()) {
      throw new AppError('Business Phone cannot be empty (Telefoonka ma noqon karo faan-fano)', 400);
    }
    if (data.address !== undefined && !data.address.trim()) {
      throw new AppError('Physical Address cannot be empty (Cinwaanka dukaanka ma noqon karo faan-fano)', 400);
    }
    if (data.currencySymbol !== undefined && !data.currencySymbol.trim()) {
      throw new AppError('Currency Symbol cannot be empty (Calaamadda lacagta ma noqon karto faan-fano)', 400);
    }

    const currentSettings = await settingRepository.getSettings();
    let updateData = { ...data };

    if (file) {
      const uploadResult = await uploadService.uploadFile(file, 'settings', 'company-logos');
      updateData = { ...updateData, ...uploadResult };
    }

    return await settingRepository.updateSettings(currentSettings.id, updateData);
  }
}

module.exports = new SettingService();
