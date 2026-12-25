// Tells TypeScript about the toHaveNoViolations() matcher from vitest-axe
import "vitest";

interface AxeMatchers {
  toHaveNoViolations(): void;
}

/* These interfaces are empty on purpose: they add AxeMatchers to Vitest's types. */
/* eslint-disable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
declare module "vitest" {
  interface Assertion<T = any> extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}