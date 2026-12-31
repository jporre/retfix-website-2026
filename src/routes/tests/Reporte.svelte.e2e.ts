import { expect, test } from '@playwright/test';

test('Operaciones puede seguir una corrección y comparar las fotos del cierre', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#reporte');
	const reporte = page.locator('#reporte');
	const revision = reporte.getByRole('link', { name: /Revisar arreglo de Providencia/ });
	await expect(revision).toContainText('Por aprobar');
	await revision.click();
	await page.getByRole('button', { name: 'Pedir ajuste' }).click();
	await expect(revision).toContainText('Ajuste solicitado');
	await page.getByRole('button', { name: 'Ver corrección' }).click();
	await expect(revision).toContainText('Corrección por aprobar');
	await page.getByRole('button', { name: 'Aprobar arreglo' }).click();
	await page.getByRole('link', { name: 'Ver cierre en el reporte' }).click();
	await expect(revision).toHaveText(/Aprobado/);
	await expect(reporte.getByText('Visita programada')).toBeVisible();
	await expect(reporte.getByText('Por coordinar', { exact: true })).toBeVisible();
	const fotos = reporte.getByRole('slider');
	for (const [nombre, valor] of [
		['Antes', '100'],
		['Después', '0'],
		['Comparar', '50']
	]) {
		await reporte.getByRole('button', { name: nombre, exact: true }).click();
		await expect(fotos).toHaveValue(valor);
	}
	await fotos.press('ArrowRight');
	await expect(fotos).toHaveValue('51');
	await revision.click();
	await page.getByRole('button', { name: 'Volver a probar' }).click();
	await expect(revision).toContainText('Por aprobar');
});

test('en móvil se puede pasar de la cotización a la visita y abrir el ticket correspondiente', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await page.getByRole('button', { name: 'Abrir menú' }).click();
	await page
		.getByRole('navigation', { name: 'Móvil' })
		.getByRole('link', { name: 'La app' })
		.click();
	const app = page.locator('#reporte');
	await app.getByRole('button', { name: 'Cotizaciones', exact: true }).click();
	const versiones = app
		.getByRole('list', { name: 'Versiones de la cotización' })
		.getByRole('listitem');
	await expect(versiones).toHaveText([/v2.*Aprobada/s, /v1.*Cambios solicitados/s]);
	await app.getByRole('button', { name: 'Ver planificación' }).click();
	await app.getByRole('button', { name: /0143.*Las Condes/ }).click();
	await expect(app.getByRole('button', { name: /0143.*Las Condes/, pressed: true })).toBeVisible();
	await expect(app.getByText('El técnico debe iniciar la visita')).toBeInViewport();
	await app.getByRole('button', { name: 'Ver agenda' }).click();
	await app.getByRole('button', { name: /0145.*Ñuñoa/ }).click();
	await expect(app.getByText('RetFix debe coordinar el acceso')).toBeInViewport();
	await app.getByRole('button', { name: /0142.*Providencia/ }).click();
	await expect(app.getByRole('slider')).toBeInViewport();
});
