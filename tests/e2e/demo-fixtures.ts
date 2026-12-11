import { demoCatalog } from "../../shared/demo-catalog.ts";

export const expectedDemoTitles = demoCatalog.map((demo) => demo.title).sort();
export const expectedDemoCount = expectedDemoTitles.length;
