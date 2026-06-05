import fs from "fs/promises";
import path from "path";
// taking the file and uploading to the file and saving the path to the database
export async function imageUploader(photo: File): Promise<string | null> {
  try {
    if (!photo || photo.size === 0) {
      return null;
    }

    const bytes = await photo.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const fileName = `${Date.now()}-${photo.name}`;
    const uploadDir = path.join(process.cwd(), "public/uploads");

    await fs.mkdir(uploadDir, {
      recursive: true,
    });

    await fs.writeFile(path.join(uploadDir, fileName), buffer);

    return `/uploads/${fileName}`;
  } catch (error) {
    console.error("Image upload failed:", error);
    throw new Error("Failed to upload image");
  }
}
