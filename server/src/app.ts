import express from "express";
import { config } from "./shared/config.js";

export const buildApp = ()=>{
   
    const app = express(); 
    app.use(express.json());
    app.get("/",(req,res)=>{
        res.send("Hello World!");
    })

    // Health Check Route 

    app.get("/health" ,async (req,res)=>{
        return res.status(200).json({
            status : "OK",
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString(),
            
        })
    })
    return app;
}