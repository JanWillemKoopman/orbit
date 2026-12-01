import { Config } from "@remotion/cli/config";

// Eigen Chromium gebruiken als die er staat (zet CHROME_PAD), anders downloadt Remotion er zelf een.
if (process.env.CHROME_PAD) Config.setBrowserExecutable(process.env.CHROME_PAD);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setCodec("h264");
Config.setCrf(16);
Config.setPixelFormat("yuv420p");
Config.setAudioCodec("aac");
Config.setConcurrency(4);
