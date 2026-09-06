import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import openapiTS, { astToString, COMMENT_HEADER } from "openapi-typescript";

const repositoryRoot = process.cwd();
const specPath = process.env.OPENAPI_SPEC_PATH
  ? path.resolve(repositoryRoot, process.env.OPENAPI_SPEC_PATH)
  : path.resolve(repositoryRoot, "../camera-rental-be/openapi/openapi.yaml");
const outputPath = path.resolve(repositoryRoot, "lib/generated-api.d.ts");
const types = `${COMMENT_HEADER}${astToString(await openapiTS(pathToFileURL(specPath)))}`;

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, types, "utf8");
console.log(`Generated ${path.relative(repositoryRoot, outputPath)} from ${specPath}`);
