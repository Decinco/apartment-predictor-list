import axios from "axios"

const API_BASE_URL = "http://localhost:8080/aptPredictor/v1"

// Opted for a class structure to avoid having to specify the endpoint every time
interface PagedResponse<T> {
    content: T[]
    totalPages: number,
    number: number,
    size: number
}

export interface PagingData {
  totalPages: number,
  number: number,
  size: number
}

export class GenericApiAccess<T, FilterT> {
    apiUrl: string;

    constructor(name: string) {
        this.apiUrl = name
    }

    parameterBuilder(params: object): string {
        const entries = Object.entries(params)
        let parameters = "";
        
        entries.forEach(([key, value]) => {
            if (value != undefined) {
                parameters += `${parameters == "" ? "?" : "&"}${key}=${value}`
            }
        })

        return parameters
    }

    async fetch(pageNo?: number, pageSize?: number): Promise<PagedResponse<T>> {
        try {
            const pages = this.parameterBuilder({pageNo, pageSize})

            const response = await axios.get(`${API_BASE_URL}/${this.apiUrl}${pages}`)
            console.log(this.apiUrl + "s fetched:", response.data)
            return response.data as PagedResponse<T>
        } catch (err) {
            const errorMessage = axios.isAxiosError(err) ? err.message : "Unknown error"
            console.error("Error fetching " + this.apiUrl + "s: ", errorMessage)
            throw new Error(errorMessage)
        }
    }

    async filter(filter: FilterT, pageNo?: number, pageSize?: number): Promise<PagedResponse<T>> {
        try {
            const pages = this.parameterBuilder({pageNo, pageSize})

            console.log(filter)
            const response = await axios.put(
                `${API_BASE_URL}/${this.apiUrl}/filter${pages}`,
                filter
            )
            console.log(this.apiUrl + "s fetched:", response.data)
            return response.data as PagedResponse<T>
        } catch (err) {
            const errorMessage = axios.isAxiosError(err) ? err.message : "Unknown error"
            console.error("Error fetching " + this.apiUrl + "s: ", errorMessage)
            throw new Error(errorMessage)
        }
    }

    async update(object: T): Promise<T> {
        try {
            const response = await axios.put(
                `${API_BASE_URL}/${this.apiUrl}/update`, 
                object
            )
            console.log(this.apiUrl + " updated:", response.data)
            return response.data as T
        } catch (err) {
            const errorMessage = axios.isAxiosError(err) ? err.message : "Unknown error"
            console.error("Error updating " + this.apiUrl + ": ", errorMessage)
            throw new Error(errorMessage)
        }
    }

    async remove(id: string): Promise<void> {
        try {
            const response = await axios.delete(
                `${API_BASE_URL}/${this.apiUrl}/delete/${id}`
            )
            console.log(this.apiUrl + " deleted:", response.data)
        } catch (err) {
            const errorMessage = axios.isAxiosError(err) ? err.message : "Unknown error"
            console.error("Error deleting " + this.apiUrl + ": ", errorMessage)
            throw new Error(errorMessage)
        }
    }
}