import {execFileSync} from 'node:child_process';
for (const test of [
  "scripts/build.mjs",
  "scripts/validate-artifact.mjs",
  "verify.mjs",
  "world-test.mjs",
  "service-test.mjs",
  "parlor-test.mjs",
  "terrace-test.mjs",
  "delivery-test.mjs",
  "regular-book-test.mjs",
  "walk-in-test.mjs",
  "studio-test.mjs",
  "boutique-test.mjs",
  "vault-test.mjs",
  "providers-test.mjs",
  "sync-test.mjs",
  "cloud-test.mjs",
  "account-test.mjs"
]) {
  execFileSync(process.execPath,['--no-warnings',test],{stdio:'inherit'});
}
