export interface Branch {
  id: string
  /** Şehir ve ilçe: "Ankara Çankaya" */
  name: string
  plate: number
}

export interface Courier {
  id: string
  name: string
  phone: string
  branchId: string
}
