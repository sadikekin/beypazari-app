import type { Router as ExpressRouter, Request, Response } from "express";
import { Router } from "express";
import { Runware } from "@runware/sdk-js";
import { env } from "@/config/env";
import { v4 as uuidv4 } from 'uuid';

const router: ExpressRouter = Router();
const runware = new Runware({ apiKey: env.RUNWARE_API_KEY });

 router.post("/removebg", async (req: Request, res: Response) => {
    try{
        const { src } = req.body;
        const taskUUID = uuidv4();

        const bgRemovedImage = await runware.requestImages ({
            "taskType": "removeBackground",
            "taskUUID": taskUUID,
            "inputImage": src,
            "outputType": "base64Data",
            "outputFormat": "PNG",
            "model": "runware:109@1",
            "positivePrompt": "Remove background from image",
            "settings": {
              "rgba": [255, 255, 255, 0],
              "postProcessMask": true,
              "returnOnlyMask": false,
              "alphaMatting": true,
              "alphaMattingForegroundThreshold": 240,
              "alphaMattingBackgroundThreshold": 10,
              "alphaMattingErodeSize": 10
            }
        });

        if (!src) {
            return res.status(400).json({ error: 'Missing image source (src)' });
          }
    
    return res.status(200).json({
        message: "Success",
        result: bgRemovedImage?.[0]?.["imageBase64Data"]
      });        
    
}catch (error) { 
        console.error({
            error,
            errorMessage: error instanceof Error ? error.message : String(error),
            errorStack: error instanceof Error ? error.stack : undefined,
          }, "Video API error");
      
          // Only send response if headers haven't been sent
          if (!res.headersSent) {
            res.status(500).json({
              error: "Internal server error",
              details: error instanceof Error ? error.message : String(error),
            });
          }
          
    }
 });


type FusionRequest = {
  images: string[];
  prompt: string;
  model?: string;
  outputType?: string;
  outputFormat?: string;
  numberOfResults?: number;
};


router.post("/imagefusion", async (req: Request, res: Response) => {
  try {
    const {
      images,
      prompt,
      model = "google:4@1",
      outputType = "base64Data",
      outputFormat = "png",
      numberOfResults = 1
    }: FusionRequest = req.body;

    // Validate input
    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({
        error: "Missing or invalid 'images' array in request body",
        details: "Please provide at least one image as a base64 string"
      });
    }

    if (images.length < 2) {
      return res.status(400).json({
        error: "Insufficient images for fusion",
        details: "Please provide at least 2 images for fusion"
      });
    }

    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({
        error: "Missing or invalid 'prompt' in request body",
        details: "Please provide a descriptive prompt for the fusion"
      });
    }

    // Validate image format (should be base64)
    for (let i = 0; i < images.length; i++) {
      if (typeof images[i] !== 'string' || images[i].trim().length === 0) {
        return res.status(400).json({
          error: `Invalid image at index ${i}`,
          details: "All images must be valid base64 strings"
        });
      }
    }

    const taskUUID = uuidv4();
    
    // Log the fusion request for debugging
    console.log(`Starting image fusion with ${images.length} images, model: ${model}`);
    
    // Call the image fusion API with enhanced parameters
    const fusedImages = await runware.requestImages({
      taskType: "imageInference",
      taskUUID: taskUUID,
      model: model,
      referenceImages: images,
      positivePrompt: prompt.trim(),
      outputType: outputType as any,
      outputFormat: outputFormat as any,
      numberResults: numberOfResults,
    });

    if (!fusedImages || fusedImages.length === 0) {
      return res.status(500).json({
        error: "No fusion results generated",
        details: "The fusion process did not produce any results. Please try with different images or prompt."
      });
    }

    // Extract base64 data from results
    const resultBase64 = fusedImages.map(img => img.imageBase64Data).filter(Boolean);

    if (resultBase64.length === 0) {
      return res.status(500).json({
        error: "No valid image data in fusion results",
        details: "The fusion process completed but no valid image data was returned."
      });
    }

    console.log(`Successfully generated ${resultBase64.length} fused images`);

    return res.status(200).json({
      message: "Success",
      result: resultBase64,
      metadata: {
        numberOfImages: images.length,
        numberOfResults: resultBase64.length,
        model: model,
        taskUUID: taskUUID
      }
    });

  } catch (error) {
    console.error({
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    }, "Image Fusion API error");

    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal server error during image fusion",
        details: error instanceof Error ? error.message : String(error),
      });
    }
  }
});


export default router;