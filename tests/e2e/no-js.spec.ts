import { expect, test } from '@playwright/test';
import { clinicsData } from './helpers';

test.use({ javaScriptEnabled: false });

for (const clinic of clinicsData.clinics) {
  test(`${clinic.id}: JS 없이도 상세 정보가 HTML 에 있다`, async ({ page }) => {
    const response = await page.goto(`/clinics/${clinic.slug}`);
    expect(response?.status()).toBe(200);
    const text = await page.locator('body').innerText();
    const { weekdays, saturday } = clinic.openingHours;

    expect(text).toContain(clinic.address.display);
    expect(text).toContain(clinic.specialty);
    expect(text).toContain(`${weekdays.opens}-${weekdays.closes}`);
    expect(text).toContain(saturday ? `${saturday.opens}-${saturday.closes}` : '휴무');
    expect(text).toContain(clinic.parking ? '주차 가능' : '주차 불가');
    for (const { question } of clinic.faq) expect(text).toContain(question);
    expect(clinic.faq).toHaveLength(3);
  });
}

test('존재하지 않는 지점 /clinics/c99 는 404 를 돌려준다', async ({ page }) => {
  const response = await page.goto('/clinics/c99');
  expect(response?.status()).toBe(404);
});
