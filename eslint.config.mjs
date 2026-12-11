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
];

export default config;
