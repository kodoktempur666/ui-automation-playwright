const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.heroTitle = page.getByText(
      'Layanan Aspirasi dan Pengaduan Online Rakyat',
      { exact: true },
    );
    this.aboutMenu = page.getByRole('banner').getByRole('link', {
      name: /TENTANG LAPOR!/i,
    });
    this.statisticsMenu = page.getByRole('banner').getByRole('link', {
      name: /STATISTIK/i,
    });
  }

  async expectLoaded() {
    await expect(this.heroTitle).toBeVisible();
    await expect(this.aboutMenu).toBeVisible();
    await expect(this.statisticsMenu).toBeVisible();
  }

  async goToAbout() {
    await this.clearStaleVersionOverlay();
    await this.aboutMenu.click();
  }

  async goToStatistics() {
    await this.clearStaleVersionOverlay();
    await this.statisticsMenu.click();
  }
}

module.exports = { HomePage };
