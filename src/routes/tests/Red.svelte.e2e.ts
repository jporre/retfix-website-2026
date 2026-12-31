import { expect, test } from '@playwright/test';

test('la simulación recalcula los avisos y lleva las cifras al plan', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#red');
	const red = page.locator('#red');
	const tiendas = red.getByRole('slider', { name: 'Cantidad de tiendas en la simulación' });
	const fallas = red.getByRole('slider', { name: 'Fallas por tienda al mes' });
	const total = red.locator('[aria-live]');
	await expect(total).toHaveText('100 avisos por coordinar');
	await tiendas.press('Home');
	await fallas.press('Home');
	await expect(total).toHaveText('1 aviso por coordinar');
	await tiendas.press('End');
	await fallas.press('End');
	await expect(total).toHaveText(/1\.?500\s*avisos por coordinar/);
	await red.getByRole('link', { name: 'Usar estas cifras en mi plan' }).click();
	await expect(page.getByRole('spinbutton', { name: 'Tiendas' })).toHaveValue('100');
	await expect(page.getByRole('textbox', { name: 'Necesidad de mantenimiento' })).toHaveValue(
		'Estimamos 15 fallas por tienda al mes.'
	);
});
