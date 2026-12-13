import express from "express";
import { Router } from "express";
import { userModel } from "../../Database/schema.mjs";


const router = Router();

router.post("/register", async( req, res) =>{
    try{
        const {firebaseUid,email,name} = req.body;

        if (!firebaseUid || !email) {
        return res.status(400).json({ message: "firebaseUid and email are required." });
        }

        const newUser = await userModel.create({
            firebaseUid,
            email,
            name: name?.trim() || "",
        });
        return res.status(201).json({message: "User created successfully", newUser});
    }
    catch(err){
        return res.status(500).json({ message: err.message });
    }
})

export default router