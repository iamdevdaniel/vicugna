const { spawnSync } = require("node:child_process");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..");
const mobileDir = path.join(rootDir, "mobile");

function run(command, args, { capture = false, cwd = rootDir } = {}) {
	const result = spawnSync(command, args, {
		cwd,
		encoding: "utf8",
		stdio: capture ? "pipe" : "inherit",
	});

	if (result.status !== 0) {
		if (capture && result.stderr) console.error(result.stderr.trim());
		throw new Error(`Command failed: ${command} ${args.join(" ")}`);
	}

	return capture ? result.stdout.trim() : "";
}

function gitOutput(...args) {
	return run("git", args, { capture: true });
}

try {
	if (Number(process.versions.node.split(".")[0]) < 20) {
		throw new Error("Store builds require Node 20 or newer; run: nvm use 22");
	}

	if (gitOutput("branch", "--show-current") !== "dev") {
		throw new Error("Store builds must be started from the dev branch");
	}

	if (gitOutput("status", "--porcelain")) {
		throw new Error("Commit or stash your changes before starting a store build");
	}

	run("git", ["fetch", "--tags", "origin", "dev"]);
	run("git", ["merge", "--ff-only", "origin/dev"]);

	const head = gitOutput("rev-parse", "HEAD");
	const remoteDev = gitOutput("rev-parse", "origin/dev");

	if (head !== remoteDev) {
		throw new Error("Local dev must exactly match origin/dev");
	}

	const latestTag = gitOutput(
		"describe",
		"--tags",
		"--match",
		"mobile-v*",
		"--abbrev=0",
		"HEAD",
	);
	const taggedCommit = gitOutput("rev-list", "-n", "1", latestTag);

	if (taggedCommit !== head) {
		throw new Error(
			"Dev contains unreleased mobile changes; create a mobile release first",
		);
	}

	console.log(`Starting Play Store AAB build from ${latestTag}`);
	run(
		"npx",
		[
			"--yes",
			"eas-cli@21.8.0",
			"build",
			"--platform",
			"android",
			"--profile",
			"store",
			"--non-interactive",
			"--no-wait",
		],
		{ cwd: mobileDir },
	);
	console.log("AAB build queued in EAS; follow its status in the EAS dashboard");
} catch (error) {
	console.error(error.message);
	process.exit(1);
}
