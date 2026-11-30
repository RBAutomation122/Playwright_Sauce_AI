import { getApiConfigNumber, test, expect } from '../../fixtures/apiFixtures';
import { Routes } from '../../api/endpoints/router';
import Ajv from 'ajv';

const PRODUCT_ID = getApiConfigNumber('PRODUCT_ID');
const USER_ID = getApiConfigNumber('USER_ID');
const CART_ID = getApiConfigNumber('CART_ID');

const ajv = new Ajv({ allErrors: true, strict: false });

const productSchema = {
    type: 'object',
    properties: {
        id: { type: 'number' },
        title: { type: 'string' },
        price: { type: 'number' },
        category: { type: 'string' },
        image: { type: 'string' },
        description: { type: 'string' },
        rating: {
            type: 'object',
            properties: {
                rate: { type: 'number' },
                count: { type: 'number' }
            },
            required: ['rate', 'count']
        }
    },
    required: ['id', 'title', 'price', 'category', 'image']
};

const userSchema = {
    type: 'object',
    properties: {
        id: { type: 'number' },
        email: { type: 'string' },
        username: { type: 'string' },
        password: { type: 'string' },
        name: {
            type: 'object',
            properties: {
                firstname: { type: 'string' },
                lastname: { type: 'string' }
            },
            required: ['firstname', 'lastname']
        },
        address: {
            type: 'object',
            properties: {
                city: { type: 'string' },
                street: { type: 'string' },
                number: { type: 'number' },
                zipcode: { type: 'string' },
                geolocation: {
                    type: 'object',
                    properties: {
                        lat: { type: 'string' },
                        long: { type: 'string' }
                    },
                    required: ['lat', 'long']
                }
            },
            required: ['city', 'street', 'number', 'zipcode', 'geolocation']
        },
        phone: { type: 'string' }
    },
    required: ['id', 'email', 'username', 'password', 'name', 'address', 'phone']
};

const cartSchema = {
    type: 'object',
    properties: {
        id: { type: 'number' },
        userId: { type: 'number' },
        date: { type: 'string' },
        products: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    productId: { type: 'number' },
                    quantity: { type: 'number' }
                },
                required: ['productId', 'quantity']
            }
        }
    },
    required: ['id', 'userId', 'date', 'products']
};

test('Product response schema validation @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Retrieve a product by ID', async () => {
        const url = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting product by ID').toBe(200);

        const product = await response.json();

        await test.step('2) Validate the response against the product schema', async () => {
            const validate = ajv.compile(productSchema);
            const valid = validate(product);

            expect(valid, `Product schema validation failed: ${JSON.stringify(validate.errors)}`).toBe(true);
        });
    });
});

test('User response schema validation @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Retrieve a user by ID', async () => {
        const url = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting user by ID').toBe(200);

        const user = await response.json();

        await test.step('2) Validate the response against the user schema', async () => {
            const validate = ajv.compile(userSchema);
            const valid = validate(user);

            expect(valid, `User schema validation failed: ${JSON.stringify(validate.errors)}`).toBe(true);
        });
    });
});

test('Cart response schema validation @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Retrieve a cart by ID', async () => {
        const url = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting cart by ID').toBe(200);

        const cart = await response.json();

        await test.step('2) Validate the response against the cart schema', async () => {
            const validate = ajv.compile(cartSchema);
            const valid = validate(cart);

            expect(valid, `Cart schema validation failed: ${JSON.stringify(validate.errors)}`).toBe(true);
        });
    });
});
