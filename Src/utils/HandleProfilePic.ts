import CustomError from "./customErr";
import path from "path";
import fs from "fs";

export const handleProfilePic = (userId: string, profilePic: string) => {
  const base64Data = profilePic.split(";base64,");

  if (base64Data[0] !== "data:image/jpeg")
    throw new CustomError("invalid image type", 400);

  const filename = `${userId}.jpeg`;
  const filePath = path.join(__dirname, "..", "userProfiles", filename);

  if (base64Data.length === 2) {
    fs.writeFileSync(filePath, base64Data[1], { encoding: "base64" });
    return { profilePic: filename, savedPath: filePath };
  }

  throw new CustomError("invalid base64 format", 400);
};

export const handleGetProfilePic = (userId: string): string | null => {
  const filePath = path.join(
    __dirname,
    "..",
    "userProfiles",
    `${userId.toString()}.jpeg`
  );

  if (!fs.existsSync(filePath))
    throw new CustomError("invalid base64 format", 400);

  const image = fs.readFileSync(filePath);
  const base64 = image.toString("base64");
  return `data:image/jpeg;base64,${base64}`;
};
