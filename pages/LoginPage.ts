import { Page, Locator } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly txtUsername: Locator;
    private readonly txtPassword: Locator;
    private readonly btnLogin: Locator;
    private readonly lblErrorMessage: Locator;
    private readonly btnErrorClose: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.txtUsername = page.locator('[data-test="username"]');
        this.txtPassword = page.locator('[data-test="password"]');
        this.btnLogin = page.locator('[data-test="login-button"]');
        this.lblErrorMessage = page.locator('[data-test="error"]');
        this.btnErrorClose = page.locator('[data-test="error-button"]');
    }

    /**
     * Navigates to the login page
     */
    async navigate(): Promise<void> {
        await this.page.goto(process.env.WEB_APP_URL || 'https://www.saucedemo.com/');
    }

    /**
     * Navigates directly to the inventory URL
     */
    async navigateToInventory(): Promise<void> {
        const appUrl = process.env.WEB_APP_URL || 'https://www.saucedemo.com/';
        await this.page.goto(new URL('inventory.html', appUrl).toString());
    }

    /**
     * Verifies the login page is displayed
     * @returns Promise<boolean> - true if the login page is displayed
     */
    async isLoginPageDisplayed(): Promise<boolean> {
        try {
            await this.txtUsername.waitFor({ state: 'visible' });
            await this.txtPassword.waitFor({ state: 'visible' });
            await this.btnLogin.waitFor({ state: 'visible' });
            return await this.txtUsername.isVisible() &&
                await this.txtPassword.isVisible() &&
                await this.btnLogin.isVisible();
        } catch (error) {
            console.log(`Error checking login page: ${error}`);
            return false;
        }
    }

    /**
     * Enters the username
     * @param username - Username to enter
     */
    async enterUsername(username: string): Promise<void> {
        await this.txtUsername.fill(username);
    }

    /**
     * Enters the password
     * @param password - Password to enter
     */
    async enterPassword(password: string): Promise<void> {
        await this.txtPassword.fill(password);
    }

    /**
     * Clicks the Login button
     */
    async clickLogin(): Promise<void> {
        await this.btnLogin.click();
    }

    /**
     * Gets the error message text
     * @returns Promise<string> - The error message text
     */
    async getErrorMessage(): Promise<string> {
        try {
            return await this.lblErrorMessage.textContent() || '';
        } catch (error) {
            console.log(`Error getting error message: ${error}`);
            return '';
        }
    }

    /**
     * Verifies the error message is displayed
     * @returns Promise<boolean> - true if the error message is visible
     */
    async isErrorMessageVisible(): Promise<boolean> {
        try {
            return await this.lblErrorMessage.isVisible();
        } catch (error) {
            console.log(`Error checking error message visibility: ${error}`);
            return false;
        }
    }

    /**
     * Clicks the error message close (Dismiss) button
     */
    async clickErrorClose(): Promise<void> {
        await this.btnErrorClose.click();
    }

    /**
     * Performs login with username and password
     * @param username - Username to log in with
     * @param password - Password to log in with
     */
    async login(username: string, password: string): Promise<void> {
        await this.enterUsername(username);
        await this.enterPassword(password);
        await this.clickLogin();
    }
}