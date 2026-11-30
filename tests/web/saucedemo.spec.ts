import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test('Valid login flow @master @sanity @web', async ({ page, loginPage, inventoryPage }) => {
    const { Username, Password } = Helper.getLoginDetails();

    await test.step('1) Verify the login page and sign in', async () => {
        await expect(page).toHaveTitle('Swag Labs');
        expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
        await loginPage.login(Username, Password);
    });

    await test.step('2) Verify the authenticated Products page', async () => {
        await expect(page).toHaveURL(/\/inventory\.html$/);
        expect(await inventoryPage.isInventoryPageDisplayed()).toBeTruthy();
        expect(await inventoryPage.getProductCount()).toBeGreaterThan(0);
    });

    console.log('Valid login flow completed.');
});

test('Reject invalid username and password @master @regression @web', async ({ page, loginPage }) => {
    await test.step('1) Submit invalid credentials', async () => {
        await loginPage.login('invalid_user', 'invalid_password');
    });

    await test.step('2) Verify access is denied', async () => {
        await expect(page).not.toHaveURL(/\/inventory\.html$/);
        await expect(page.locator('[data-test="error"]'))
            .toHaveText('Epic sadface: Username and password do not match any user in this service');
        expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
    });
});

test('Reject a valid username with the wrong password @master @regression @web', async ({ page, loginPage }) => {
    const { Username, Password } = Helper.getLoginDetails();

    await test.step('1) Submit the valid username with an incorrect password', async () => {
        await loginPage.login(Username, `${Password}_wrong`);
    });

    await test.step('2) Verify login is rejected', async () => {
        await expect(page).not.toHaveURL(/\/inventory\.html$/);
        await expect(page.locator('[data-test="error"]'))
            .toHaveText('Epic sadface: Username and password do not match any user in this service');
    });
});

test('Reject locked-out user @master @regression @web', async ({ page, loginPage }) => {
    const { Password } = Helper.getLoginDetails();

    await test.step('1) Submit the locked-out user credentials', async () => {
        await loginPage.login('locked_out_user', Password);
    });

    await test.step('2) Verify the locked-out message and remain on login', async () => {
        await expect(page).not.toHaveURL(/\/inventory\.html$/);
        await expect(page.locator('[data-test="error"]'))
            .toHaveText('Epic sadface: Sorry, this user has been locked out.');
        expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
    });
});

test('Require a username for login @master @regression @web', async ({ page, loginPage }) => {
    const { Password } = Helper.getLoginDetails();

    await test.step('1) Submit a blank username and a configured password', async () => {
        await loginPage.enterUsername('');
        await loginPage.enterPassword(Password);
        await loginPage.clickLogin();
    });

    await test.step('2) Verify the username validation message', async () => {
        await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username is required');
    });
});

test('Require a password for login @master @regression @web', async ({ page, loginPage }) => {
    const { Username } = Helper.getLoginDetails();

    await test.step('1) Submit a configured username and a blank password', async () => {
        await loginPage.enterUsername(Username);
        await loginPage.enterPassword('');
        await loginPage.clickLogin();
    });

    await test.step('2) Verify the password validation message', async () => {
        await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Password is required');
    });
});

test('Dismiss a login error @master @regression @web', async ({ page, loginPage }) => {
    await test.step('1) Trigger a login error', async () => {
        await loginPage.login('invalid_user', 'invalid_password');
        await expect(page.locator('[data-test="error"]')).toBeVisible();
    });

    await test.step('2) Dismiss the error message', async () => {
        await loginPage.clickErrorClose();
        await expect(page.locator('[data-test="error"]')).toBeHidden();
    });
});

test('Logout and deny direct inventory access @master @regression @web', async ({
    page,
    loginPage,
    inventoryPage
}) => {
    const { Username, Password } = Helper.getLoginDetails();

    await test.step('1) Sign in and verify the Products page', async () => {
        await loginPage.login(Username, Password);
        await expect(page).toHaveURL(/\/inventory\.html$/);
        expect(await inventoryPage.isInventoryPageDisplayed()).toBeTruthy();
    });

    await test.step('2) Verify the burger menu and log out', async () => {
        await inventoryPage.openBurgerMenu();
        expect(await inventoryPage.areMenuOptionsVisible()).toBeTruthy();
        await inventoryPage.logout();
        expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
        await expect(page.locator('[data-test="open-menu"]')).toHaveCount(0);
        await expect(page.locator('[data-test="shopping-cart-link"]')).toHaveCount(0);
    });

    await test.step('3) Deny direct access to the inventory URL after logout', async () => {
        await loginPage.navigateToInventory();
        await expect(page).not.toHaveURL(/\/inventory\.html$/);
        await expect(page.locator('[data-test="error"]'))
            .toContainText(/You can only access '\/inventory\.html' when you are logged in/i);
        expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
    });
});

