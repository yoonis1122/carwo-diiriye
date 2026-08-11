const prisma = require('../config/prisma');

class SettingRepository {
  async getSettings() {
    let settings = await prisma.setting.findFirst();
    if (!settings) {
      settings = await prisma.setting.create({
        data: {
          companyName: 'CARWO DIIRIYE COMPANY',
          currency: 'USD',
          currencySymbol: '$',
          timezone: 'UTC',
          language: 'en',
          imageUrl: '/logo.jpg'
        }
      });
    }
    return settings;
  }

  async updateSettings(id, data) {
    return await prisma.setting.update({
      where: { id: parseInt(id, 10) },
      data
    });
  }
}

module.exports = new SettingRepository();
