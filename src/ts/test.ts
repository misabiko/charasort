import { assertEquals, assertExists, assertArrayIncludes, assert } from "jsr:@std/assert";
import { exists } from "jsr:@std/fs/exists";

type Options = {
	name: string
	key: string
	tooltip?: string
	checked?: boolean
	sub?: {
		name: string
		tooltip?: string
		checked?: string
		key: string
	}[]
}[];
type CharData = {
	name: string,
	img: string,
	opts: {
		series: string[]
		stage: string[]
		nameless?: boolean
	} & Record<string, boolean | number[]>
}[];
type DataGlobal = {
	dataSet: Record<string, {
		options: Options
		characterData: CharData
	}>
	dataSetVersion: string;
	imageRoot: string;
};

async function loadData(file: string): Promise<DataGlobal> {
	const modifiedDataJs = (await Deno.readTextFile("./src/js/data.js"))
		.replaceAll('const ', 'export const ')
		.replaceAll('let ', 'export let ');
	const encodedJs = encodeURIComponent(`${modifiedDataJs}\n${await Deno.readTextFile("./src/js/data/" + file)}`);
	const dataUri = 'data:text/javascript;charset=utf-8,' + encodedJs;
	return (await import(dataUri)) as DataGlobal;
}

Deno.test(async function characterSeriesValid() {
	const { dataSet, dataSetVersion } = await loadData("2025-08-21.js");
	const data = dataSet[dataSetVersion];

	const seriesKeys = data.options[0].sub?.map<string>(s => s.key);

	assertExists(seriesKeys, "Couldn't find series.");

	for (const chara of data.characterData) {
		assertArrayIncludes(seriesKeys, chara.opts.series, `Invalid series for ${chara.name}`);
	}
});

Deno.test(async function sortCharacterSeries() {
	const { dataSet, dataSetVersion } = await loadData("2025-08-21.js");
	const data = dataSet[dataSetVersion];

	const seriesKeys = data.options[0].sub?.map<string>(s => s.key);

	assertExists(seriesKeys, "Couldn't find series.");

	for (const chara of data.characterData) {
		const sortedCharaSeries = chara.opts.series.toSorted((a, b) => seriesKeys.indexOf(a) - seriesKeys.indexOf(b));
		assertEquals(chara.opts.series, sortedCharaSeries, `Out of order series for ${chara.name}`);
	}
});

Deno.test(async function characterStageValid() {
	const { dataSet, dataSetVersion } = await loadData("2025-08-21.js");
	const data = dataSet[dataSetVersion];

	const stagesKeys = data.options[1].sub?.map<string>(s => s.key);

	assertExists(stagesKeys, "Couldn't find stages.");

	for (const chara of data.characterData) {
		assertArrayIncludes(stagesKeys, chara.opts.stage, `Invalid stages for ${chara.name}`);
	}
});

Deno.test(async function sortCharacterSeries() {
	const { dataSet, dataSetVersion } = await loadData("2025-08-21.js");
	const data = dataSet[dataSetVersion];

	const stagesKeys = data.options[1].sub?.map<string>(s => s.key);

	assertExists(stagesKeys, "Couldn't find stages.");

	for (const chara of data.characterData) {
		const sortedCharaStages = chara.opts.stage.toSorted((a, b) => stagesKeys.indexOf(a) - stagesKeys.indexOf(b));
		assertEquals(chara.opts.stage, sortedCharaStages, `Out of order stages for ${chara.name}`);
	}
});

Deno.test(async function characterImagesExistLocally() {
	const { dataSet, dataSetVersion } = await loadData("2025-08-21.js");
	const data = dataSet[dataSetVersion];

	for (const chara of data.characterData) {
		const imageUrl = "./src/assets/chars/" + chara.img;
		const imageExists = await exists(imageUrl);
		assert(imageExists, `Image ${imageUrl} for ${chara.name} isn't in the assets/chars folder`);
	}
});