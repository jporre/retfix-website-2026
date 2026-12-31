import { expect, test } from '@playwright/test';

test('una tienda puede elegir un oficio, revisar el ejemplo y sumarlo al plan', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#servicios');
	const catalogo = page.locator('#oficios');
	const ejemplos = [
		'Electricidad',
		'Mantenimiento general',
		'Pintura y terminaciones',
		'Carpintería y muebles',
		'Obras menores',
		'Gasfitería'
	];
	await expect(catalogo.getByRole('link')).toHaveCount(ejemplos.length);
	for (const nombre of ejemplos) {
		await page.getByRole('link', { name: 'Ver los seis servicios' }).click();
		await catalogo.getByRole('link', { name: nombre, exact: true }).click();
		await expect(page.getByRole('heading', { name: nombre, exact: true })).toBeVisible();
		await expect(
			page
				.getByRole('group', { name: 'Fotos de fallas de ejemplo' })
				.getByRole('button', { pressed: true })
		).toHaveAccessibleName(new RegExp(nombre));
	}
	await page.getByRole('button', { name: 'Confirmar ticket' }).click();
	await page.getByRole('link', { name: 'Incluir en mi plan' }).click();
	await expect(page.getByRole('textbox', { name: 'Necesidad de mantenimiento' })).toHaveValue(
		/Gasfitería.+goteo/
	);
});
