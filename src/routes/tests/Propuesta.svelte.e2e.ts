import { expect, test } from '@playwright/test';

test('quien edita su propuesta puede revisar los datos iniciales y volver sin perder el texto', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#propuesta');
	const seccion = page.locator('#propuesta');
	await seccion
		.getByRole('textbox', { name: 'Necesidad de mantenimiento' })
		.fill('Las chapas de los accesos se traban cada semana.');
	await seccion.getByRole('spinbutton', { name: 'Tiendas' }).fill('4');
	await seccion.getByRole('textbox', { name: 'Ciudad o región' }).fill('Santiago');
	await seccion.getByRole('button', { name: 'Crear mi propuesta' }).click();
	const estudio = seccion.getByRole('textbox', { name: 'Estudio de mantenimiento' });
	await expect(estudio).toHaveValue(/4 tiendas en Santiago/);
	const editado = (await estudio.inputValue()) + '\n\nIncluir la bodega del segundo piso.';
	await estudio.fill(editado);
	await seccion.getByRole('button', { name: 'Cambiar los datos iniciales' }).click();
	await expect(estudio).toBeHidden();
	await seccion.getByRole('button', { name: 'Volver a mi propuesta' }).click();
	await expect(estudio).toHaveValue(editado);
});
