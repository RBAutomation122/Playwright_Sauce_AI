import { getApiConfigNumber, test, expect } from '../../fixtures/apiFixtures';
import { Routes } from '../../api/endpoints/router';
import { RandomDataUtil } from '../../utils/dataGenerator';

const USER_ID = getApiConfigNumber('USER_ID');
const LIMIT = getApiConfigNumber('LIMIT');

test('Get all users @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request for all users', async () => {
        const response = await apiRequest.get(Routes.GET_ALL_USERS);

        expect(response.status(), 'Expected status 200 for getting all users').toBe(200);

        const users = await response.json();
        expect(Array.isArray(users), 'Response should be an array').toBe(true);
        expect(users.length, 'User array should not be empty').toBeGreaterThan(0);
    });
});

test('Get user by ID @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request for user by ID', async () => {
        const url = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting user by ID').toBe(200);

        const user = await response.json();
        expect(user.id, 'Returned user ID should match the requested ID').toBe(USER_ID);
    });
});

test('Get users with limit @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with limit parameter', async () => {
        const url = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for getting users with limit').toBe(200);

        const users = await response.json();
        expect(Array.isArray(users), 'Response should be an array').toBe(true);
        expect(users.length, `Returned user count should match the requested limit of ${LIMIT}`).toBe(LIMIT);
    });
});

test('Sort users ascending @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with ascending sort parameter', async () => {
        const url = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for sorting users ascending').toBe(200);

        const users = await response.json();
        expect(Array.isArray(users), 'Response should be an array').toBe(true);

        const ids = users.map((user: { id: number }) => user.id);
        const sortedIds = [...ids].sort((a: number, b: number) => a - b);
        expect(ids, 'User IDs should be in ascending order').toEqual(sortedIds);
    });
});

test('Sort users descending @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send GET request with descending sort parameter', async () => {
        const url = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await apiRequest.get(url);

        expect(response.status(), 'Expected status 200 for sorting users descending').toBe(200);

        const users = await response.json();
        expect(Array.isArray(users), 'Response should be an array').toBe(true);

        const ids = users.map((user: { id: number }) => user.id);
        const sortedIds = [...ids].sort((a: number, b: number) => b - a);
        expect(ids, 'User IDs should be in descending order').toEqual(sortedIds);
    });
});

test('User CRUD - Create @master @regression @api', async ({ apiRequest }) => {
    const userPayload = RandomDataUtil.generateUserPayload();

    await test.step('1) Send POST request to create a user', async () => {
        const response = await apiRequest.post(Routes.CREATE_USER, {
            data: userPayload
        });

        expect(response.status(), 'Expected status 201 for user creation').toBe(201);

        const createdUser = await response.json();
        expect(typeof createdUser.id, 'The response should contain a generated numeric user ID').toBe('number');
    });
});

test('User CRUD - Update @master @regression @api', async ({ apiRequest }) => {
    const updatePayload = RandomDataUtil.generateUserUpdatePayload();

    await test.step('1) Send PUT request to update a user', async () => {
        const url = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
        const response = await apiRequest.put(url, {
            data: updatePayload
        });

        expect(response.status(), 'Expected status 200 for user update').toBe(200);

        const updatedUser = await response.json();
        expect(updatedUser.email, 'Response should contain the updated email').toBe(updatePayload.email);
        expect(updatedUser.username, 'Response should contain the updated username').toBe(updatePayload.username);
    });
});

test('User CRUD - Delete @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send DELETE request to delete a user', async () => {
        const url = Routes.DELETE_USER.replace('{id}', String(USER_ID));
        const response = await apiRequest.delete(url);

        expect(response.status(), 'Expected status 200 for user deletion').toBe(200);

        const responseBody = await response.json();
        expect(responseBody, 'Response body should be present where applicable').toBeDefined();
    });
});
