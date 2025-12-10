import amazonIcon from '@assets/generated_images/hand_drawn_style_icon_for_amazon.png';
import ebayIcon from '@assets/generated_images/hand_drawn_style_icon_for_ebay.png';
import walmartIcon from '@assets/generated_images/hand_drawn_style_icon_for_walmart.png';
import excelIcon from '@assets/generated_images/hand_drawn_style_icon_for_excel.png';
import shopifyIcon from '@assets/generated_images/hand_drawn_style_icon_for_shopify.png';
import { nanoid } from 'nanoid';

export interface LibraryAsset {
  name: string;
  src: string;
}

export const MARKETPLACE_ASSETS: LibraryAsset[] = [
  { name: 'Amazon', src: amazonIcon },
  { name: 'eBay', src: ebayIcon },
  { name: 'Walmart', src: walmartIcon },
  { name: 'Excel', src: excelIcon },
  { name: 'Shopify', src: shopifyIcon },
];

async function loadImageAsDataURL(src: string): Promise<{ dataURL: string; mimeType: string }> {
  const response = await fetch(src);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve({
        dataURL: reader.result as string,
        mimeType: blob.type,
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function createLibraryItems(api: any): Promise<any[]> {
  const libraryItems: any[] = [];
  
  for (const asset of MARKETPLACE_ASSETS) {
    try {
      const { dataURL, mimeType } = await loadImageAsDataURL(asset.src);
      const fileId = nanoid();
      
      api.addFiles([
        {
          id: fileId,
          dataURL,
          mimeType,
          created: Date.now(),
          lastRetrieved: Date.now(),
        },
      ]);

      const imageElement = {
        type: "image",
        id: nanoid(),
        fileId: fileId,
        status: "saved",
        x: 0,
        y: 0,
        width: 100,
        height: 100,
        angle: 0,
        strokeColor: "transparent",
        backgroundColor: "transparent",
        fillStyle: "solid",
        strokeWidth: 1,
        strokeStyle: "solid",
        roughness: 0,
        opacity: 100,
        roundness: null,
        seed: Math.floor(Math.random() * 100000),
        version: 1,
        versionNonce: Math.floor(Math.random() * 100000),
        isDeleted: false,
        boundElements: null,
        link: null,
        locked: false,
        scale: [1, 1],
      };

      libraryItems.push({
        id: nanoid(),
        status: "published",
        elements: [imageElement],
        created: Date.now(),
      });
    } catch (e) {
      console.error(`Failed to load asset: ${asset.name}`, e);
    }
  }

  return libraryItems;
}
