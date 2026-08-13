const { expect } = require("@playwright/test");
const { BasePage } = require("./BasePage");

class SearchPage extends BasePage {
  constructor(page) {
    super(page);
    this.advancedSearchToggle = page.getByRole("link", {
      name: /Pencarian Lebih Lanjut/i,
    });
    this.advancedSearchPanel = page.locator("#advanced");
    this.institutionInput = page.locator("#select_institution_id-selectized");
    this.institutionSelect = page.locator("#select_institution_id");
    this.searchButton = page.getByRole("button", { name: "CARI" });
    this.loader = page.locator(".loader-custom");
    this.lastUpdated = page.getByText(/Data Terakhir Diperbarui:/i);
    this.recapHeading = page.getByRole("heading", { name: "STATISTIK GRID" });
    this.recapTable = page.getByRole("table");
    this.recapRows = this.recapTable.locator("tbody tr, > tr").filter({
      has: page.locator("td"),
    });
  }

  async open() {
    await this.openVersion35("/statistik/sumber-laporan");
    await expect(this.page).toHaveURL(/\/statistik\/sumber-laporan\/?$/);
    await expect(this.lastUpdated).toBeVisible();
    await this.waitUntilReady();
  }

  async waitUntilReady() {
    try {
      await expect(this.loader).toBeHidden({ timeout: 20_000 });
    } catch {
      await this.page.reload({ waitUntil: "domcontentloaded" });
      await expect(this.lastUpdated).toBeVisible();
      await expect(this.loader).toBeHidden({ timeout: 20_000 });
    }
  }

  async openAdvancedSearch() {
    if (!(await this.advancedSearchPanel.isVisible())) {
      await this.advancedSearchToggle.click();
    }
    await expect(this.advancedSearchPanel).toBeVisible();
  }

  async searchByInstitution(keyword) {
    await this.institutionSelect.evaluate(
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
    await expect(this.institutionSelect).not.toHaveValue("");

    await this.searchButton.scrollIntoViewIfNeeded();
    await this.searchButton.click({
      force: true,
      timeout: 10_000,
    });

    await expect(this.lastUpdated).toBeVisible({ timeout: 60_000 });
    await expect(this.recapHeading).toBeVisible({ timeout: 60_000 });
    await expect(this.recapRows.first()).toBeVisible({ timeout: 60_000 });
  }
}

module.exports = { SearchPage };
