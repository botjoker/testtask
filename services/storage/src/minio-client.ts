import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { randomUUID } from 'crypto'

const clientConfig = {
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.MINIO_ACCESS_KEY!,
    secretAccessKey: process.env.MINIO_SECRET_KEY!,
  },
  forcePathStyle: true,
}

/** Internal client for uploads — uses the Docker-internal MinIO hostname. */
const uploadClient = new S3Client({
  ...clientConfig,
  endpoint: process.env.MINIO_ENDPOINT,
})

/**
 * Presign client uses MINIO_PUBLIC_ENDPOINT so the signature is computed with the
 * browser-resolvable hostname. Replacing the host after signing breaks the signature
 * because AWS4 signs the Host header, and MinIO validates it.
 */
const presignClient = new S3Client({
  ...clientConfig,
  endpoint: process.env.MINIO_PUBLIC_ENDPOINT ?? process.env.MINIO_ENDPOINT,
})

const BUCKET = process.env.MINIO_BUCKET!

/** Uploads a file to MinIO and returns the generated fileId (UUID-prefixed key). */
export async function uploadFile(buffer: Buffer, filename: string, contentType: string): Promise<string> {
  const fileId = `${randomUUID()}-${filename}`
  await uploadClient.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: fileId,
    Body: buffer,
    ContentType: contentType,
  }))
  return fileId
}

/** Returns a presigned download URL valid for 1 hour, signed with the public endpoint. */
export async function getDownloadUrl(fileId: string): Promise<string> {
  return getSignedUrl(
    presignClient,
    new GetObjectCommand({ Bucket: BUCKET, Key: fileId }),
    { expiresIn: 3600 },
  )
}

/** Deletes a file from MinIO by its fileId. */
export async function deleteFile(fileId: string): Promise<void> {
  await uploadClient.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: fileId }))
}
