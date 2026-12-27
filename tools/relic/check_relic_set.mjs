#!/usr/bin/env node
// Checks a relic set against content/schemas/relic_set.schema.json. No dependencies.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SCHEMA_URL = new URL("../../content/schemas/relic_set.schema.json", import.meta.url);

// Only the JSON Schema keywords the relic schema uses. Anything else throws,
// so a new rule in the schema cannot be skipped silently.
const KEYWORDS = new Set([
  "$schema", "title", "type", "const", "enum", "minLength", "pattern",
  "required", "properties", "additionalProperties",
  "items", "minItems", "contains", "minContains", "maxContains",
  "allOf", "if", "then",
]);

function typeOf(value) {
  if (value === null) return "null";
  return Array.isArray(value) ? "array" : typeof value;
}

function validate(value, schema, path) {
  for (const key of Object.keys(schema)) {
    if (!KEYWORDS.has(key)) throw new Error(`unsupported schema keyword: ${key}`);
  }
  const errors = [];
  const fail = (message) => errors.push(`${path}: ${message}`);
  const type = typeOf(value);

  if (schema.type && schema.type !== type) return [`${path}: must be ${schema.type}`];
  if ("const" in schema && value !== schema.const) fail(`must be ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(value)) fail(`must be one of ${schema.enum.join(", ")}`);

  if (type === "string") {
    if (value.length < (schema.minLength ?? 0)) fail("must not be empty");
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) fail(`must match ${schema.pattern}`);
  }

  if (type === "object") {
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) fail(`missing ${key}`);
    }
    for (const [key, child] of Object.entries(value)) {
      if (Object.hasOwn(schema.properties ?? {}, key)) {
        errors.push(...validate(child, schema.properties[key], `${path}.${key}`));
      } else if (schema.additionalProperties === false) {
        fail(`unknown field ${key}`);
      }
    }
  }

  if (type === "array") {
    if (value.length < (schema.minItems ?? 0)) fail(`needs at least ${schema.minItems} item(s)`);
    if (schema.items) {
      value.forEach((item, i) => errors.push(...validate(item, schema.items, `${path}[${i}]`)));
    }
    if (schema.contains) {
      const count = value.filter((item) => validate(item, schema.contains, path).length === 0).length;
      const min = schema.minContains ?? 1;
      const max = schema.maxContains ?? Infinity;
      if (count < min || count > max) {
        fail(`found ${count} item(s) matching ${JSON.stringify(schema.contains.properties)}, allowed ${min} to ${max}`);
      }
    }
  }

  for (const part of schema.allOf ?? []) errors.push(...validate(value, part, path));
  if (schema.if && validate(value, schema.if, path).length === 0) {
    errors.push(...validate(value, schema.then ?? {}, path));
  }
  return errors;
}

export function checkRelicSet(relicSet) {
  const errors = validate(relicSet, JSON.parse(readFileSync(SCHEMA_URL, "utf8")), "$");

  // JSON Schema cannot require unique values of one field across array items.
  if (Array.isArray(relicSet?.relics)) {
    const seen = new Set();
    for (const relic of relicSet.relics) {
      if (seen.has(relic?.relic_id)) errors.push(`$.relics: duplicate relic_id ${relic.relic_id}`);
      seen.add(relic?.relic_id);
    }
  }
  return errors;
}

function main(args) {
  if (args.length !== 1) {
    console.error("usage: node tools/relic/check_relic_set.mjs <relic-set.json>");
    return 2;
  }
  let errors;
  try {
    errors = checkRelicSet(JSON.parse(readFileSync(args[0], "utf8")));
  } catch (error) {
    errors = [error.message];
  }
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    return 1;
  }
  console.log(`ok: ${args[0]}`);
  return 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
