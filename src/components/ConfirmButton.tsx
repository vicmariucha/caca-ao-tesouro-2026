import { useEffect, useState } from 'react';

interface Props {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  className?: string;
  /** Age já no primeiro clique. */
  skipConfirm?: boolean;
}

/** Botão que só age no segundo clique e desarma sozinho depois de 4 segundos. */
export default function ConfirmButton({ label, confirmLabel, onConfirm, className, skipConfirm = false }: Props) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (armed || skipConfirm) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}