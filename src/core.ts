// Password and PIN consumers can skip the two passphrase dictionaries.
export {
  default,
  createPolicy,
  validatePassword,
  generatePassword,
  generatePasswords,
  generatePasswordWithMetadata,
  generatePin,
  type PasswordPolicy,
  type PasswordGeneratorOptions,
} from "./index.js";
