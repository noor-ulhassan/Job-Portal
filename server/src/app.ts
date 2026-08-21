import express from "express";
import { config } from "./shared/config.js";

export const buildApp = ()=>{
   
    const app = express(); 
    app.use(express.json());
    app.get("/",(req,res)=>{
        res.send("Hello World!");
    })
    return app;
}