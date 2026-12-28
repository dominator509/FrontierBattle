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

export const TRUE_LANCE_ID = "holy_lance_true";
export const DECOY_IDS = [
  "holy_lance_jerusalem",
  "holy_lance_antioch",
  "holy_lance_vatican",
  "holy_lance_vienna",
];

function isBlank(value) {
  return typeof value === "string" && value.trim() === "";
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

    const relics = relicSet.relics;
    // The one original is the true lance, and the holy_lance_true links depend on that id.
    const originals = relics.filter((relic) => relic?.role === "original");
    if (!relics.some((relic) => relic?.relic_id === TRUE_LANCE_ID)) {
      errors.push(`$.relics: missing ${TRUE_LANCE_ID}`);
    }
    for (const relic of originals) {
      if (relic.relic_id !== TRUE_LANCE_ID) {
        errors.push(`$.relics: the original relic must be ${TRUE_LANCE_ID} (got ${JSON.stringify(relic.relic_id)})`);
      }
      const holder = relic.game_fiction && typeof relic.game_fiction === "object" ? relic.game_fiction.holder : undefined;
      if (!holder || typeof holder !== "object" || Array.isArray(holder)) {
        errors.push(`$.relics: ${TRUE_LANCE_ID} must keep its proposed holder (game_fiction.holder)`);
      } else if (typeof holder.description !== "string" || holder.description.trim() === "") {
        // The holder stays proposed; its description just must not be blank.
        errors.push(`$.relics: ${TRUE_LANCE_ID} proposed holder needs a non-blank game_fiction.holder.description (got ${JSON.stringify(holder.description)})`);
      }
    }
    // Exactly the four known decoys.
    for (const id of DECOY_IDS) {
      if (!relics.some((relic) => relic?.relic_id === id && relic?.role === "decoy")) {
        errors.push(`$.relics: missing decoy relic ${id}`);
      }
    }
    relics.forEach((relic, i) => {
      if (!relic || typeof relic !== "object") return;
      if (relic.role === "decoy" && relic.game_fiction && typeof relic.game_fiction === "object" && relic.game_fiction.holder !== undefined) {
        errors.push(`$.relics[${i}]: decoy relic ${relic.relic_id} must not have a holder of the lance (game_fiction.holder)`);
      }
      if (isBlank(relic.history?.summary)) {
        errors.push(`$.relics[${i}].history.summary: must not be blank (whitespace only)`);
      }
      if (isBlank(relic.display_name)) {
        errors.push(`$.relics[${i}].display_name: must not be blank (whitespace only)`);
      }
    });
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
