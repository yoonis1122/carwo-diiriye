const supabase = require('../config/supabase');
const AppError = require('../utils/appError');
const fs = require('fs');

const path = require('path');

class UploadService {
  async uploadFile(file, bucketName, folderPath) {
    if (!file) throw new AppError('No file provided', 400);

    const fileName = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    const filePath = `${folderPath}/${fileName}`;

    try {
      if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY && !process.env.SUPABASE_URL.includes('your-supabase-url')) {
        const fileBuffer = fs.readFileSync(file.path);
        
        const { data, error } = await supabase.storage
          .from(bucketName)
          .upload(filePath, fileBuffer, {
            contentType: file.mimetype,
            upsert: true
          });

        if (!error) {
          fs.unlinkSync(file.path);
          const { data: publicUrlData } = supabase.storage
            .from(bucketName)
            .getPublicUrl(filePath);

          return {
            imageUrl: publicUrlData.publicUrl,
            bucketName,
            filePath,
            fileName,
            fileSize: file.size
          };
        }
        console.warn(`Supabase upload failed (${error.message}), using local upload storage fallback.`);
      }

      // Local storage fallback
      const targetDir = path.join(__dirname, '..', 'uploads', bucketName, folderPath);
      fs.mkdirSync(targetDir, { recursive: true });
      const targetPath = path.join(targetDir, fileName);

      fs.copyFileSync(file.path, targetPath);
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      const relativeUrl = `/uploads/${bucketName}/${folderPath}/${fileName}`;

      return {
        imageUrl: relativeUrl,
        bucketName: 'local',
        filePath: relativeUrl,
        fileName,
        fileSize: file.size
      };
    } catch (err) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw err;
    }
  }

  async deleteFile(bucketName, filePath) {
    if (!bucketName || !filePath) return;
    
    const { error } = await supabase.storage
      .from(bucketName)
      .remove([filePath]);

    if (error) {
      console.error(`Failed to delete file from Supabase: ${error.message}`);
    }
  }
}

module.exports = new UploadService();
