import { describe, expect, it } from 'vitest';
import { foto } from '../server/foto.server.ts';

const jpeg = (bytes: number) =>
	Buffer.concat([
		Buffer.from([0xff, 0xd8, 0xff]),
		Buffer.alloc(bytes - 5),
		Buffer.from([0xff, 0xd9])
	]).toString('base64');

describe('foto', () => {
	it('acepta un JPEG completo', () => {
		expect(foto.safeParse({ jpeg: jpeg(300) }).success).toBe(true);
	});

	it('rechaza sin lanzar un texto que no es base64', () => {
		expect(foto.safeParse({ jpeg: '/9j/' + '!'.repeat(100) }).success).toBe(false);
	});

	it('rechaza un JPEG sin marca de fin', () => {
		const cortado = Buffer.from(jpeg(300), 'base64').subarray(0, -2).toString('base64');
		expect(foto.safeParse({ jpeg: cortado }).success).toBe(false);
	});

	it('rechaza una foto que no cabe en el cuerpo de la solicitud', () => {
		expect(foto.safeParse({ jpeg: jpeg(292503) }).success).toBe(false);
		expect(foto.safeParse({ jpeg: jpeg(292500) }).success).toBe(true);
	});

	it('rechaza claves de más', () => {
		expect(foto.safeParse({ jpeg: jpeg(300), otro: 1 }).success).toBe(false);
	});
});
