import { Page, Locator } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly lblCartTitle: Locator;
    private readonly btnCheckout: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.lblCartTitle = page.getByText('Your Cart', { exact: true });
        this.btnCheckout = page.locator('[data-test="checkout"]');
    }

    /**
     * Verifies the cart page is displayed
     * @returns Promise<boolean> - true if the cart page is displayed
     */
    async isCartPageDisplayed(): Promise<boolean> {
        try {
            await this.lblCartTitle.waitFor({ state: 'visible' });
            return await this.lblCartTitle.isVisible();
        } catch (error) {
            console.log(`Error checking cart page: ${error}`);
            return false;
        }
    }

    /**
     * Gets the product names in the cart
     * @returns Promise<string[]> - List of product names in the cart
     */
    async getCartProductNames(): Promise<string[]> {
        try {
            return await this.page.locator('.cart_item .inventory_item_name').allTextContents();
        } catch (error) {
            console.log(`Error getting cart product names: ${error}`);
            return [];
        }
    }

    /**
     * Gets the product prices in the cart
     * @returns Promise<string[]> - List of product prices in the cart
     */
    async getCartProductPrices(): Promise<string[]> {
        try {
            return await this.page.locator('.cart_item .inventory_item_price').allTextContents();
        } catch (error) {
            console.log(`Error getting cart product prices: ${error}`);
            return [];
        }
    }

    /**
     * Gets the product quantities in the cart
     * @returns Promise<string[]> - List of product quantities in the cart
     */
    async getCartProductQuantities(): Promise<string[]> {
        try {
            return await this.page.locator('.cart_item .cart_quantity').allTextContents();
        } catch (error) {
            console.log(`Error getting cart product quantities: ${error}`);
            return [];
        }
    }

    /**
     * Removes a product from the cart by product name
     * @param productName - Name of the product to remove
     */
    async removeProductFromCart(productName: string): Promise<void> {
        try {
            const removeButton = this.page.locator(
                `.cart_item:has-text("${productName}") button:has-text("Remove")`
            );
            await removeButton.click();
        } catch (error) {
            console.log(`Error removing product from cart: ${error}`);
            throw error;
        }
    }

    /**
     * Clicks the Checkout button
     */
    async clickCheckout(): Promise<void> {
        await this.btnCheckout.click();
    }
}