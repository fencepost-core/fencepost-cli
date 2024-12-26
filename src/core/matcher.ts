function escapeRegex(source: string): string {
  return source.replace(/[.+^${}()|[\]\\]/g, "\\$&");
}

export function globToRegExp(pattern: string): RegExp {
  const normalized = pattern.replace(/\\/g, "/");

  let regex = "^";
  for (let i = 0; i < normalized.length; i += 1) {
    const char = normalized[i];
    const next = normalized[i + 1];

    if (char === "*" && next === "*") {
      regex += ".*";
      i += 1;
      continue;
    }

    if (char === "*") {
      regex += "[^/]*";
      continue;
    }

    if (char === "?") {
      regex += ".";
      continue;
    }

    regex += escapeRegex(char);
  }

  regex += "$";
  return new RegExp(regex);
}

export function matchesGlob(target: string, pattern: string): boolean {
  const cleanTarget = target.replace(/\\/g, "/");
  return globToRegExp(pattern).test(cleanTarget);
}

export function matchesAnyGlob(target: string, patterns: string[]): boolean {
  for (const pattern of patterns) {
    if (matchesGlob(target, pattern)) {
      return true;
    }
  }

  return false;
}
