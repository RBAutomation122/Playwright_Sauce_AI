import { getApiConfigNumber, getApiConfigValue, test, expect } from '../../fixtures/apiFixtures';
import { Routes } from '../../api/endpoints/router';
import { RandomDataUtil } from '../../utils/dataGenerator';

const CART_ID = getApiConfigNumber('CART_ID');
const USER_ID = getApiConfigNumber('USER_ID');
const LIMIT = getApiConfigNumber('LIMIT');
const START_DATE = getApiConfigValue('START_DATE');
const END_DATE = getApiConfigValue('END_DATE');

test('Get all carts @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request for all carts', async () => {
        const response = await apiRequest.get(Routes.GET_ALL_CARTS);

        expect(response.status(), 'Expected status 200 for getting all carts').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'Response should be an array').toBe(true);
        expect(carts.length, 'Cart array should not be empty').toBeGreaterThan(0);
    });
});

test('Get cart by ID @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request for cart by ID', async () => {
        const url = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting cart by ID').toBe(200);

        const cart = await response.json();
        expect(cart.id, 'Returned cart ID should match the requested ID').toBe(CART_ID);
    });
});

test('Get carts by date range @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with start and end dates', async () => {
        const url = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', START_DATE)
            .replace('{enddate}', END_DATE);
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting carts by date range').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'Response should be an array').toBe(true);

        await test.step('2) Verify returned carts fall within the requested date range', async () => {
            carts.forEach((cart: { date: string }, index: number) => {
                expect(
                    cart.date >= START_DATE && cart.date <= END_DATE,
                    `Cart at index ${index} should fall within the requested date range`
                ).toBe(true);
            });
        });
    });
});

test('Get user cart @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request for user cart', async () => {
        const url = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting user cart').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'Response should be an array').toBe(true);

        await test.step('2) Verify returned carts belong to the requested user', async () => {
            carts.forEach((cart: { userId: number }, index: number) => {
                expect(cart.userId, `Cart at index ${index} should belong to user ID ${USER_ID}`).toBe(USER_ID);
            });
        });
    });
});

test('Get carts with limit @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with limit parameter', async () => {
        const url = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting carts with limit').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'Response should be an array').toBe(true);
        expect(carts.length, `Returned cart count should match the requested limit of ${LIMIT}`).toBe(LIMIT);
    });
});

test('Sort carts ascending @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with ascending sort parameter', async () => {
        const url = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for sorting carts ascending').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'Response should be an array').toBe(true);

        const ids = carts.map((cart: { id: number }) => cart.id);
        const sortedIds = [...ids].sort((a: number, b: number) => a - b);
        expect(ids, 'Cart IDs should be in ascending order').toEqual(sortedIds);
    });
});

test('Sort carts descending @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with descending sort parameter', async () => {
        const url = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for sorting carts descending').toBe(200);

        const carts = await response.json();
        expect(Array.isArray(carts), 'Response should be an array').toBe(true);

        const ids = carts.map((cart: { id: number }) => cart.id);
        const sortedIds = [...ids].sort((a: number, b: number) => b - a);
        expect(ids, 'Cart IDs should be in descending order').toEqual(sortedIds);
    });
});

test('Cart CRUD - Create @master @regression @api', async ({ apiRequest }) => {
    const cartPayload = RandomDataUtil.generateCartPayload(USER_ID);

    await test.step('1) Send POST request to create a cart', async () => {
        const response = await apiRequest.post(Routes.CREATE_CART, {
            data: cartPayload
        });

        expect(response.status(), 'Expected status 201 for cart creation').toBe(201);

        const createdCart = await response.json();
        expect(createdCart.id, 'A cart ID should be returned').toBeDefined();
        expect(createdCart.userId, 'Response should contain the submitted user ID').toBe(cartPayload.userId);
        expect(createdCart.products, 'Response should contain the submitted products').toEqual(cartPayload.products);
    });
});

test('Cart CRUD - Update @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send PUT request to update a cart', async () => {
        const url = Routes.UPDATE_CART.replace('{id}', String(CART_ID));

        const currentResponse = await apiRequest.get(url);
        expect(currentResponse.status(), 'Expected status 200 before updating the cart').toBe(200);
        const currentCart: {
            userId: number;
            date: string;
            products: Array<{ productId: number; quantity: number }>;
        } = await currentResponse.json();
        expect(currentCart.products.length, 'The cart should contain a product to update').toBeGreaterThan(0);

        const updatePayload = {
            userId: currentCart.userId,
            date: currentCart.date,
            products: currentCart.products.map(product => ({
                ...product,
                quantity: product.quantity + 1
            }))
        };
        const response = await apiRequest.put(url, {
            data: updatePayload
        });

        expect(response.status(), 'Expected status 200 for cart update').toBe(200);

        const updatedCart = await response.json();
        expect(updatedCart.products, 'Response should reflect the updated product quantity').toEqual(updatePayload.products);
    });
});

test('Cart CRUD - Delete @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send DELETE request to delete a cart', async () => {
        const url = Routes.DELETE_CART.replace('{id}', String(CART_ID));
        const response = await apiRequest.delete(url);

        expect(response.status(), 'Expected status 200 for cart deletion').toBe(200);

        const responseBody = await response.json();
        expect(responseBody, 'Response body should be present where applicable').toBeDefined();
    });
});
