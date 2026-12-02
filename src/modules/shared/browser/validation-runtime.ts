import { config } from "zod/mini";

// Zod's eval probe triggers a CSP violation even when caught. Initialize before schemas in Next
// and the scanner; interpreted parsing avoids unsafe-eval.
config({ jitless: true });
