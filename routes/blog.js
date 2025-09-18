const { Router } = require("express");
const multer = require("multer");
const sanitizeHtml = require("sanitize-html");

const Blog = require("../models/blog");
const Comment = require("../models/comment");

const { storage } = require("../config/cloudinary"); // <-- Cloudinary storage
const upload = multer({ storage });

const router = Router();

// Add new blog page
router.get("/add-new", (req, res) => {
  return res.render("addBlog", { user: req.user });
});

// View single blog
router.get("/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate("createdBy");
  const comments = await Comment.find({ blogId: req.params.id }).populate("createdBy");

  return res.render("blog", { user: req.user, blog, comments });
});

// Add comment
router.post("/comment/:blogId", async (req, res) => {
  await Comment.create({
    content: req.body.content,
    blogId: req.params.blogId,
    createdBy: req.user._id,
  });
  return res.redirect(`/blog/${req.params.blogId}`);
});

// Create new blog
router.post("/", upload.single("coverImage"), async (req, res) => {
  const { title, body } = req.body;

  const sanitizedBody = sanitizeHtml(body, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      "img","h1","h2","h3","u","s","li","ol","ul","span","br","div"
    ]),
    allowedAttributes: {
      "*": ["style","class"],
      a: ["href","target","rel"],
      img: ["src","alt"],
      span: ["style"],
      div: ["style"]
    }
  });

  // Use Cloudinary URL instead of local path
  const coverImageURL = req.file.path;

  const blog = await Blog.create({
    title,
    body: sanitizedBody,
    createdBy: req.user._id,
    coverImageURL,
  });

  return res.redirect(`/blog/${blog._id}`);
});

module.exports = router;
