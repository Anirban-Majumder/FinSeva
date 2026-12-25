import clsx from "clsx";
import {
  useId,
  useLayoutEffect,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

const INPUT =
  "block h-14 w-full rounded-xl bg-[--field] px-4 text-xl font-medium text-[--field-text] placeholder:text-current placeholder:opacity-60 focus:outline focus:outline-4 focus:outline-current";

type Shared = { label: ReactNode; hint?: ReactNode; error?: ReactNode };

export function Field({
  label,
  hint,
  error,
  className,
  ...input
}: Shared & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();

  return (
    <div className={className}>
      <label className="mb-2 block text-lg font-semibold" htmlFor={id}>
        {label}
      </label>
      <input
        aria-describedby={hint || error ? `${id}-note` : undefined}
        aria-invalid={!!error}
        className={INPUT}
        id={id}
        {...input}
      />
      <Note error={error} hint={hint} id={id} />
    </div>
  );
}

// Groups digits the Indian way while you type, and keeps the caret in place.
export function MoneyField({
  label,
  hint,
  error,
  className,
  value,
  onChange,
}: Shared & {
  className?: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const digitsAfterCaret = useRef<number>();
  const text = value ? value.toLocaleString("en-IN") : "";

  useLayoutEffect(() => {
    if (digitsAfterCaret.current === undefined) return;
    let at = text.length;

    for (let left = digitsAfterCaret.current; left > 0 && at > 0; at--)
      if (/\d/.test(text[at - 1])) left--;
    input.current?.setSelectionRange(at, at);
    digitsAfterCaret.current = undefined;
  }, [text]);

  return (
    <div className={className}>
      <label className="mb-2 block text-lg font-semibold" htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <span
          aria-hidden
          className="absolute inset-y-0 left-4 grid place-items-center text-2xl font-bold text-[--field-text]"
        >
          ₹
        </span>
        <input
          ref={input}
          aria-describedby={hint || error ? `${id}-note` : undefined}
          aria-invalid={!!error}
          autoComplete="off"
          className={clsx(INPUT, "!pl-10 !text-2xl !font-bold")}
          id={id}
          inputMode="numeric"
          placeholder="0"
          value={text}
          onChange={(e) => {
            const { value: typed, selectionStart } = e.target;

            digitsAfterCaret.current = typed
              .slice(selectionStart ?? typed.length)
              .replace(/\D/g, "").length;
            onChange(Number(typed.replace(/\D/g, "").slice(0, 9)));
          }}
        />
      </div>
      <Note error={error} hint={hint} id={id} />
    </div>
  );
}

const Note = ({ id, hint, error }: Omit<Shared, "label"> & { id: string }) =>
  hint || error ? (
    <p
      className={clsx(
        "mt-2 text-base leading-snug",
        error && "font-semibold text-[--error]",
      )}
      id={`${id}-note`}
    >
      {error || hint}
    </p>
  ) : null;
