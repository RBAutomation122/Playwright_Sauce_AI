export class Helper {

    static convertPriceToNumber(price: string): number {
        const cleaned = price.replace(/[^0-9.]/g, '');
        return Number(cleaned);
    }

    static getProductDetails() {
        return {
            productName: "Sauce Labs Backpack",
            productQuantity: "1",
            totalPrice: "$29.99"
        };
    }

    static getLoginDetails() {
        const Username = process.env.APP_USERNAME;
        const Password = process.env.APP_PASSWORD;

        if (!Username || !Password) {
            throw new Error('APP_USERNAME and APP_PASSWORD must be configured in the environment.');
        }

        return {
            Username,
            Password
        };
    }
}
