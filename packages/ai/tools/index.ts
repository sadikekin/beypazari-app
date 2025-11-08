import { type ToolSet, type ToolUIPart, tool } from "ai";
import { z } from "zod";
import { Runware } from "@runware/sdk-js";

const imageGenerationInputSchema = z.object({
  prompt: z.string().describe("The text prompt describing the image to generate"),
  style: z.enum(["realistic", "artistic", "cartoon", "abstract"]).default("realistic").describe("The style of the image"),
  imageType: z.enum(["normal", "background"]).default("normal").describe("The type of image to generate: 'normal' removes the background for transparent images, 'background' keeps the background intact"),
  width: z.number().default(512).describe("The width of the generated image"),
  height: z.number().default(512).describe("The height of the generated image"),
});

const imageGenerationOutputSchema = z.object({
  imageUrl: z.string().describe("The URL of the generated image"),
  prompt: z.string().describe("The prompt used to generate the image"),
  status: z.enum(["success", "error"]).describe("The status of the generation"),
  imageType: z.enum(["normal", "background"]).describe("The type of image that was generated"),
  width: z.number().describe("The actual width used for generation (validated to meet API requirements)"),
  height: z.number().describe("The actual height used for generation (validated to meet API requirements)"),
});

// Helper function to validate and adjust dimensions to meet Runware requirements
const validateAndAdjustDimensions = (width: number, height: number) => {
  // Ensure dimensions are within the valid range (128-2048)
  const adjustedWidth = Math.max(128, Math.min(2048, width));
  const adjustedHeight = Math.max(128, Math.min(2048, height));
  
  // Ensure dimensions are multiples of 64
  const roundedWidth = Math.round(adjustedWidth / 64) * 64;
  const roundedHeight = Math.round(adjustedHeight / 64) * 64;
  
  // Ensure the rounded values are still within bounds
  const finalWidth = Math.max(128, Math.min(2048, roundedWidth));
  const finalHeight = Math.max(128, Math.min(2048, roundedHeight));
  
  return { width: finalWidth, height: finalHeight };
};

const generateImageFunction = async (params: z.infer<typeof imageGenerationInputSchema>) => {
  // Get Runware API key from environment
  const apiKey = process.env.RUNWARE_API_KEY;

  if (!apiKey) {
    throw new Error("RUNWARE_API_KEY not found in environment variables. Please configure the API key.");
  }

  // Initialize Runware SDK
  const runware = await Runware.initialize({ apiKey });

  // Validate and adjust dimensions to meet Runware requirements
  const { width: validatedWidth, height: validatedHeight } = validateAndAdjustDimensions(
    params.width,
    params.height
  );

  // Step 1: Generate image using Runware
  const images = await runware.requestImages({
    positivePrompt: params.prompt,
    width: validatedWidth,
    height: validatedHeight,
    model: "runware:100@1", // Default Runware model
    numberResults: 1,
    outputType: "URL",
    outputFormat: "PNG",
  });

  if (!images || images.length === 0 || !images[0]?.imageURL) {
    await runware.disconnect();
    throw new Error("Image generation failed: No image URL returned from Runware");
  }

  const generatedImageURL = images[0].imageURL;
  let finalImageURL = generatedImageURL;

  // Step 2: Remove background only if imageType is 'normal'
  if (params.imageType === "normal") {
    try {
      const processedImage = await runware.removeImageBackground({
        inputImage: generatedImageURL,
        outputType: "URL",
        outputFormat: "PNG",
        model: "runware:112@10",
      });

      if (processedImage?.imageURL) {
        finalImageURL = processedImage.imageURL;
      } else {
        console.warn("Background removal failed, using original image");
      }
    } catch (error) {
      console.warn("Background removal failed, using original image:", error);
    }
  }

  // Disconnect after all operations
  await runware.disconnect();

  return {
    imageUrl: finalImageURL,
    prompt: params.prompt,
    status: "success" as const,
    imageType: params.imageType,
    width: validatedWidth,
    height: validatedHeight,
  };
};

const imageGenerationTool = tool({
  description: "Generate an AI image based on a text prompt using Runware. The AI will create realistic, artistic, or stylized images. Use 'normal' imageType for images with transparent backgrounds (objects, people, etc.) or 'background' imageType for background images that should keep their background intact.",
  inputSchema: imageGenerationInputSchema,
  outputSchema: imageGenerationOutputSchema,
  execute: async (params) => await generateImageFunction(params),
});

// Export types for tool
export type ImageGenerationInput = z.infer<typeof imageGenerationInputSchema>;
export type ImageGenerationOutput = z.infer<typeof imageGenerationOutputSchema>;

export type ImageGenerationToolUIPart = ToolUIPart<{
  generateImage: {
    input: ImageGenerationInput;
    output: ImageGenerationOutput;
  };
}>;

// Export tools function
export const createTools = (_organizationId: string, runwareApiKey?: string): ToolSet => {
  // Store API key in environment for tool access
  if (runwareApiKey) {
    process.env.RUNWARE_API_KEY = runwareApiKey;
  }

  return {
    generateImage: imageGenerationTool,
  };
};
