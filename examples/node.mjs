import { generatePassword, validatePassword } from "random-pwd-gen";
const policy = { minLength: 24, minSymbols: 2 };
const secret = generatePassword(policy);
if (!validatePassword(secret, policy).valid) throw Error("Policy mismatch");
