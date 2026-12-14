import { existsSync } from "node:fs";
import pkg from "../../package.json";
import { describe, expect, it } from "vitest";
import manifest from "../../plugin.json";
import ability from "../../ability.json";

describe("packaged service contract", () => {
	it("uses a lightweight health endpoint independently of login readiness", () => {
		expect(manifest.providers.services[0].health).toMatchObject({
			path: "/health",
		});
		expect("readiness" in manifest.providers.services[0].health).toBe(false);
	});

	it("keeps the service headless and reserves visible browser work for login sessions", () => {
		expect(manifest.providers.services[0].runtime.kind).toBe("host-node");
			expect(manifest.providers.services[0].process.env?.XHS_HEADLESS).toBe("false");
		expect(manifest.providers.services[0].process.env).toMatchObject({
			TENGEN_SERVICE_PORT: "${TENGEN_SERVICE_PORT}",
			TENGEN_SERVICE_DATA_DIR: "${TENGEN_SERVICE_DATA_DIR}",
		});
	});

	it("keeps the standalone catalog entry and package aligned with the plugin and its detail resources", () => {
		expect(ability.slug).toBe(manifest.id);
		expect(ability.version).toBe(manifest.version);
		expect(pkg.version).toBe(manifest.version);
		expect(pkg.name).toBe(`@tengen-agent/tengen-plugin-${manifest.id}`);
		for (const path of [ability.detail.path, ability.detail.i18n.zh.path]) {
			expect(existsSync(new URL("../../" + path, import.meta.url))).toBe(true);
		}
	});
});
