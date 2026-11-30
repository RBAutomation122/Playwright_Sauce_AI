import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
    private readonly page: Page;

    // Locators
    private readonly lblCheckoutTitle: Locator;
    private readonly txtFirstName: Locator;
    private readonly txtLastName: Locator;
    private readonly txtPostalCode: Locator;
    private readonly btnContinue: Locator;
    private readonly lblErrorMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.lblCheckoutTitle = page.getByText('Checkout: Your Information', { exact: true });
        this.txtFirstName = page.locator('[data-test="firstName"]');
        this.txtLastName = page.locator('[data-test="lastName"]');
        this.txtPostalCode = page.locator('[data-test="postalCode"]');
        this.btnContinue = page.locator('[data-test="continue"]');
        this.lblErrorMessage = page.locator('[data-test="error"]');
    }

    /**
     * Verifies the checkout information page is displayed
     * @returns Promise<boolean> - true if the checkout information page is displayed
     */
    async isCheckoutInformationPageDisplayed(): Promise<boolean> {
        try {
            await this.lblCheckoutTitle.waitFor({ state: 'visible' });
            return await this.lblCheckoutTitle.isVisible();
        } catch (error) {
            console.log(`Error checking checkout information page: ${error}`);
            return false;
        }
    }

    /**
     * Enters the first name
     * @param firstName - First name to enter
     */
    async enterFirstName(firstName: string): Promise<void> {
        await this.txtFirstName.fill(firstName);
    }

    /**
     * Enters the last name
     * @param lastName - Last name to enter
     */
    async enterLastName(lastName: string): Promise<void> {
        await this.txtLastName.fill(lastName);
    }

    /**
     * Enters the postal code
     * @param postalCode - Postal code to enter
     */
    async enterPostalCode(postalCode: string): Promise<void> {
        await this.txtPostalCode.fill(postalCode);
    }

    /**
     * Clicks the Continue button
     */
    async clickContinue(): Promise<void> {
        await this.btnContinue.click();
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
     * Verifies the error message is visible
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
}