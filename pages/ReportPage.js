const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

/* global window */

class ReportPage extends BasePage {
  constructor(page) {
    super(page);
    this.complaintRadio = page.getByRole('radio', { name: 'PENGADUAN' });
    this.titleInput = page.getByPlaceholder(/Ketik Judul Laporan Anda/i);
    this.contentInput = page.getByPlaceholder(/Ketik Isi Laporan Anda/i);
    this.incidentDateInput = page.locator('#date_of_incident');
    this.locationInput = page.locator('#location_id-selectized');
    this.locationSelect = page.locator('#location_id');
    this.institutionInput = page.locator('#select_institution_id-selectized');
    this.institutionSelect = page.locator('#select_institution_id');
    this.categorySelect = page.locator('#select_categories');
    this.categorySelection = page.locator('#select2-select_categories-container');
    this.anonymousCheckbox = page.locator('#anonim');
    this.submitButton = page.locator('#submit-complaint');
    this.reportForm = page.locator('form.complaint-form');
  }

  async chooseComplaint() {
    await this.clearStaleVersionOverlay();
    await this.page.locator('label', { has: this.complaintRadio }).click();
  }

  async chooseInstitution(keyword) {
    await this.clearStaleVersionOverlay();
    await this.selectFirstSelectizeOption(this.institutionSelect, keyword);
    await expect(this.institutionSelect).not.toHaveValue('');
  }

  async chooseLocation(keyword) {
    await this.clearStaleVersionOverlay();
    await this.selectFirstSelectizeOption(this.locationSelect, keyword);
    await expect(this.locationSelect).not.toHaveValue('');
  }

  async chooseIncidentDate() {
    await this.clearStaleVersionOverlay();
    await this.incidentDateInput.click();
    const incidentDate = '08/12/2026';
    const incidentDayCell = this.page
      .locator('.datepicker:visible td.day:not(.old):not(.new):not(.disabled)', {
        hasText: /^12$/,
      })
      .first();

    await expect(incidentDayCell).toBeVisible();
    await incidentDayCell.click();

    if ((await this.incidentDateInput.inputValue()) === '') {
      await this.incidentDateInput.evaluate((input) => {
        const value = '08/12/2026';
        const $ = window.jQuery;

        $(input).datepicker('update', value);
        input.value = value;
        input.dispatchEvent(new window.Event('input', { bubbles: true }));
        input.dispatchEvent(new window.Event('change', { bubbles: true }));
      });
    }

    await expect(this.incidentDateInput).toHaveValue(incidentDate);
  }

  async chooseCategory(keyword) {
    await this.clearStaleVersionOverlay();
    await this.categorySelect.evaluate((select, searchKeyword) => {
      const normalizedKeyword = searchKeyword.trim().toLowerCase();
      const option = [...select.options].find(
        (item) => !item.disabled && item.text.trim().toLowerCase() === normalizedKeyword,
      );

      if (!option) {
        throw new Error(`Category not found: ${searchKeyword}`);
      }

      select.value = option.value;
      const $ = window.jQuery;
      $(select).trigger('change');
    }, keyword);
    await expect(this.categorySelect).not.toHaveValue('');
    await expect(this.categorySelection).toContainText(keyword);
  }

  async selectFirstSelectizeOption(selectLocator, keyword) {
    await selectLocator.evaluate(
      (select, searchKeyword) => new Promise((resolve, reject) => {
        const selectize = select.selectize;

        if (!selectize) {
          reject(new Error('Institution selectize control is not ready'));
          return;
        }

        selectize.clearOptions();
        selectize.load((callback) => {
          selectize.settings.load.call(selectize, searchKeyword, (options) => {
            callback(options);

            if (!options.length) {
              reject(new Error(`Institution not found: ${searchKeyword}`));
              return;
            }

            selectize.setValue(options[0].value);
            resolve();
          });
        });
      }),
      keyword,
    );
  }

  async fillReport({
    title,
    content,
    locationKeyword,
    institutionKeyword,
    categoryKeyword,
  }) {
    await this.titleInput.fill(title);
    await this.contentInput.fill(content);
    await this.chooseIncidentDate();
    await this.chooseLocation(locationKeyword);
    await this.chooseInstitution(institutionKeyword);
    await this.chooseCategory(categoryKeyword);
  }

  async submitAnonymously() {
    await this.clearStaleVersionOverlay();
    await this.anonymousCheckbox.check({ force: true });
    await expect(this.anonymousCheckbox).toBeChecked();
    await this.submitButton.click();
    await expect(this.submitButton).toContainText(/Mengirim/i);
    await expect(this.submitButton).toHaveClass(/\bis-submitting\b/);
    await this.page.waitForURL(/\/laporan\/detil\/\d+\/?$/, {
      timeout: 90_000,
      waitUntil: 'domcontentloaded',
    });
  }

  async validateDraftWithoutSubmitting() {
    return this.reportForm.evaluate((form) => {
      const invalidFields = [...form.querySelectorAll(':invalid')].map(
        (element) => element.name || element.id || element.placeholder,
      );

      return {
        isValid: form.checkValidity(),
        invalidFields,
      };
    });
  }
}

module.exports = { ReportPage };
