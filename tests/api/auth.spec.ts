import { apiEnvironment, test, expect } from '../../fixtures/apiFixtures';
import { Routes } from '../../api/endpoints/router';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Successful login @master @sanity @api', async ({ apiRequest }) => {
    await test.step('1) Send POST request with valid credentials', async () => {
        const username = apiEnvironment.username;
        const password = apiEnvironment.password;

        if (!username || !password) {
            throw new Error('USERNAME and PASSWORD must be configured in the environment.');
        }

        const response = await apiRequest.post(Routes.AUTH_LOGIN, {
            data: {
                username,
                password
            }
        });

        expect(response.status(), 'Expected status 201 for successful login').toBe(201);

        const responseBody = await response.json();
        expect(responseBody.token).toBeDefined();
        expect(responseBody.token, 'Token should exist in the response').toBeTruthy();
        expect(typeof responseBody.token, 'Token should be a string').toBe('string');
        expect(responseBody.token.length, 'Token should be a non-empty string').toBeGreaterThan(0);
    });
});

test('Invalid login @master @regression @api', async ({ apiRequest }) => {
    await test.step('1) Send POST request with invalid credentials', async () => {
        const response = await apiRequest.post(Routes.AUTH_LOGIN, {
            data: {
                username: RandomDataUtil.getUsername(),
                password: RandomDataUtil.getPassword()
            }
        });

        const responseBody = await response.text();
        expect(response.status(), 'Expected status 401 for invalid login').toBe(401);
        expect(responseBody, 'Expected authentication error message').toBe(
            'username or password is incorrect'
        );
    });
});
