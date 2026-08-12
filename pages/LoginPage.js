const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

const DEFAULT_USERNAME = 'mikasa23';
const DEFAULT_PASSWORD = 'Kopet@!434';

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginLink = page.getByRole('link', { name: /MASUK/i });
    this.loginModal = page.locator('#modalLogin');
    this.usernameInput = page.locator('#userSigninLogin');
    this.passwordInput = page.locator('#userSigninPassword');
    this.submitButton = this.loginModal.getByRole('button', { name: /Masuk/i });
    this.loggedInUser = page.getByRole('banner').getByRole('link', {
      name: /\bMikasa\b/,
    });
  }

  async login({ username = DEFAULT_USERNAME, password = DEFAULT_PASSWORD } = {}) {
    await this.openVersion35();
    await this.clearStaleVersionOverlay();

    await this.loginLink.click();
    await expect(this.loginModal).toBeVisible();

    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();

    await expect(this.loginModal).toBeHidden();
    await expect(this.loggedInUser).toBeVisible();
  }
}

module.exports = { LoginPage };