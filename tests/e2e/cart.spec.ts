import { test, expect } from '../../src/fixtures/pages';

test.describe('Cart', () => {
  test('add a product to the cart and see badge @smoke', async ({ loggedInInventory }) => {
    const product = 'Sauce Labs Backpack';
    await loggedInInventory.addToCart(product);

    await expect(loggedInInventory.cartBadge).toHaveText('1');
  });

  test('products in the cart @regression', async ({ loggedInInventory, cartPage, page }) => {
    const product = 'Sauce Labs Backpack';
    const productTwo = 'Sauce Labs Bike Light';
    await loggedInInventory.addToCart(product);
    await loggedInInventory.addToCart(productTwo);
    await loggedInInventory.openCart();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.itemNames).toHaveText([product, productTwo]);
  });

  test('Delete product @regression', async ({ loggedInInventory, cartPage }) => {
    const product = 'Sauce Labs Backpack';
    const productTwo = 'Sauce Labs Bike Light';
    await loggedInInventory.addToCart(product);
    await loggedInInventory.addToCart(productTwo);
    await loggedInInventory.openCart();
    await cartPage.removeItem(product);

    await expect(cartPage.itemNames).toHaveText(productTwo);
    await expect(loggedInInventory.cartBadge).toHaveText('1');
    await expect(cartPage.items).toHaveCount(1);
  });

  test('badge void @regression', async ({ loggedInInventory, cartPage }) => {
    const product = 'Sauce Labs Backpack';
    await loggedInInventory.addToCart(product);
    await loggedInInventory.openCart();
    await cartPage.removeItem(product);

    await expect(loggedInInventory.cartBadge).toBeHidden();
  });
});
