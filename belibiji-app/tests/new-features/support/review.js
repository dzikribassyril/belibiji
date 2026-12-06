import { expect } from '@playwright/test';
export async function openReview(page, api) {
  api.role = 'CUSTOMER';
  await page.route('**/api/v1/order/order-test', (route) => route.fulfill({ json: { data: {
    orderId: 'order-test', customerId: 'user-test', totalPrice: 15000, shippingCost: 0, shippingAddress: 'Alamat Uji', orderStatus: 'delivered', createdAt: '2026-11-01T00:00:00.000Z', payment: { paymentId: 'payment-test', paymentMethod: 'snap', paymentStatus: 'paid' },
    orderItems: [{ orderItemId: 'item-test', quantity: 1, price: 15000, product: { productId: 'product-test', productName: 'Benih Cabai Uji' } }],
  } } }));
  await page.route('**/api/v1/product/review/item-test', (route) => route.fulfill({ status: 404, json: { message: 'review not found' } }));
  await page.goto('/order/order-test'); await page.getByRole('button', { name: '⭐ Beri Review' }).click();
  await expect(page.getByRole('heading', { name: 'Beri Rating Produk' })).toBeVisible();
}
