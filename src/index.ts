import axios from "axios";
import moment from "moment-timezone";

const main = async () => {
	const { BIRDEYE_API_KEY: apiKey, BIRDEYE_BUSINESS_ID: businessId } =
		process.env;
	if (!apiKey || !businessId) {
		console.error("Set BIRDEYE_API_KEY and BIRDEYE_BUSINESS_ID in .myenv.");
		process.exitCode = 1;
		return;
	}

	const reportEnd = moment.tz("America/Los_Angeles");
	const reviewFilter = {
		fromTimestamp: reportEnd.clone().subtract(7, "days").valueOf(),
		toTimestamp: reportEnd.valueOf(),
		statuses: ["all"],
	};
	const reviews = [];
	const pageSize = 100;
	for (let startIndex = 0; ; startIndex += pageSize) {
		const { data: page } = await axios.post(
			`https://api.birdeye.com/resources/v1/review/businessId/${businessId}`,
			reviewFilter,
			{
				headers: { "x-api-key": apiKey },
				params: { sindex: startIndex, count: pageSize },
			},
		);
		reviews.push(...page);
		if (page.length < pageSize) {
			break;
		}
	}
	console.log(JSON.stringify(reviews, null, 2));
};

main().catch((error) => {
	const status = axios.isAxiosError(error) ? error.response?.status : undefined;
	console.error(
		status
			? `Birdeye request failed (HTTP ${status}).`
			: "Birdeye request failed.",
	);
	process.exitCode = 1;
});
