import "server-only";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getR2Config } from "./config";

const UPLOAD_TTL_SECONDS = 5 * 60;
const DOWNLOAD_TTL_SECONDS = 2 * 60;

let client: S3Client | null = null;

function r2() {
  const config = getR2Config();
  if (!config) return null;
  client ??= new S3Client({
    region: "auto",
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });
  return { client, bucket: config.bucket };
}

export async function checkR2Connection() {
  const storage = r2();
  if (!storage) return { configured: false, reachable: false };
  try {
    await storage.client.send(new HeadBucketCommand({ Bucket: storage.bucket }));
    return { configured: true, reachable: true };
  } catch {
    return { configured: true, reachable: false };
  }
}

export async function putObject(input: {
  key: string;
  body: Uint8Array;
  contentType: string;
  metadata: Record<string, string>;
}) {
  const storage = r2();
  if (!storage) return false;

  await storage.client.send(
    new PutObjectCommand({
      Bucket: storage.bucket,
      Key: input.key,
      Body: input.body,
      ContentType: input.contentType,
      Metadata: input.metadata,
    }),
  );
  return true;
}

export async function createUploadUrl(input: {
  key: string;
  contentType: string;
  metadata: Record<string, string>;
}) {
  const storage = r2();
  if (!storage) return null;

  const command = new PutObjectCommand({
    Bucket: storage.bucket,
    Key: input.key,
    ContentType: input.contentType,
    Metadata: input.metadata,
  });

  return getSignedUrl(storage.client, command, { expiresIn: UPLOAD_TTL_SECONDS });
}

export async function inspectObject(key: string) {
  const storage = r2();
  if (!storage) return null;

  const head = await storage.client.send(
    new HeadObjectCommand({ Bucket: storage.bucket, Key: key }),
  );
  const range = await storage.client.send(
    new GetObjectCommand({ Bucket: storage.bucket, Key: key, Range: "bytes=0-15" }),
  );
  const bytes = range.Body ? await range.Body.transformToByteArray() : new Uint8Array();

  return {
    size: head.ContentLength ?? 0,
    contentType: head.ContentType ?? "",
    metadata: head.Metadata ?? {},
    bytes,
  };
}

export async function deleteObject(key: string) {
  const storage = r2();
  if (!storage) return;
  await storage.client.send(new DeleteObjectCommand({ Bucket: storage.bucket, Key: key }));
}

export async function readObject(key: string) {
  const storage = r2();
  if (!storage) return null;

  try {
    const object = await storage.client.send(
      new GetObjectCommand({ Bucket: storage.bucket, Key: key }),
    );
    if (!object.Body) return null;
    return {
      body: object.Body.transformToWebStream(),
      size: object.ContentLength ?? 0,
      contentType: object.ContentType ?? "",
    };
  } catch {
    return null;
  }
}

export async function createDownloadUrl(key: string) {
  const storage = r2();
  if (!storage) return null;
  return getSignedUrl(
    storage.client,
    new GetObjectCommand({ Bucket: storage.bucket, Key: key }),
    { expiresIn: DOWNLOAD_TTL_SECONDS },
  );
}
