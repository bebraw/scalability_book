import sharp from "sharp";
import { openTransformCache } from "./export-cache.ts";

export type PngCache = NonNullable<Awaited<ReturnType<typeof openPngCache>>>;

export async function openPngCache(
  root: string,
  kind: "cards" | "figures",
  env = process.env,
  request = fetch,
) {
  const cache = await openTransformCache<string>(root, kind, env, request);
  if (!cache) return;
  const renderer = JSON.stringify([
    sharp.versions,
    env.BUILD_FONT_REVISION ?? "1",
  ]);
  return {
    async render(svg: string, options: sharp.PngOptions = {}) {
      let reused = true;
      const encoded = await cache.computeAsync(
        [renderer, JSON.stringify(options), svg],
        async () => {
          reused = false;
          const png = await sharp(Buffer.from(svg)).png(options).toBuffer();
          return png.toString("base64");
        },
      );
      return { png: Buffer.from(encoded, "base64"), reused };
    },
    async finish() {
      const { hits, misses } = await cache.finish();
      console.log(`${kind} PNGs: ${hits} reused, ${misses} computed`);
    },
  };
}
