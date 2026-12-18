/**
 * Petites notifications empilées en haut de l'écran (patron « toast » de web.dev) :
 * jamais bloquantes, 3 visibles au plus, chacune part toute seule.
 */
export type ToastKind = 'info' | 'success' | 'error' | 'medal';

export type Toast = {
  id: number;
  text: string;
  /** Petite ligne au-dessus du texte (ex. « Succès débloqué ! »). */
  label?: string;
  icon?: string;
  kind: ToastKind;
  onclick?: () => void;
};

type Options = Partial<Pick<Toast, 'label' | 'icon' | 'kind' | 'onclick'>> & { duration?: number };

const MAX_VISIBLE = 3;
let next = 1;

class Toasts {
  list = $state<Toast[]>([]);

  /** Montre une notification ; la promesse se résout quand elle disparaît. */
  show(text: string, { duration = 2800, kind = 'info', ...rest }: Options = {}): Promise<void> {
    const toast: Toast = { id: next++, text, kind, ...rest };
    this.list = [...this.list, toast].slice(-MAX_VISIBLE);
    return new Promise((resolve) =>
      setTimeout(() => {
        this.dismiss(toast.id);
        resolve();
      }, duration),
    );
  }

  dismiss(id: number): void {
    this.list = this.list.filter((t) => t.id !== id);
  }
}

export const toasts = new Toasts();
export const toast = (text: string, options?: Options): Promise<void> => toasts.show(text, options);
