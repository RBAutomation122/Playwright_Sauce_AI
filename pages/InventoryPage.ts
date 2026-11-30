import { Page, Locator } from '@playwright/test';

export class InventoryPage {
    private readonly page: Page;

    // Locators
    private readonly lblProductsTitle: Locator;
    private readonly btnBurgerMenu: Locator;
    private readonly btnCart: Locator;
    private readonly lblCartBadge: Locator;
    private readonly menuAllItems: Locator;
    private readonly menuAbout: Locator;
    private readonly menuLogout: Locator;
    private readonly menuResetAppState: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.lblProductsTitle = page.getByText('Products', { exact: true });
        this.btnBurgerMenu = page.getByRole('button', { name: 'Open Menu' });
        this.btnCart = page.locator('[data-test="shopping-cart-link"]');
        this.lblCartBadge = page.locator('[data-test="shopping-cart-badge"]');
        this.menuAllItems = page.getByRole('button', { name: 'All Items' });
        this.menuAbout = page.getByRole('link', { name: 'About' });
        this.menuLogout = page.getByRole('button', { name: 'Logout' });
        this.menuResetAppState = page.getByRole('button', { name: 'Reset App State' });
    }

    /**
     * Verifies the inventory page is displayed
     * @returns Promise<boolean> - true if the inventory page is displayed
     */
    async isInventoryPageDisplayed(): Promise<boolean> {
        try {
            await this.lblProductsTitle.waitFor({ state: 'visible' });
            return await this.lblProductsTitle.isVisible() &&
                await this.btnBurgerMenu.isVisible() &&
                await this.btnCart.isVisible();
        } catch (error) {
            console.log(`Error checking inventory page: ${error}`);
            return false;
        }
    }

    /**
     * Gets the product names displayed on the inventory page
     * @returns Promise<string[]> - List of product names
     */
    async getProductNames(): Promise<string[]> {
        try {
            return await this.page.locator('.inventory_item_name').allTextContents();
        } catch (error) {
            console.log(`Error getting product names: ${error}`);
            return [];
        }
    }

    /**
     * Gets the product prices displayed on the inventory page
     * @returns Promise<string[]> - List of product prices
     */
    async getProductPrices(): Promise<string[]> {
        try {
            return await this.page.locator('.inventory_item_price').allTextContents();
        } catch (error) {
            console.log(`Error getting product prices: ${error}`);
            return [];
        }
    }

    /**
     * Gets the number of products displayed in the inventory
     * @returns Promise<number> - Number of products
     */
    async getProductCount(): Promise<number> {
        return await this.page.locator('.inventory_item').count();
    }

    /**
     * Adds a product to the cart by product name
     * @param productName - Name of the product to add
     */
    async addProductToCart(productName: string): Promise<void> {
        try {
            const product = this.page.locator('.inventory_item').filter({ hasText: productName });
            const addToCartButton = product.getByRole('button', { name: 'Add to cart' });
            await addToCartButton.click();
        } catch (error) {
            console.log(`Error adding product to cart: ${error}`);
            throw error;
        }
    }

    /**
     * Gets the cart badge count
     * @returns Promise<string> - The cart badge text
     */
    async getCartBadgeCount(): Promise<string> {
        try {
            return await this.lblCartBadge.textContent() || '';
        } catch (error) {
            console.log(`Error getting cart badge count: ${error}`);
            return '';
        }
    }

    /**
     * Verifies the cart badge is visible
     * @returns Promise<boolean> - true if the cart badge is visible
     */
    async isCartBadgeVisible(): Promise<boolean> {
        try {
            return await this.lblCartBadge.isVisible();
        } catch (error) {
            console.log(`Error checking cart badge visibility: ${error}`);
            return false;
        }
    }

    /**
     * Verifies the selected product now has a Remove button
     * @param productName - Name of the selected product
     * @returns Promise<boolean> - true if its Remove button is visible
     */
    async isProductRemoveButtonVisible(productName: string): Promise<boolean> {
        const product = this.page.locator('.inventory_item').filter({ hasText: productName });
        return await product.getByRole('button', { name: 'Remove' }).isVisible();
    }

    /**
     * Opens the shopping cart
     */
    async openCart(): Promise<void> {
        await this.btnCart.click();
    }

    /**
     * Opens the burger menu
     */
    async openBurgerMenu(): Promise<void> {
        await this.btnBurgerMenu.click();
    }

    /**
     * Verifies all expected burger-menu options are visible
     * @returns Promise<boolean> - true if each menu option is visible
     */
    async areMenuOptionsVisible(): Promise<boolean> {
        await this.menuAllItems.waitFor({ state: 'visible' });
        await this.menuAbout.waitFor({ state: 'visible' });
        await this.menuLogout.waitFor({ state: 'visible' });
        await this.menuResetAppState.waitFor({ state: 'visible' });
        return await this.menuAllItems.isVisible() &&
            await this.menuAbout.isVisible() &&
            await this.menuLogout.isVisible() &&
            await this.menuResetAppState.isVisible();
    }

    /**
     * Logs out from the application
     */
    async logout(): Promise<void> {
        await this.menuLogout.click();
    }
}