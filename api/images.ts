import { getWeddingPublicState } from "../src/blob-images.js";

export async function GET(): Promise<Response> {
  try {
    const state = await getWeddingPublicState();
    return Response.json(
      {
        images: state.images,
        config: {
          heroBackgroundDesktop: state.heroBackgroundDesktop,
          heroBackgroundMobile: state.heroBackgroundMobile,
          retroOrder: state.retroOrder,
          story: state.story,
          storyLeftOrder: state.storyLeftOrder,
          storyRightOrder: state.storyRightOrder,
          albumOrder: state.albumOrder,
          album: state.album,
          gift: state.gift,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "Content-Type": "application/json; charset=utf-8",
        },
      },
    );
  } catch (error) {
    console.error("Could not load wedding images from Vercel Blob.", error);
    return Response.json(
      { error: "Could not load wedding images." },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
          "Content-Type": "application/json; charset=utf-8",
        },
      },
    );
  }
}
