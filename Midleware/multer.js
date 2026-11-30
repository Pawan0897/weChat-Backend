// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");

// /**************** images are saved in /multerImages and served on /images */
// const uploadDir = path.join(__dirname, "..", "multerImages");
// if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, uploadDir);
//   },
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + path.extname(file.originalname));
//   },
// });

// /**************** single file in form-data key "import_posts" */
// const uploads = multer({ storage }).single("import_posts");

// module.exports = { uploads };

// ****....upload image using cloudinary to upload image on browser...............................................

const multer = require("multer");
const cloudinary = require("cloudinary").v2;

// 1. connect to your cloudinary account
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 2. multer keeps the file in memory (not on the disk)
const memoryUpload = multer({ storage: multer.memoryStorage() }).single("import_posts");

// 3. our middleware
const uploads = (req, res, next) => {
  memoryUpload(req, res, async (err) => {
    if (err) return next(err);       // multer error
    if (!req.file) return next();    // no file sent, just continue

    try {
      // turn the file into a base64 text string
      const base64 = req.file.buffer.toString("base64");
      const dataUri = `data:${req.file.mimetype};base64,${base64}`;

      // send it to cloudinary and wait for the answer
      const result = await cloudinary.uploader.upload(dataUri, { folder: "wechat" });

      // save the image link so the controllers can use it
      req.file.filename = result.secure_url;
      next();
    } catch (error) {
      next(error);
    }
  });
};
// ************************************ after delete the image from site then it is  automatically deleted from cloudniary 




module.exports.deleteCloudImage = async (url) => {
  try {
    // 1. no link, or not a cloudinary link: do nothing
    if (!url) return;
    if (!url.includes("res.cloudinary.com")) return;

    // 2. example link:
    // https://res.cloudinary.com/yyr6akex/image/upload/v123/wechat/abc123.png
    const parts = url.split("/");

    const fileName = parts[parts.length - 1];  // abc123.png
    const folder = parts[parts.length - 2];    // wechat
    const name = fileName.split(".")[0];       // abc123

    // 3. cloudinary needs folder + name
    const publicId = folder + "/" + name;      // wechat/abc123

    // 4. delete it
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.log("Cloudinary delete error:", error.message);
  }
};






module.exports = { uploads };



