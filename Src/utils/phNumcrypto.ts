import crypto from "node:crypto";

const KEY = Buffer.from(process.env.PHONE_SECRET || "mySecret", "hex");
const IV = Buffer.from(process.env.PHONE_ENCRYPT_IV || "mySecret", "hex");
const ALGROITHM = "aes-256-cbc";

export const encryptPhoneNum = (phoneNumber: string) => {
  const cipher = crypto.createCipheriv(ALGROITHM, KEY, IV);
  let encrypt = cipher.update(phoneNumber, "utf8", "hex");
  encrypt += cipher.final("hex");
  return encrypt;
};

export const decryptPhoneNum = (encryptNum: string) => {
  const decipher = crypto.createDecipheriv(ALGROITHM, KEY, IV);
  let decrypt = decipher.update(encryptNum, "hex", "utf8");
  decrypt += decipher.final("utf8");
  return decrypt;
};
