export type StoredImage = {
  imagePath: string;
  originalFilename: string;
};

export interface ImageStorage {
  save(file: File, workCode: string): Promise<StoredImage>;
  read(imagePath: string): Promise<Buffer>;
  delete(imagePath: string): Promise<void>;
}
