import * as ImagePicker from "expo-image-picker";

export type PickedImage = {
  readonly uri: string;
  readonly mimeType: string | null;
  readonly fileName: string | null;
};

export async function pickTradeScreenshots(): Promise<{ cancelled: true; images: [] } | { cancelled: false; images: PickedImage[] }> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: true,
    quality: 1,
    exif: false,
    allowsEditing: false,
  });
  if (result.canceled) return { cancelled: true, images: [] };
  return {
    cancelled: false,
    images: result.assets.map((asset) => ({
      uri: asset.uri,
      mimeType: asset.mimeType ?? null,
      fileName: asset.fileName ?? null,
    })),
  };
}
