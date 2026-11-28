import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isCloudinaryConfigured, uploadBufferToCloudinary } from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

export const handleImageUpload = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided.' });
    }

    if (isCloudinaryConfigured()) {
      const result = await uploadBufferToCloudinary(req.file.buffer, 'hobbytrack');
      return res.status(201).json({
        url: result.secure_url,
        publicId: result.public_id,
        storage: 'cloudinary',
      });
    }

    // Fallback to local disk storage when Cloudinary env credentials are not yet configured
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const ext = path.extname(req.file.originalname || '.png') || '.png';
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    const destPath = path.join(uploadsDir, safeName);
    await fs.promises.writeFile(destPath, req.file.buffer);

    return res.status(201).json({
      url: `/uploads/${safeName}`,
      publicId: safeName,
      storage: 'local',
    });
  } catch (err) {
    return next(err);
  }
};
