const express=require("express"),jwt=require("jsonwebtoken"),User=require("../models/User"),{protect}=require("../middleware/auth"),r=express.Router();
const sign=id=>jwt.sign({id},process.env.JWT_SECRET||"aurum_dev_secret",{expiresIn:"30d"});

r.post("/register",async(req,res)=>{try{const{name,email,password,phone}=req.body;if(!name||!email||!password)return res.status(400).json({message:"All fields required"});if(await User.findOne({email}))return res.status(400).json({message:"Email already registered"});const u=await User.create({name,email,password,phone});res.status(201).json({token:sign(u._id),user:{id:u._id,name:u.name,email:u.email,phone:u.phone,role:u.role}})}catch(e){res.status(500).json({message:e.message})}});

r.post("/login",async(req,res)=>{try{const{email,password}=req.body,u=await User.findOne({email});if(!u||!(await u.matchPassword(password)))return res.status(401).json({message:"Invalid credentials"});res.json({token:sign(u._id),user:{id:u._id,name:u.name,email:u.email,phone:u.phone,role:u.role}})}catch(e){res.status(500).json({message:e.message})}});

r.get("/me",protect,(req,res)=>res.json({user:req.user}));

r.get("/wishlist",protect,async(req,res)=>{try{const u=await User.findById(req.user._id).select("savedItineraries");res.json(u?.savedItineraries||[])}catch(e){res.status(500).json({message:e.message})}});

r.post("/wishlist/toggle",protect,async(req,res)=>{try{const{title,location,price,summary,aiItinerary}=req.body;if(!title)return res.status(400).json({message:"Title required"});const u=await User.findById(req.user._id);const idx=u.savedItineraries.findIndex(i=>i.title===title);let saved=false;if(idx>-1){u.savedItineraries.splice(idx,1);saved=false}else{u.savedItineraries.unshift({title,location,price,summary,aiItinerary});saved=true}await u.save();res.json({saved,savedItineraries:u.savedItineraries})}catch(e){res.status(500).json({message:e.message})}});

module.exports=r;