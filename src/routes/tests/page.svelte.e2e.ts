import { expect, test } from '@playwright/test';

test('el visitante encuentra la cobertura, los proyectos especiales y los contactos en el móvil', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	const menu = page.getByRole('navigation', { name: 'Móvil' });
	await page.getByRole('button', { name: 'Abrir menú' }).click();
	await menu.getByRole('link', { name: 'Por qué RetFix' }).click();
	await expect(page.locator('#titulo-origen')).toBeInViewport();
	await page.getByRole('link', { name: 'Qué incluye el plan mensual' }).click();
	await expect(page.locator('#plan')).toBeInViewport();
	await expect(page.locator('#plan')).toContainText('cotizamos por separado');
	await page.getByRole('button', { name: 'Abrir menú' }).click();
	await menu.getByRole('link', { name: 'Obras y muebles' }).click();
	await expect(page.locator('#titulo-obras')).toBeInViewport();
	for (const [titulo, consulta] of [
		['Constructora', 'remodelación'],
		['Taller de muebles', 'mobiliario']
	]) {
		const proyecto = page
			.getByRole('article')
			.filter({ has: page.getByRole('heading', { name: titulo }) });
		const enlace = await proyecto.getByRole('link').getAttribute('href');
		const destino = new URL(enlace ?? '');
		expect(destino.origin + destino.pathname).toBe('https://wa.me/56932273946');
		expect(destino.searchParams.get('text')).toContain(consulta);
	}
	const pie = page.getByRole('contentinfo');
	await expect(pie.getByRole('link', { name: 'secretaria@retfix.cl' })).toHaveAttribute(
		'href',
		'mailto:secretaria@retfix.cl'
	);
	await expect(pie.getByRole('link', { name: '+56 9 3227 3946' })).toHaveAttribute(
		'href',
		'tel:+56932273946'
	);
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('la navegación y el folio caben completos en un teléfono angosto', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	await page.goto('/');
	await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeInViewport({ ratio: 1 });
	await expect(page.getByRole('link', { name: /Seguir el ticket 0142/ })).toBeInViewport({
		ratio: 1
	});
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
	await page.getByRole('link', { name: 'Probar con una foto' }).click();
	const folio = page.locator('#servicios .folio');
	await expect(folio).toHaveText('0142');
	await expect(folio).toHaveCSS('white-space', 'nowrap');
	await page.getByRole('button', { name: 'Confirmar ticket' }).click();
	await page.getByRole('link', { name: 'Seguir la reparación del foco' }).click();
	await expect(page.locator('#caso')).toBeInViewport();
	await expect(page.getByText('2 de 3 focos activos')).toBeInViewport();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
