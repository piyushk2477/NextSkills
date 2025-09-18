const { Router }= require('express');//router ko require
const User = require('../models/user');
const router = Router();

router.get('/signin',(req,res)=>{
   return res.render('signin'); //iska meaning hai router ko get hro by signin server and req lo res dedo by  in form of sign in page
});

router.get('/signup',(req,res )=>{
   return res.render('signup'); //iska meaning hai router ko get hro by signin server and req lo res dedo by  in form of sign in page
});


router.post("/signin", async (req, res) => {// agar signin ke liye password sahi  hai toh cookie banayega nahi toh incorrect bolrega and wapis signin pe
  const { email, password } = req.body;
  try {
    const token = await User.matchPasswordAndGenerateToken(email, password);

    return res.cookie("token", token).redirect("/");
  } catch (error) {
    return res.render("signin", {//aage webpage pe error aega
      error: "Incorrect Email or Password",
    });
  }
});

router.get('/logout', (req,res)=>{//ye basically delete krdega cookie ko
  res.clearCookie('token').redirect('/');
})


router.post("/signup", async (req, res) => {//basically users se email pas name le ke home page pe redirect krliya
  const { fullName,email, password } = req.body;
    await User.create({
      fullName,
      email,
      password,
    });
    return res.redirect("/");
  });

module.exports = router;