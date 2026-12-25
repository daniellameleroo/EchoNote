import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, expect } from "vitest";
import * as axeMatchers from "vitest-axe/matchers";

// Adds expect(...).toHaveNoViolations()
expect.extend(axeMatchers);

// Remove rendered components after each test so tests don't affect each other
afterEach(() => cleanup());