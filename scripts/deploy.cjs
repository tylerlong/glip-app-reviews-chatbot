const { execFileSync, spawnSync } = require("node:child_process");

const profile = "okta-full-access_524621635179";

let credentials;
try {
	credentials = JSON.parse(
		execFileSync(
			"aws",
			[
				"configure",
				"export-credentials",
				"--profile",
				profile,
				"--format",
				"process",
			],
			{ encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
		),
	);
} catch {
	console.error(
		`AWS credentials unavailable. Run aws login --profile ${profile} --region us-east-1 and retry.`,
	);
	process.exit(1);
}

// Serverless 3 resolves explicit profiles with the legacy shared INI loader.
const env = {
	...process.env,
	AWS_ACCESS_KEY_ID: credentials.AccessKeyId,
	AWS_SECRET_ACCESS_KEY: credentials.SecretAccessKey,
	AWS_SESSION_TOKEN: credentials.SessionToken,
};
delete env.AWS_DEFAULT_PROFILE;
delete env.AWS_PROFILE;
delete env.AWS_PROD_ACCESS_KEY_ID;
delete env.AWS_PROD_PROFILE;
delete env.AWS_PROD_SECRET_ACCESS_KEY;
delete env.AWS_PROD_SESSION_TOKEN;

const deploy = spawnSync(
	process.execPath,
	[
		require.resolve("serverless/bin/serverless.js"),
		"deploy",
		...process.argv.slice(2),
	],
	{ env, stdio: "inherit" },
);
if (deploy.error) {
	console.error(deploy.error.message);
}
process.exitCode = deploy.status ?? 1;
