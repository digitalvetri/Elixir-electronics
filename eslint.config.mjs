import nextConfig from "eslint-config-next";
import coreWebVitals from "eslint-config-next/core-web-vitals";
import tsConfig from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...nextConfig,
  ...coreWebVitals,
  ...tsConfig,
  {
    rules: {
      // react-three-fiber uses unknown JSX props (position, args, ...)
      "react/no-unknown-property": "off",
    },
  },
  {
    // The office experience mutates three.js objects inside its render loop
    // (useFrame), which is how react-three-fiber is meant to be used; these
    // objects are never React state, so the compiler's immutability rule does
    // not apply to them.
    files: ["src/components/experience/**"],
    rules: { "react-hooks/immutability": "off" },
  },
];

export default config;
