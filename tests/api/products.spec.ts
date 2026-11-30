import { getApiConfigNumber, test, expect } from '../../fixtures/apiFixtures';
import { Routes } from '../../api/endpoints/router';
import { RandomDataUtil } from '../../utils/dataGenerator';

const PRODUCT_ID = getApiConfigNumber('PRODUCT_ID');
const LIMIT = getApiConfigNumber('LIMIT');

test('Get all products @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request for all products', async () => {
        const response = await apiRequest.get(Routes.GET_ALL_PRODUCTS);

        expect(response.status(), 'Expected status 200 for getting all products').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'Response body should be an array').toBe(true);
        expect(products.length, 'Product array should contain at least one product').toBeGreaterThan(0);

        await test.step('2) Validate important product fields', async () => {
            const product = products[0];
            expect(product.id, 'Product should have an id').toBeDefined();
            expect(product.title, 'Product should have a title').toBeDefined();
            expect(product.price, 'Product should have a price').toBeDefined();
            expect(product.category, 'Product should have a category').toBeDefined();
            expect(product.image, 'Product should have an image').toBeDefined();
        });
    });
});

test('Get product by ID @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request for product by ID', async () => {
        const url = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting product by ID').toBe(200);

        const product = await response.json();
        expect(product.id, 'Returned product ID should match the requested ID').toBe(PRODUCT_ID);
        expect(product.title, 'Product should have a title').toBeDefined();
        expect(product.price, 'Product should have a price').toBeDefined();
        expect(product.category, 'Product should have a category').toBeDefined();
        expect(product.image, 'Product should have an image').toBeDefined();
    });
});

test('Get products with limit @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with limit parameter', async () => {
        const url = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting products with limit').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'Response should be an array').toBe(true);
        expect(products.length, `Returned product count should match the requested limit of ${LIMIT}`).toBe(LIMIT);
    });
});

test('Sort products ascending @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with ascending sort parameter', async () => {
        const url = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for sorting products ascending').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'Response should be an array').toBe(true);

        const ids = products.map((product: { id: number }) => product.id);
        const sortedIds = [...ids].sort((a: number, b: number) => a - b);
        expect(ids, 'Product IDs should be in ascending order').toEqual(sortedIds);
    });
});

test('Sort products descending @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with descending sort parameter', async () => {
        const url = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for sorting products descending').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'Response should be an array').toBe(true);

        const ids = products.map((product: { id: number }) => product.id);
        const sortedIds = [...ids].sort((a: number, b: number) => b - a);
        expect(ids, 'Product IDs should be in descending order').toEqual(sortedIds);
    });
});

test('Get all product categories @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request for all categories', async () => {
        const response = await apiRequest.get(Routes.GET_ALL_CATEGORIES);

        expect(response.status(), 'Expected status 200 for getting all categories').toBe(200);

        const categories = await response.json();
        expect(Array.isArray(categories), 'Response should be an array').toBe(true);
        expect(categories.length, 'Category list should not be empty').toBeGreaterThan(0);
    });
});

test('Get products by category @master @regression @api', async ({ apiRequest }) => {
    const category = 'electronics';

    await test.step('1) Send GET request for products by category', async () => {
        const url = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', category);
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting products by category').toBe(200);

        const products = await response.json();
        expect(Array.isArray(products), 'Response should be an array').toBe(true);

        await test.step('2) Verify every product belongs to the requested category', async () => {
            products.forEach((product: { category: string }, index: number) => {
                expect(
                    product.category,
                    `Product at index ${index} should belong to category '${category}'`
                ).toBe(category);
            });
        });
    });
});

test('Product CRUD - Create @master @regression @api', async ({ apiRequest }) => {
    const productPayload = RandomDataUtil.generateProductPayload();

    await test.step('1) Send POST request to create a product', async () => {
        const response = await apiRequest.post(Routes.CREATE_PRODUCT, {
            data: productPayload
        });

        expect(response.status(), 'Expected status 201 for product creation').toBe(201);

        const createdProduct = await response.json();
        expect(createdProduct.id, 'A product ID should be returned').toBeDefined();
        expect(createdProduct.title, 'Response should contain the submitted title').toBe(productPayload.title);
        expect(createdProduct.price, 'Response should contain the submitted price').toBe(productPayload.price);
        expect(createdProduct.category, 'Response should contain the submitted category').toBe(productPayload.category);
    });
});

test('Product CRUD - Update @master @regression @api', async ({ apiRequest }) => {
    const updatePayload = RandomDataUtil.generateUpdatedProductPayload();

    await test.step('1) Send PUT request to update a product', async () => {
        const url = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await apiRequest.put(url, {
            data: updatePayload
        });

        expect(response.status(), 'Expected status 200 for product update').toBe(200);

        const updatedProduct = await response.json();
        expect(updatedProduct.id, 'Returned product ID should match the requested ID').toBe(PRODUCT_ID);
        expect(updatedProduct.title, 'Response should contain the updated title').toBe(updatePayload.title);
        expect(updatedProduct.price, 'Response should contain the updated price').toBe(updatePayload.price);
    });
});

test('Product CRUD - Delete @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send DELETE request to delete a product', async () => {
        const url = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await apiRequest.delete(url);

        expect(response.status(), 'Expected status 200 for product deletion').toBe(200);

        const responseBody = await response.json();
        expect(responseBody, 'Response body should be present where the API contract provides one').toBeDefined();
    });
});
