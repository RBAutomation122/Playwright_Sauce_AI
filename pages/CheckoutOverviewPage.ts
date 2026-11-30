import { Page, Locator } from '@playwright/test';

export class CheckoutOverviewPage {
    private readonly page: Page;

    // Locators
    private readonly lblOverviewTitle: Locator;
    private readonly lblItemTotal: Locator;
    private readonly lblTax: Locator;
    private readonly lblTotal: Locator;
    private readonly btnFinish: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.lblOverviewTitle = page.getByText('Checkout: Overview', { exact: true });
        this.lblItemTotal = page.locator('.summary_subtotal_label');
        this.lblTax = page.locator('.summary_tax_label');
        this.lblTotal = page.locator('.summary_total_label');
        this.btnFinish = page.locator('[data-test="finish"]');
    }

    /**
     * Verifies the checkout overview page is displayed
     * @returns Promise<boolean> - true if the checkout overview page is displayed
     */
    async isCheckoutOverviewPageDisplayed(): Promise<boolean> {
        try {
            await this.lblOverviewTitle.waitFor({ state: 'visible' });
            return await this.lblOverviewTitle.isVisible();
        } catch (error) {
            console.log(`Error checking checkout overview page: ${error}`);
            return false;
        }
    }

    /**
     * Gets the product names in the order summary
     * @returns Promise<string[]> - List of product names in the order summary
     */
    async getOrderProductNames(): Promise<string[]> {
        try {
            return await this.page.locator('.cart_item .inventory_item_name').allTextContents();
        } catch (error) {
            console.log(`Error getting order product names: ${error}`);
            return [];
        }
    }

    /**
     * Gets the product prices in the order summary
     * @returns Promise<string[]> - List of product prices in the order summary
     */
    async getOrderProductPrices(): Promise<string[]> {
        try {
            return await this.page.locator('.cart_item .inventory_item_price').allTextContents();
        } catch (error) {
            console.log(`Error getting order product prices: ${error}`);
            return [];
        }
    }

    /**
     * Gets the product quantities in the order summary
     * @returns Promise<string[]> - List of product quantities in the order summary
     */
    async getOrderProductQuantities(): Promise<string[]> {
        try {
            return await this.page.locator('.cart_item .cart_quantity').allTextContents();
        } catch (error) {
            console.log(`Error getting order product quantities: ${error}`);
            return [];
        }
    }

    /**
     * Gets the item total text
     * @returns Promise<string> - The item total text
     */
    async getItemTotal(): Promise<string> {
        try {
            return await this.lblItemTotal.textContent() || '';
        } catch (error) {
            console.log(`Error getting item total: ${error}`);
            return '';
        }
    }

    /**
     * Gets the tax text
     * @returns Promise<string> - The tax text
     */
    async getTax(): Promise<string> {
        try {
            return await this.lblTax.textContent() || '';
        } catch (error) {
            console.log(`Error getting tax: ${error}`);
            return '';
        }
    }

    /**
     * Gets the total text
     * @returns Promise<string> - The total text
     */
    async getTotal(): Promise<string> {
        try {
            return await this.lblTotal.textContent() || '';
        } catch (error) {
            console.log(`Error getting total: ${error}`);
            return '';
        }
    }

    /**
     * Clicks the Finish button
     */
    async clickFinish(): Promise<void> {
        await this.btnFinish.click();
    }
}