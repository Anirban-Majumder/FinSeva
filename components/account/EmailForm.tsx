import clsx from "clsx";
import { useState, type ReactNode } from "react";

import { Field } from "@/components/app/Fields";
import { BUTTON, LINK } from "@/components/styles";

type Values = { name: string; email: string; password: string };

type Props = {
  button: string;
  workingButton: string;
  working: boolean;
  disabled: boolean;
  problem?: ReactNode;
  askName?: boolean;
  newPassword?: boolean;
  note?: ReactNode;
  onSubmit: (values: Values) => void;
};

export function EmailForm({
  button,
  workingButton,
  working,
  disabled,
  problem,
  askName,
  newPassword,
  note,
  onSubmit,
}: Props) {
  const [shown, setShown] = useState(false);

  return (
    <form
      className="max-w-[36rem] space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const read = (name: string) => String(data.get(name) ?? "");

        onSubmit({
          name: read("name").trim(),
          email: read("email"),
          password: read("password"),
        });
      }}
    >
      {askName && (
        <Field
          required
          autoComplete="name"
          label="Your name"
          maxLength={80}
          name="name"
        />
      )}
      <Field
        required
        autoComplete={newPassword ? "email" : "username"}
        label="Email"
        name="email"
        type="email"
      />
      <div className="relative">
        <Field
          required
          autoComplete={newPassword ? "new-password" : "current-password"}
          hint={newPassword && "At least 6 characters."}
          label="Password"
          name="password"
          type={shown ? "text" : "password"}
        />
        <button
          className={clsx(LINK, "absolute right-0 top-0 font-semibold")}
          type="button"
          onClick={() => setShown(!shown)}
        >
          {shown ? "Hide password" : "Show password"}
        </button>
      </div>
      {note && <p className="leading-snug">{note}</p>}
      {problem && (
        <p className="font-semibold leading-snug text-[--error]" role="alert">
          {problem}
        </p>
      )}
      <button
        className={clsx(BUTTON, "disabled:opacity-70 disabled:hover:scale-100")}
        disabled={disabled}
        type="submit"
      >
        {working ? workingButton : button}
      </button>
    </form>
  );
}
