import type { Router as ExpressRouter, Request, Response } from "express";
import { Router } from "express";
import { Runware } from "@runware/sdk-js";
import { env } from "@/config/env";
import { v4 as uuidv4 } from 'uuid';

const router: ExpressRouter = Router();
const runware = new Runware({ apiKey: env.RUNWARE_API_KEY });

type VideoRequest = {
  image: string;
  prompt: string;
  width?: number;
  height?: number;
};

const getSupportedDimensions = (width: number | undefined, height: number | undefined): { width: number; height: number } => {
  if (!width || !height) return { width: 1080, height: 1080 };
  
  const aspectRatio = width / height;
  
  if (Math.abs(aspectRatio - (16/9)) < 0.1) {
    return { width: 1920, height: 1080 };
  }
  
  if (Math.abs(aspectRatio - (9/16)) < 0.1) {
    return { width: 1080, height: 1920 };
  }
  
  if (Math.abs(aspectRatio - 1) < 0.1) {
    return { width: 1080, height: 1080 };
  }
  
  return { width: 1080, height: 1080 };
};

router.post("/", async (req: Request, res: Response) => {
  try {
    const { image, prompt, width, height }: VideoRequest = req.body;
    
    if (!image || !prompt) {
      return res.status(400).json({
        error: "Missing required parameters: image and prompt are required"
      });
    }

    const taskUUID = uuidv4();
    const base64StrForReq = image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`;
    const { width: videoWidth, height: videoHeight } = getSupportedDimensions(width, height);

    console.log('Video generation request:', {
      taskUUID,
      originalDimensions: { width, height },
      supportedDimensions: { width: videoWidth, height: videoHeight },
      promptLength: prompt.length,
      model: "klingai:5@3"
    });

    const video = await runware.requestImages({
      taskType: "videoInference",
      taskUUID: taskUUID,
      positivePrompt: prompt,
      model: "klingai:5@3",
      duration: 7,
      width: videoWidth,
      height: videoHeight,
      frameImages: [
        {
          inputImage: base64StrForReq
        }
      ],
      numberResults: 1,
      outputType: "URL",
      outputQuality: 95,
      deliveryMethod: "async"
    } as any);

    console.log('Video generation request submitted:', {
      taskUUID,
      responseLength: video?.length || 0,
      firstItem: video?.[0] || null,
      fullResponse: video
    });

    // For async mode, we should get an immediate response with taskUUID
    if (video && video.length > 0) {
      const response = video[0] as any;
      
      console.log('Async video generation response:', {
        taskUUID,
        responseTaskUUID: response.taskUUID,
        responseStatus: response.status,
        responseVideoURL: response.videoURL,
        fullResponse: response
      });
      
      // Check if we got a taskUUID back (async submission)
      if (response.taskUUID === taskUUID || response.status === 'submitted') {
        console.log('Video generation task submitted successfully:', { taskUUID });
        return res.status(202).json({
          success: true,
          message: "Video generation started",
          taskUUID: taskUUID,
          status: "submitted"
        });
      } else if (response.videoURL) {
        // If we got a videoURL immediately, return it
        console.log('Video generated immediately:', { taskUUID, videoURL: response.videoURL });
        return res.status(200).json({
          success: true,
          videoURL: response.videoURL,
          videoUUID: response.videoUUID || taskUUID,
          taskUUID: taskUUID
        });
      } else {
        console.log('Unexpected response for async video generation:', { taskUUID, response });
        return res.status(500).json({
          error: "Video generation failed - unexpected response",
          details: response
        });
      }
    } else {
      console.log('Video generation failed - no response data:', { taskUUID });
      return res.status(500).json({
        error: "Video generation failed - no response data"
      });
    }
  
  } catch (error) {
    console.error({
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    }, "Video API error");
    
    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

router.get("/status/:taskUUID", async (req: Request, res: Response) => {
  try {
    const { taskUUID } = req.params;
    
    if (!taskUUID) {
      return res.status(400).json({
        error: "Missing required parameter: taskUUID"
      });
    }

    console.log('Checking video status for taskUUID:', taskUUID);

    const response = await runware.requestImages({
      taskType: "getResponse",
      taskUUID: taskUUID,
      positivePrompt: "",
      model: ""
    } as any);

    console.log('Video status response:', {
      taskUUID,
      responseLength: response?.length || 0,
      firstItem: response?.[0] || null
    });

    return res.status(200).json(response);

  } catch (error) {
    console.error({
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    }, "Video status check error");

    if (!res.headersSent) {
      res.status(500).json({
        error: "Internal server error",
        details: error instanceof Error ? error.message : String(error),
      });
    }
  }
});

export default router;