test('Complete shopping and checkout flow @master @end-to-end @web', async ({
    page,
    loginPage,
    inventoryPage,
    cartPage,
    checkoutPage,
    checkoutOverviewPage,
    checkoutCompletePage
}) => {
    const { Username, Password } = Helper.getLoginDetails();
    const firstName = RandomDataUtil.getFirstName();
    const lastName = RandomDataUtil.getLastName();
    const postalCode = RandomDataUtil.getZipCode();
    let pageProducts: Array<{ name: string; price: string }> = [];

    await test.step('1) Sign in and capture two products at runtime', async () => {
        await loginPage.login(Username, Password);
        await expect(page).toHaveURL(/\/inventory\.html$/);
        expect(await inventoryPage.isInventoryPageDisplayed()).toBeTruthy();

        const names = await inventoryPage.getProductNames();
        const prices = await inventoryPage.getProductPrices();
        expect(names.length).toBeGreaterThanOrEqual(2);
        expect(prices.length).toBe(names.length);
        pageProducts = names.slice(0, 2).map((name, index) => ({ name, price: prices[index] }));
    });

    await test.step('2) Add products and verify cart updates', async () => {
        const firstProduct = pageProducts[0];
        const secondProduct = pageProducts[1];

        await inventoryPage.addProductToCart(firstProduct.name);
        expect(await inventoryPage.isProductRemoveButtonVisible(firstProduct.name)).toBeTruthy();
        await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

        await inventoryPage.addProductToCart(secondProduct.name);
        await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');
    });

    await test.step('3) Verify cart contents and remove the second product', async () => {
        await inventoryPage.openCart();
        expect(await cartPage.isCartPageDisplayed()).toBeTruthy();
        expect(await cartPage.getCartProductNames()).toEqual(pageProducts.map(product => product.name));
        expect(await cartPage.getCartProductQuantities()).toEqual(['1', '1']);
        expect(await cartPage.getCartProductPrices()).toEqual(pageProducts.map(product => product.price));

        await cartPage.removeProductFromCart(pageProducts[1].name);
        expect(await cartPage.getCartProductNames()).toEqual([pageProducts[0].name]);
        expect(await inventoryPage.getCartBadgeCount()).toBe('1');
        await cartPage.clickCheckout();
    });

    await test.step('4) Verify required checkout information', async () => {
        expect(await checkoutPage.isCheckoutInformationPageDisplayed()).toBeTruthy();

        await checkoutPage.clickContinue();
        await expect(page.locator('[data-test="error"]')).toHaveText('Error: First Name is required');

        await checkoutPage.enterFirstName(firstName);
        await checkoutPage.clickContinue();
        await expect(page.locator('[data-test="error"]')).toHaveText('Error: Last Name is required');

        await checkoutPage.enterLastName(lastName);
        await checkoutPage.clickContinue();
        await expect(page.locator('[data-test="error"]')).toHaveText('Error: Postal Code is required');

        await checkoutPage.enterPostalCode(postalCode);
        await checkoutPage.clickContinue();
    });

    await test.step('5) Verify order summary and monetary calculations', async () => {
        expect(await checkoutOverviewPage.isCheckoutOverviewPageDisplayed()).toBeTruthy();
        expect(await checkoutOverviewPage.getOrderProductNames()).toEqual([pageProducts[0].name]);
        expect(await checkoutOverviewPage.getOrderProductQuantities()).toEqual(['1']);
        expect(await checkoutOverviewPage.getOrderProductPrices()).toEqual([pageProducts[0].price]);

        const expectedItemTotal = Number(Helper.convertPriceToNumber(pageProducts[0].price).toFixed(2));
        const displayedItemTotal = Number(
            Helper.convertPriceToNumber(await checkoutOverviewPage.getItemTotal()).toFixed(2)
        );
        const tax = Number(Helper.convertPriceToNumber(await checkoutOverviewPage.getTax()).toFixed(2));
        const total = Number(Helper.convertPriceToNumber(await checkoutOverviewPage.getTotal()).toFixed(2));

        expect(displayedItemTotal).toBe(expectedItemTotal);
        expect(Number((displayedItemTotal + tax).toFixed(2))).toBe(total);
    });

    await test.step('6) Complete the order, return home, and log out', async () => {
        await checkoutOverviewPage.clickFinish();
        expect(await checkoutCompletePage.isCheckoutCompletePageDisplayed()).toBeTruthy();
        await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');

        await checkoutCompletePage.clickBackHome();
        expect(await inventoryPage.isInventoryPageDisplayed()).toBeTruthy();
        await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveCount(0);

        await inventoryPage.openBurgerMenu();
        await inventoryPage.logout();
        expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
    });

    console.log('End-to-end shopping flow completed.');
});
