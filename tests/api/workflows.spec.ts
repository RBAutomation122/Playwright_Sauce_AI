import { getApiConfigNumber, test, expect } from '../../fixtures/apiFixtures';
import { Routes } from '../../api/endpoints/router';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Product CRUD workflow @master @end-to-end @api', async ({ apiRequest }) => {
    const productPayload = RandomDataUtil.generateProductPayload();
    let productId: number;

    await test.step('1) Create a product', async () => {
        const response = await apiRequest.post(Routes.CREATE_PRODUCT, {
            data: productPayload
        });

        expect(response.status(), 'Expected status 201 for product creation').toBe(201);

        const createdProduct = await response.json();
        productId = createdProduct.id;
        expect(productId, 'A product ID should be returned').toBeDefined();
        expect(createdProduct.title, 'Response should contain the submitted title').toBe(productPayload.title);
    });

    await test.step('2) Update the same product', async () => {
        const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
        const url = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));

        const response = await apiRequest.put(url, {
            data: updatePayload
        });

        expect(response.status(), 'Expected status 200 for product update').toBe(200);

        const updatedProduct = await response.json();
        expect(updatedProduct.id, 'Updated product ID should match the created product ID').toBe(productId);
        expect(updatedProduct.title, 'Response should contain the updated title').toBe(updatePayload.title);
        expect(updatedProduct.price, 'Response should contain the updated price').toBe(updatePayload.price);
    });

    await test.step('3) Delete the same product', async () => {
        const url = Routes.DELETE_PRODUCT.replace('{id}', String(productId));

        const response = await apiRequest.delete(url);

        expect(response.status(), 'Expected status 200 for product deletion').toBe(200);
    });
});

test('User CRUD workflow @master @end-to-end @api', async ({ apiRequest }) => {
    const userPayload = RandomDataUtil.generateUserPayload();
    let userId: number;

    await test.step('1) Create a user', async () => {
        const response = await apiRequest.post(Routes.CREATE_USER, {
            data: userPayload
        });

        expect(response.status(), 'Expected status 201 for user creation').toBe(201);

        const createdUser = await response.json();
        userId = createdUser.id;
        expect(typeof userId, 'The response should contain a generated numeric user ID').toBe('number');
    });

    await test.step('2) Update the same user', async () => {
        const updatePayload = RandomDataUtil.generateUserUpdatePayload();
        const url = Routes.UPDATE_USER.replace('{id}', String(userId));

        const response = await apiRequest.put(url, {
            data: updatePayload
        });

        expect(response.status(), 'Expected status 200 for user update').toBe(200);

        const updatedUser = await response.json();
        expect(updatedUser.email, 'Response should contain the updated email').toBe(updatePayload.email);
        expect(updatedUser.username, 'Response should contain the updated username').toBe(updatePayload.username);
    });

    await test.step('3) Delete the same user', async () => {
        const url = Routes.DELETE_USER.replace('{id}', String(userId));

        const response = await apiRequest.delete(url);

        expect(response.status(), 'Expected status 200 for user deletion').toBe(200);
    });
});

test('Cart CRUD workflow @master @end-to-end @api', async ({ apiRequest }) => {
    const userId = getApiConfigNumber('USER_ID');
    const cartPayload = RandomDataUtil.generateCartPayload(userId);
    let cartId: number;

    await test.step('1) Create a cart', async () => {
        const response = await apiRequest.post(Routes.CREATE_CART, {
            data: cartPayload
        });

        expect(response.status(), 'Expected status 201 for cart creation').toBe(201);

        const createdCart = await response.json();
        cartId = createdCart.id;
        expect(cartId, 'A cart ID should be returned').toBeDefined();
        expect(createdCart.userId, 'Response should contain the submitted user ID').toBe(cartPayload.userId);
        expect(createdCart.products, 'Response should contain the submitted products').toEqual(cartPayload.products);
    });

    await test.step('2) Update the same cart', async () => {
        const updatePayload = {
            ...cartPayload,
            products: cartPayload.products.map(product => ({
                ...product,
                quantity: product.quantity + 1
            }))
        };
        const url = Routes.UPDATE_CART.replace('{id}', String(cartId));

        const response = await apiRequest.put(url, {
            data: updatePayload
        });

        expect(response.status(), 'Expected status 200 for cart update').toBe(200);

        const updatedCart = await response.json();
        expect(updatedCart.products, 'Response should reflect the updated product quantity').toEqual(updatePayload.products);
    });

    await test.step('3) Delete the same cart', async () => {
        const url = Routes.DELETE_CART.replace('{id}', String(cartId));

        const response = await apiRequest.delete(url);

        expect(response.status(), 'Expected status 200 for cart deletion').toBe(200);
    });
});
