import { confirm, notice, onConfirmRequest } from '../confirm';

describe('confirm', () => {
  it('delivers requests made before the host mounted, and resolves with the answer', async () => {
    const asked = confirm({ title: 'Eliminar', confirmLabel: 'Eliminar', destructive: true });
    const seen: string[] = [];
    const off = onConfirmRequest((request) => {
      seen.push(`${request.title}|${request.cancelLabel}|${request.destructive}`);
      request.resolve(true);
    });
    await expect(asked).resolves.toBe(true);
    expect(seen).toEqual(['Eliminar|Cancelar|true']);
    off();
  });

  it('a notice has a single button and resolves when closed', async () => {
    let cancel: string | undefined = 'x';
    const off = onConfirmRequest((request) => {
      cancel = request.cancelLabel;
      request.resolve(false);
    });
    await expect(notice('Listo', 'Todo bien')).resolves.toBeUndefined();
    expect(cancel).toBeUndefined();
    off();
  });
});
