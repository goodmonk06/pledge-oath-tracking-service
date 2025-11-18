// Storage Adapter Interface (for file uploads, attachments, etc.)

export interface StorageObject {
  key: string
  url: string
  size: number
  contentType: string
  metadata?: Record<string, any>
}

export interface IStorageAdapter {
  upload(key: string, data: Buffer, contentType: string): Promise<StorageObject>
  download(key: string): Promise<Buffer>
  delete(key: string): Promise<void>
  getUrl(key: string): Promise<string>
  list(prefix?: string): Promise<StorageObject[]>
}

// In-Memory Implementation
export class InMemoryStorageAdapter implements IStorageAdapter {
  private storage: Map<string, { data: Buffer; contentType: string }> = new Map()

  async upload(key: string, data: Buffer, contentType: string): Promise<StorageObject> {
    this.storage.set(key, { data, contentType })

    return {
      key,
      url: `memory://${key}`,
      size: data.length,
      contentType,
    }
  }

  async download(key: string): Promise<Buffer> {
    const item = this.storage.get(key)
    if (!item) {
      throw new Error(`Object not found: ${key}`)
    }
    return item.data
  }

  async delete(key: string): Promise<void> {
    this.storage.delete(key)
  }

  async getUrl(key: string): Promise<string> {
    return `memory://${key}`
  }

  async list(prefix?: string): Promise<StorageObject[]> {
    const results: StorageObject[] = []

    for (const [key, value] of this.storage.entries()) {
      if (!prefix || key.startsWith(prefix)) {
        results.push({
          key,
          url: `memory://${key}`,
          size: value.data.length,
          contentType: value.contentType,
        })
      }
    }

    return results
  }

  clear(): void {
    this.storage.clear()
  }
}

// Factory function
export function createStorageAdapter(): IStorageAdapter {
  // Could add S3, GCS, Azure implementations here
  return new InMemoryStorageAdapter()
}

export const storageAdapter = createStorageAdapter()
