import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'
import { newId } from '../lib/ids.js'
import { UPLOADS_DIR } from '../env.js'

export type UploadCategory = 'portfolio' | 'pitched-projects' | 'projects' | 'applications'

function storageFor(category: UploadCategory) {
  const dir = path.join(UPLOADS_DIR, category)
  fs.mkdirSync(dir, { recursive: true })
  return multer.diskStorage({
    destination: dir,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname)
      cb(null, `${newId('file')}${ext}`)
    },
  })
}

export function makeUploader(category: UploadCategory) {
  return multer({ storage: storageFor(category), limits: { fileSize: 25 * 1024 * 1024 } })
}

export function publicUrlFor(category: UploadCategory, filename: string) {
  return `/uploads/${category}/${filename}`
}
