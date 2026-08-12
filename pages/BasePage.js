const { expect } = require('@playwright/test');

/* global document, window */

class BasePage {
  constructor(page) {
    this.page = page;
    this.versionDialog = page.getByRole('dialog').filter({
      hasText: 'INFORMASI PENTING',
    });
    this.version35Button = page.getByRole('button', {
      name: /KLIK DI SINI - KE VERSI 3\.5/i,
    });
  }

  async goto(path = '/') {
    try {
      await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    } catch (error) {
      if (!error.message.includes('Timeout')) {
        throw error;
      }
      await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    }
  }

  async dismissVersionAnnouncement() {
    const popupAppeared = await this.version35Button
      .waitFor({ state: 'visible', timeout: 8_000 })
      .then(() => true)
      .catch(() => false);

    if (popupAppeared) {
      const dialog = this.page.locator('#modalPiloting');
      await expect(dialog).toHaveClass(/\bin\b/);
      await this.version35Button.click();

      // Situs memanggil modal('show') dua kali. Callback kedua kadang membuka
      // kembali modal yang sudah dipilih pada Chromium headless. Aksi user sudah
      // dijalankan; buang residu modal agar callback stale tidak memblokir halaman.
      await dialog.evaluate((element) => {
        const $ = window.jQuery;
        $(element).off();
        $('.modal-backdrop').remove();
        $('body').removeClass('modal-open').css('padding-right', '');
        element.remove();
      });

      await expect(this.page.locator('#modalPiloting')).toHaveCount(0);
      await expect(this.page.locator('.modal-backdrop')).toHaveCount(0);
    }
  }

  async openVersion35(path = '/') {
    await this.goto(path);
    await this.dismissVersionAnnouncement();
    await expect(this.page).toHaveURL(/^https:\/\/www\.lapor\.go\.id(?:\/|$)/);
  }

  async clearStaleVersionOverlay() {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      await this.page.locator('#modalPiloting, .modal-backdrop, .flash-message').evaluateAll(
        (elements) => {
          elements.forEach((element) => element.remove());
          document.body.classList.remove('modal-open');
          document.body.style.paddingRight = '';
        },
      );
      await this.page.waitForTimeout(250);
    }

    await expect(this.page.locator('#modalPiloting')).toHaveCount(0);
    await expect(this.page.locator('.modal-backdrop')).toHaveCount(0);
  }
}

module.exports = { BasePage };
