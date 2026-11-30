import { APIRequestContext, test as base, request } from '@playwright/test';
import * as dotenv from 'dotenv';
import { Routes } from '../api/endpoints/router';

const { parsed: envFile } = dotenv.config();
export const apiEnvironment = {
    baseURL: process.env.API_BASE_URL?.trim() || envFile?.API_BASE_URL?.trim() || Routes.BASE_URL,
    username: process.env.API_USERNAME || envFile?.API_USERNAME || envFile?.USERNAME,
    password: process.env.API_PASSWORD || envFile?.API_PASSWORD || envFile?.PASSWORD
};

export function getApiConfigValue(name: string): string {
    const value = process.env[name] || envFile?.[name];

    if (!value?.trim()) {
        throw new Error(`${name} must be configured in the environment.`);
    }

    return value.trim();
}

export function getApiConfigNumber(name: string): number {
    const value = Number(getApiConfigValue(name));

    if (!Number.isInteger(value) || value <= 0) {
        throw new Error(`${name} must be a positive integer.`);
    }

    return value;
}

type ApiFixtures = {
    apiRequest: APIRequestContext;
};

export const test = base.extend<ApiFixtures>({
    apiRequest: async ({}, use) => {
        const context = await request.newContext({
            baseURL: apiEnvironment.baseURL
        });
        await use(context);
        await context.dispose();
    }
});

export { expect } from '@playwright/test';
