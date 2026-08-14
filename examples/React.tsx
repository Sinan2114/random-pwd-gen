import { useState } from "react";
import { generatePassword } from "random-pwd-gen";
export function PasswordButton() {
  const [secret, setSecret] = useState("");
  return (
    <>
      <button type="button" onClick={() => setSecret(generatePassword())}>
        Generate
      </button>
      <output>{secret}</output>
    </>
  );
}
