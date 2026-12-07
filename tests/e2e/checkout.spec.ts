import { test, expect } from '../../src/fixtures/pages';

const CUSTOMER = { firstName: 'edward', lastName: 'sena', postalCode: '230005' };

test.describe('Checkout', () => {
  test('complete a purchase @smoke', async ({ loggedInInventory, cartPage, checkoutPage, page }) => {
    const product = 'Sauce Labs Backpack';
    const productTwo = 'Sauce Labs Bike Light';
    await loggedInInventory.addToCart(product);
    await loggedInInventory.addToCart(productTwo);
    await loggedInInventory.openCart();

    await cartPage.checkout();
    await checkoutPage.fillInformation(CUSTOMER.firstName, CUSTOMER.lastName, CUSTOMER.postalCode);
    await checkoutPage.continueOrder();
    await checkoutPage.finish();

    await expect(page).toHaveURL('/checkout-complete.html');
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('form void to visualize error @regression', async ({ loggedInInventory, cartPage, checkoutPage }) => {
    const product = 'Sauce Labs Backpack';
    const productTwo = 'Sauce Labs Bike Light';
    await loggedInInventory.addToCart(product);
    await loggedInInventory.addToCart(productTwo);
    await loggedInInventory.openCart();

    await cartPage.checkout();
    await checkoutPage.continueOrder();

    await expect(checkoutPage.errorMessage).toContainText('First Name is required');
  });
});
