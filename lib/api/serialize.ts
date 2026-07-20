function isDecimalLike(
  value: unknown,
): value is { toNumber: () => number } {
  return (
    value !== null &&
    typeof value === "object" &&
    "toNumber" in value &&
    typeof value.toNumber === "function"
  );
}

function serializeValue(value: unknown): unknown {
  if (isDecimalLike(value)) {
    return value.toNumber();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.map(serializeValue);
  }

  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [
        key,
        serializeValue(nestedValue),
      ]),
    );
  }

  return value;
}

export function serialize<T>(value: T): T {
  return serializeValue(value) as T;
}
