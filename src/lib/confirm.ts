// The app's own confirmations (instead of Android's Alert.alert). `confirm()` asks yes/no and `notice()`
// shows a message with a single button. ConfirmHost (mounted once in the root layout) draws them as a sheet.

export interface ConfirmRequest {
  title: string;
  message?: string;
  /** Text of the main button ("Eliminar", "Recordar"). */
  confirmLabel: string;
  /** Text of the secondary button. Without it the sheet has a single button (a notice). */
  cancelLabel?: string;
  /** Paints the main button in the danger red: deleting, archiving, forgetting. */
  destructive?: boolean;
}

interface Pending extends ConfirmRequest {
  resolve: (ok: boolean) => void;
}

type Listener = (request: Pending) => void;
let listener: Listener | null = null;
const waiting: Pending[] = [];

/** Used by ConfirmHost. Requests made before it mounted are delivered right away. */
export function onConfirmRequest(next: Listener): () => void {
  listener = next;
  while (waiting.length) next(waiting.shift()!);
  return () => {
    if (listener === next) listener = null;
  };
}

function ask(request: ConfirmRequest): Promise<boolean> {
  return new Promise((resolve) => {
    const pending = { ...request, resolve };
    if (listener) listener(pending);
    else waiting.push(pending);
  });
}

/** Resolves true when the user taps the main button, false when they cancel or close the sheet. */
export function confirm(request: Omit<ConfirmRequest, 'cancelLabel'> & { cancelLabel?: string }): Promise<boolean> {
  return ask({ cancelLabel: 'Cancelar', ...request });
}

/** A message with a single "Entendido" button. Resolves when it is closed. */
export async function notice(title: string, message?: string): Promise<void> {
  await ask({ title, message, confirmLabel: 'Entendido' });
}
