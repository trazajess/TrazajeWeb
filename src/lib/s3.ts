import {
  GetObjectCommand,
  ListObjectsV2Command,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const REQUIRED_S3_ENV_VARS = [
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_REGION",
  "AWS_BUCKET",
] as const;

export function isS3Configured() {
  return REQUIRED_S3_ENV_VARS.every((envName) => {
    const value = process.env[envName];
    return value && !value.startsWith("REEMPLAZAR_CON_");
  });
}

export function createS3Client() {
  if (!isS3Configured()) {
    throw new Error("S3 no esta configurado en las variables de entorno.");
  }

  return new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });
}

export type S3AssetFile = {
  key: string;
  size: number;
  lastModified: string | null;
  previewUrl: string;
  publicUrl: string;
  isPdf: boolean;
};

function buildPublicUrl(key: string) {
  return `https://${process.env.AWS_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

export async function listS3Folder(prefix: string) {
  const client = createS3Client();

  const response = await client.send(
    new ListObjectsV2Command({
      Bucket: process.env.AWS_BUCKET,
      Prefix: prefix,
      MaxKeys: 100,
    }),
  );

  const contents = response.Contents ?? [];

  const files = await Promise.all(
    contents
      .filter((item) => item.Key && !item.Key.endsWith("/"))
      .sort((a, b) => {
        const left = a.LastModified?.getTime() ?? 0;
        const right = b.LastModified?.getTime() ?? 0;
        return right - left;
      })
      .map(async (item) => {
        const key = item.Key!;
        const previewUrl = await getSignedUrl(
          client,
          new GetObjectCommand({
            Bucket: process.env.AWS_BUCKET,
            Key: key,
          }),
          { expiresIn: 60 * 15 },
        );

        return {
          key,
          size: item.Size ?? 0,
          lastModified: item.LastModified?.toISOString() ?? null,
          previewUrl,
          publicUrl: buildPublicUrl(key),
          isPdf: key.toLowerCase().endsWith(".pdf"),
        };
      }),
  );

  return files;
}
