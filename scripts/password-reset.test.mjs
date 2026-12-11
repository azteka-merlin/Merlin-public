import assert from "node:assert/strict";
import { test } from "node:test";
import { readPasswordResetLink, passwordResetFieldErrors } from "../src/password-reset.ts";

test("reset links use an opaque fragment and leave launcher handoff links alone", () => {
  const token = "a".repeat(64);
  assert.deepEqual(readPasswordResetLink(`#reset-password=${token}&locale=ptbr`), { token, locale: "ptbr" });
  assert.equal(readPasswordResetLink("#handoff=original-flow"), null);
  assert.equal(readPasswordResetLink(""), null);
  assert.deepEqual(readPasswordResetLink("#reset-password=bad&locale=invalid"), { token: "", locale: undefined });
});
test("confirmation and the existing password rules are validated without truncating or altering input", () => {
  assert.deepEqual(passwordResetFieldErrors("new123", "new123"), { password: false, confirmation: false });
  assert.equal(passwordResetFieldErrors("new123", "other123").confirmation, true);
  for (const value of ["abc", "123456789", "new 123", " new123"]) assert.equal(passwordResetFieldErrors(value, value).password, true);
});
