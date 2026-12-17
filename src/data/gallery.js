import { menuData } from './menu.js';

export const gallery = [...menuData.morning.items]
  .sort((first, second) => first.galleryOrder - second.galleryOrder)
  .map((item) => ({
    name: item.name,
    image: item.image,
    imageWidth: item.imageWidth,
    imageHeight: item.imageHeight,
    size: item.gallerySize,
  }));
