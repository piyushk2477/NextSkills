const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");        // ✅ fix typo: cookiePaser → cookieParser
require('dotenv').config();                            // ⬅️ load .env at the very top

const Blog = require('./models/blog');
const userRoute = require('./routes/user');
const blogRoute = require('./routes/blog');
const { checkForAuthenticationCookie } = require("./middlewares/authentication");

const app = express();

// Use PORT from env (fallback to 8001)
const PORT = process.env.PORT || 8001;                 // ⬅️ updated

// ✅ Use Atlas connection string from env instead of localhost
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected to Atlas'))
  .catch(err => console.error('MongoDB connection error:', err));

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());                               // ✅ fixed name
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

app.get('/', async (req, res) => {
   const allBlogs = await Blog.find({});
   res.render("home", {
      user: req.user,
      blogs: allBlogs,
   });
});

app.use("/user", userRoute);
app.use("/blog", blogRoute);

app.listen(PORT, () => {
   console.log(`🚀 Server started on port ${PORT}`);    // ⬅️ template literal for correct output
});
