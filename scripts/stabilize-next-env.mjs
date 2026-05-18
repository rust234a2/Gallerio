import { writeFile } from "node:fs/promises";

const content = [
  '/// <reference types="next" />',
  '/// <reference types="next/image-types/global" />',
  'import "./.next/types/routes.d.ts";',
  "",
  "// NOTE: This file should not be edited",
  "// see https://nextjs.org/docs/app/api-reference/config/typescript for more information.",
  ""
].join("\r\n");

await writeFile("next-env.d.ts", content, "utf8");
