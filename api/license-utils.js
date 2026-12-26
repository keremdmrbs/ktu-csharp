export function getValidKeyHashes() {
    const configuredHashes = process.env.VALID_KEY_HASHES;
    if (typeof configuredHashes !== "string" || !configuredHashes.trim()) {
        throw new Error("VALID_KEY_HASHES is not configured");
    }

    const hashes = configuredHashes.split(",").map((hash) => hash.trim()).filter(Boolean);
    if (!hashes.length) throw new Error("VALID_KEY_HASHES is empty");
    return new Set(hashes);
}
