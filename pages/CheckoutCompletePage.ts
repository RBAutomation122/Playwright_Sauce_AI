import { Page, Locator } from '@playwright/test';

export class CheckoutCompletePage {
    private readonly page: Page;

    // Locators
    private readonly lblCompleteTitle: Locator;
    private readonly lblConfirmationMessage: Locator;
    private readonly btnBackHome: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.lblCompleteTitle = page.getByText('Checkout: Complete!', { exact: true });
        this.lblConfirmationMessage = page.locator('.complete-header');
        this.btnBackHome = page.locator('[data-test="back-to-products"]');
    }

    /**
     * Verifies the checkout complete page is displayed
     * @returns Promise<boolean> - true if the checkout complete page is displayed
     */
    async isCheckoutCompletePageDisplayed(): Promise<boolean> {
        try {
            await this.lblCompleteTitle.waitFor({ state: 'visible' });
            return await this.lblCompleteTitle.isVisible();
        } catch (error) {
            console.log(`Error checking checkout complete page: ${error}`);
            return false;
        }
    }

    /**
     * Gets the confirmation message text
     * @returns Promise<string> - The confirmation message text
     */
    async getConfirmationMessage(): Promise<string> {
        try {
            return await this.lblConfirmationMessage.textContent() || '';
        } catch (error) {
            console.log(`Error getting confirmation message: ${error}`);
            return '';
        }
    }

    /**
     * Clicks the Back Home button
     */
    async clickBackHome(): Promise<void> {
        await this.btnBackHome.click();
    }
}