import { getAccessToken } from "./auth"

export interface ReservationResponse {
    id: number,
    status: string,
    expires_at: string,
    quantity: number,
    remaining_stock: number
}

export interface PaymentResponse {
    payment_status: string,
    operation: string,
    amount: number,
    reservation_status: string
}

function getApiUrl(): string {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    return apiUrl.replace(/\/$/, '');
}

export async function createReservation(ticketCategoryId: number, quantity: number): Promise<ReservationResponse> {
    const token = getAccessToken()
    if (token === null) {
        throw new Error('Veuillez vous connecter pour réserver.')
    }
    const response = await fetch(`${getApiUrl()}/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ ticket_category_id: ticketCategoryId, quantity })
    })
    const data = await response.json()
    if (!response.ok) {
        const e = data.detail;
        throw new Error(e)
    }

    return data
}

export async function payReservation(reservationId: number, statusName: 'SUCCES' | 'REFUSE' = 'SUCCES'): Promise<PaymentResponse> {
    const token = getAccessToken()
    if (token === null) {
        throw new Error('Veuillez vous connecter pour réserver.')
    }
    const response = await fetch(`${getApiUrl()}/reservations/${reservationId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ status_name: statusName, operation_name: 'EN COURS' })
    })
    const data = await response.json()
    if (!response.ok) {
        const e = data.detail;
        throw new Error(e)
    }

    return data
}