export function delay<T>(data: T, ms = 200): Promise<T> {
  return new Promise(res => setTimeout(() => res(data), ms))
}
